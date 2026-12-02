"use client";
import React, {
  forwardRef,
  useImperativeHandle,
  useState,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import * as Popover from "@radix-ui/react-popover";
import { X, Filter, RotateCcw } from "lucide-react";
import fieldRegistry from "./Fieldregistry";
import { useT } from "@/lib/i18n/useT";

// Build { name: defaultValue } map from the field config array.
const buildInitialValues = (fields = []) =>
  fields.reduce((acc, f) => {
    acc[f.name] =
      f.defaultValue !== undefined
        ? f.defaultValue
        : f.type === "date-range"
          ? { from: null, to: null }
          : "";
    return acc;
  }, {});

const isEmptyValue = (val) => {
  if (val === null || val === undefined || val === "") return true;
  if (typeof val === "object" && "from" in val && "to" in val) {
    return !val.from && !val.to;
  }
  if (Array.isArray(val)) return val.length === 0;
  return false;
};

/* ------------------------------------------------------------------ */
/* FilterDialog                                                        */
/* ------------------------------------------------------------------ */
/**
 * Fully reusable, configuration-driven Filter panel.
 *
 * Renders as a Radix Popover anchored to an external trigger element
 * (pass its ref as `anchorRef`) so the panel always appears docked to
 * the filter icon/button — shifting up/down and resizing its max-height
 * automatically as the trigger's position in the viewport changes.
 *
 * The parent owns nothing but the `fields` config + the ref. All filter
 * state lives inside this component until "Apply" is pressed, at which
 * point `onApply(values)` is fired with the full values object — the
 * parent is then responsible for calling its server-side API.
 *
 * Imperative API (via ref):
 *   getValues()                 -> current committed values object
 *   getDraftValues()            -> current in-dialog (uncommitted) values
 *   setValues(partialValues)    -> programmatically set one or more fields
 *   setFieldValue(name, value)  -> set a single field
 *   clearField(name)            -> reset a single field to its default/empty
 *   resetAll()                  -> reset every field + fire onReset
 *   applyFilters()              -> programmatically trigger Apply
 *   open() / close()            -> control dialog visibility
 */
const FilterDialog = forwardRef(
  (
    {
      fields = [],
      title,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      onApply,
      onReset,
      closeOnOutsideClick = true,
      closeOnEscape = true,
      applyLabel,
      resetLabel,
      footerExtra, // optional extra node (e.g. sort controls) rendered above footer
      // positioning — anchors the panel to the trigger button, like a popover
      anchorRef, // ref to the filter icon/button in the parent
      side = "bottom",
      align = "end",
      sideOffset = 8,
      collisionPadding = 16,
      panelClassName = "",
    },
    ref
  ) => {
    const t = useT("shell");
    title = title ?? t("filter.title");
    applyLabel = applyLabel ?? t("filter.apply");
    resetLabel = resetLabel ?? t("filter.reset");
    const isControlled = openProp !== undefined;
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const open = isControlled ? openProp : uncontrolledOpen;

    const setOpen = useCallback(
      (next) => {
        if (!isControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [isControlled, onOpenChange]
    );

    // Committed values = last applied/reset values (source of truth for the parent)
    const [committedValues, setCommittedValues] = useState(() =>
      buildInitialValues(fields)
    );
    // Draft values = what's being edited live inside the dialog
    const [draftValues, setDraftValues] = useState(committedValues);
    const [errors, setErrors] = useState({});

    // Re-sync draft whenever dialog opens, so edits from a previous
    // session that weren't applied get discarded.
    useEffect(() => {
      if (open) {
        setDraftValues(committedValues);
        setErrors({});
      }
    }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

    // If the fields config changes shape (e.g. async-loaded options on
    // first mount), make sure newly added fields get default values.
    useEffect(() => {
      setCommittedValues((prev) => ({
        ...buildInitialValues(fields),
        ...prev,
      }));
    }, [fields]);

    const setDraftField = useCallback((name, value) => {
      setDraftValues((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev));
    }, []);

    const validate = useCallback(
      (values) => {
        const nextErrors = {};
        fields.forEach((f) => {
          if (typeof f.validate === "function") {
            const msg = f.validate(values[f.name], values);
            if (msg) nextErrors[f.name] = msg;
          } else if (f.required && isEmptyValue(values[f.name])) {
            nextErrors[f.name] = t("form.required", { label: f.label || f.name });
          }
        });
        return nextErrors;
      },
      [fields]
    );

    const handleApply = useCallback(() => {
      const nextErrors = validate(draftValues);
      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }
      setCommittedValues(draftValues);
      onApply?.(draftValues);
      setOpen(false);
    }, [draftValues, validate, onApply, setOpen]);

    const handleReset = useCallback(() => {
      const empty = buildInitialValues(fields);
      setDraftValues(empty);
      setCommittedValues(empty);
      setErrors({});
      onReset?.(empty);
      setOpen(false);
    }, [fields, onReset, setOpen]);

    const activeFilterCount = useMemo(
      () =>
        Object.entries(committedValues).filter(
          ([, val]) => !isEmptyValue(val)
        ).length,
      [committedValues]
    );

    /* ---------------------------- imperative API ---------------------------- */
    useImperativeHandle(
      ref,
      () => ({
        getValues: () => committedValues,
        getDraftValues: () => draftValues,
        setValues: (partial) =>
          setDraftValues((prev) => {
            const next = { ...prev, ...partial };
            setCommittedValues((c) => ({ ...c, ...partial }));
            return next;
          }),
        setFieldValue: (name, value) => {
          setDraftField(name, value);
          setCommittedValues((prev) => ({ ...prev, [name]: value }));
        },
        clearField: (name) => {
          const field = fields.find((f) => f.name === name);
          const empty =
            field?.type === "date-range" ? { from: null, to: null } : "";
          setDraftField(name, empty);
          setCommittedValues((prev) => ({ ...prev, [name]: empty }));
        },
        resetAll: handleReset,
        applyFilters: handleApply,
        activeFilterCount,
        open: () => setOpen(true),
        close: () => setOpen(false),
      }),
      [
        committedValues,
        draftValues,
        fields,
        handleApply,
        handleReset,
        activeFilterCount,
        setDraftField,
        setOpen,
      ]
    );

    return (
      <Popover.Root open={open} onOpenChange={setOpen}>
        {/* Anchors the panel to an external trigger element (e.g. the filter
            icon button rendered by the parent DataTable) without Popover
            needing to render/own that trigger itself. */}
        <Popover.Anchor virtualRef={anchorRef} />

        <Popover.Portal>
          <Popover.Content
            side={side}
            align={align}
            sideOffset={sideOffset}
            collisionPadding={collisionPadding}
            avoidCollisions
            onPointerDownOutside={(e) => {
              if (!closeOnOutsideClick) e.preventDefault();
            }}
            onEscapeKeyDown={(e) => {
              if (!closeOnEscape) e.preventDefault();
            }}
            className={`z-50 w-[300px] bg-white rounded-xl shadow-2xl border border-gray-200
              flex flex-col focus:outline-none
              data-[state=open]:animate-in data-[state=open]:fade-in data-[state=open]:zoom-in-95
              data-[state=closed]:animate-out data-[state=closed]:fade-out data-[state=closed]:zoom-out-95
              ${panelClassName}`}
            style={{
              // Radix exposes how much room is left between the anchor and
              // the viewport edge — using it as max-height means the panel
              // automatically shrinks/grows as the trigger moves up or down
              // the page, instead of overflowing or leaving dead space.
              maxHeight: "var(--radix-popover-content-available-height)",
            }}
          >
            {/* header */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-gray-100 shrink-0">
              <span className="font-semibold text-gray-800 text-sm flex items-center gap-2">
                <Filter className="w-4 h-4 text-red-600" />
                {title}
              </span>
              <Popover.Close asChild>
                <button
                  type="button"
                  aria-label={t("common.close")}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Popover.Close>
            </div>

            {/* body: dynamically rendered fields */}
            <div className="px-4 py-3 space-y-4 overflow-y-auto flex-1">
              {fields.map((field) => (
                <div key={field.name}>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    {field.label}
                    {field.required && (
                      <span className="text-red-500 ms-0.5">*</span>
                    )}
                  </label>
                  {fieldRegistry.render(field, draftValues[field.name], (val) =>
                    setDraftField(field.name, val)
                  )}
                  {errors[field.name] && (
                    <p className="text-xs text-red-600 mt-1">
                      {errors[field.name]}
                    </p>
                  )}
                </div>
              ))}

              {footerExtra}
            </div>

            {/* footer */}
            <div className="flex gap-2 px-4 py-3 border-t border-gray-100 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors inline-flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {resetLabel}
              </button>
              <button
                type="button"
                onClick={handleApply}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
              >
                {applyLabel}
              </button>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    );
  }
);

FilterDialog.displayName = "FilterDialog";
export default React.memo(FilterDialog);