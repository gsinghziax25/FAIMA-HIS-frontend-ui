"use client";
import React, {
  useState,
  useEffect,
  useMemo,
  forwardRef,
  useImperativeHandle,
  useRef,
} from "react";
import { useForm } from "react-hook-form";
import Swal from "sweetalert2";
import { TiCameraOutline } from "react-icons/ti";
import { RiDeleteBin6Line } from "react-icons/ri";
import { FiEye, FiUpload } from "react-icons/fi";
import Select from "@/components/ui/Select";
import { yupResolver } from "@hookform/resolvers/yup";
import { useT } from "@/lib/i18n/useT";
const PRIMARY = "#446986";
const PRIMARY_HOVER = "#162B40";

const isSameInitialValues = (a, b) => {
  return JSON.stringify(a) === JSON.stringify(b);
}; //Prevented previous form values from being cleared when api throw error

const FormMaster = forwardRef(
  (
    {
      fields = [],
      onSubmit, // optional
      onInvalid, // optional
      onChange, // optional (for multi-form parent)
      initialValues = {},
      title,
      submitText = "Submit",
      actions,
      height = "auto",
      isBorder = false,
      // Optional, opt-in section-based visibility: when a field carries a
      // `section` id and this prop is set, blocks belonging to a different
      // section are hidden (CSS display:none) rather than unmounted — so
      // their react-hook-form registration/values/validation survive
      // switching sections (needed for multi-section "navigator" style
      // forms, e.g. ipdAdmission/create). Fields/forms that don't set
      // `section`/`activeSection` render exactly as before — this is purely
      // additive and does not affect any existing caller.
      activeSection,
      validationSchema,
    },
    ref
  ) => {
    const {
      register,
      handleSubmit,
      setValue,
      watch,
      trigger,
      formState: { errors },
      reset,
    } = useForm({
      defaultValues: initialValues,
      mode: "onChange",
      reValidateMode: "onChange",
      resolver: validationSchema ? yupResolver(validationSchema) : undefined,
    });
    const t = useT("shell");
    // An explicit title (including "") is honoured; only a missing one gets the default.
    const resolvedTitle = title === undefined ? t("form.title") : title;
    const [loading, setLoading] = useState(false);
    const prevInitialValuesRef = useRef(null);
    useImperativeHandle(ref, () => ({
      validate: () => trigger(), // returns true/false
      // Validates only the fields of one section (multi-step wizards); true when that section is valid.
      validateSection: (section) => {
        const names = fields
          .filter(
            (f) =>
              f.section === section &&
              f.name &&
              f.type !== "content" &&
              f.type !== "divider"
          )
          .map((f) => f.name);
        return names.length ? trigger(names) : Promise.resolve(true);
      },
      getValues: () => watch(), // get form data
      reset: () => reset(),
      setValue: (name, value) => {
        setValue(name, value, {
          shouldValidate: true,
          shouldDirty: true,
        });
      },
      setValues: (values = {}) => {
        Object.entries(values).forEach(([key, value]) => {
          setValue(key, value, {
            shouldValidate: true,
            shouldDirty: true,
          });
        });
      },
    }));

    useEffect(() => {
      if (initialValues && Object.keys(initialValues).length > 0) {
        if (!isSameInitialValues(prevInitialValuesRef.current, initialValues)) {
          prevInitialValuesRef.current = initialValues;
          const normalized = { ...initialValues };

          fields.forEach((f) => {
            // single value fields
            // multi-select fields
            if (f.type === "multiDays" && Array.isArray(normalized[f.name])) {
              normalized[f.name] = normalized[f.name].map(String);
            }
          });

          reset(normalized);
        }
      }
    }, [initialValues, reset, fields]);
    // inside FormMaster component
    useEffect(() => {
      if (!onChange) return;

      let isInitial = true;

      const subscription = watch((data, { name, type }) => {
        // ignore initial subscription event
        if (isInitial) {
          isInitial = false;
          return;
        }

        // only propagate user-driven events (type exists for user actions)
        if (!type) return;

        // send full form values to parent
        onChange(data);
      });

      return () => subscription.unsubscribe();
    }, [watch, onChange]);

    // Handle default values for all fields
    useEffect(() => {
      fields.forEach((field) => {
        if (field.defaultValue !== undefined) {
          const normalizeToString = (value) => {
            if (value === true) return "true";
            if (value === false) return "false";
            if (value === 1) return "1";
            if (value === 0) return "0";
            if (typeof value === "string") return value;
            return "";
          };
          const current = watch(field.name);

          if (current === undefined || current === null || current === "") {
            setValue(field.name, normalizeToString(field.defaultValue), {
              shouldDirty: false,
              shouldValidate: false,
            });
          }
        }
      });
    }, [fields, setValue]);

    const dob = watch("dob");
    const currentAge = watch("age");

    useEffect(() => {
      if (!dob) {
        if (
          currentAge !== undefined &&
          currentAge !== null &&
          currentAge !== ""
        ) {
          setValue("age", "", {
            shouldValidate: false,
            shouldDirty: false,
          });
        }
        return;
      }

      const birthDate = new Date(dob);
      if (isNaN(birthDate.getTime())) return;

      const today = new Date();

      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();

      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }

      // 🔥 CRITICAL GUARD — prevents infinite loop
      if (age !== currentAge) {
        setValue("age", age, {
          shouldValidate: true,
          shouldDirty: true,
        });
      }
    }, [dob, currentAge, setValue]);

    /**
     * 🔥 Handle individual form submission (single form mode)
     */
    const internalSubmit = async (data) => {
      if (!onSubmit) return;

      setLoading(true);
      try {
        await onSubmit(data, { resetForm: () => reset() });
      } catch (err) {
        Swal.fire({
          icon: "error",
          title: t("form.errorTitle"),
          text: t("form.errorText"),
        });
      } finally {
        setLoading(false);
      }
    };

    /**
     * 🔥 Render field (text, select, radio, textarea, etc.)
     */
    // REPLACE the entire computeColSpan function:
    const computeColSpan = (cols) => {
      const base = "min-w-0"; // ✅ prevents overflow out of grid column
      switch (cols) {
        case 1:
          return `${base} col-span-1 sm:col-span-1 lg:col-span-1 xl:col-span-1`;
        case 2:
          return `${base} col-span-1 sm:col-span-2 lg:col-span-2 xl:col-span-2`;
        case 3:
          return `${base} col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-3`;
        case 4:
          return `${base} col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4`;
        case 5:
          return `${base} col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-5`;
        case 6:
          return `${base} col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-6`;
        default:
          return `${base} col-span-1 sm:col-span-2 lg:col-span-3 xl:col-span-4`;
      }
    };
    const isFullWidthField = (field) =>
      field.type === "content" || field.type === "divider";

    const memoizedSelectOptions = useMemo(() => {
      return fields.reduce((acc, field) => {
        if (field.type !== "select") return acc;

        acc[field.name] = (field.options || []).map((opt) =>
          typeof opt === "string" ? { label: opt, value: opt } : opt
        );

        return acc;
      }, {});
    }, [fields]);

    const renderField = (field) => {
      const key = field.name;
      const colSpan = computeColSpan(field.gridCols || 6);
      const fileValue = watch(field.name);
      const previewFile =
        fileValue instanceof File
          ? fileValue
          : fileValue instanceof FileList
          ? fileValue[0]
          : null;
      // Also support webcam data URLs stored directly as a string in the form field
      const previewUrl = previewFile
        ? URL.createObjectURL(previewFile)
        : typeof fileValue === "string" && fileValue
        ? fileValue
        : field.existingImageUrl || null;
      const numberRestrictions =
        field.type === "number"
          ? {
              onKeyDown: (e) => {
                if (["e", "E", "+", "-"].includes(e.key)) {
                  e.preventDefault();
                }
              },
            }
          : {};

      const normalizeToString = (value) => {
        if (value === true) return "true";
        if (value === false) return "false";
        if (value === 1) return "1";
        if (value === 0) return "0";
        if (typeof value === "string") return value;
        return "";
      };

      const restoreOriginalType = (value, options = []) => {
        const match = options.find((o) => normalizeToString(o.value) === value);
        return match ? match.value : value;
      };

      // === INPUTS: text, email, etc ===
      if (["text", "email", "time"].includes(field.type)) {
        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base ">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
              {field.labelAdornment}
            </label>

            <input
              autoComplete="off"
              type={field.type}
              dir={field.dir}
              inputMode={field.inputMode}
              disabled={field.disabled}
              placeholder={field.placeholder || field.label}
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                minLength: field.minLength
                  ? {
                      value: field.minLength,
                      message:
                        field.minMessage ||
                        t("form.minChars", {
                          label: field.label,
                          min: field.minLength,
                        }),
                    }
                  : undefined,
                maxLength: field.maxLength
                  ? {
                      value: field.maxLength,
                      message:
                        field.maxMessage ||
                        t("form.maxChars", {
                          label: field.label,
                          max: field.maxLength,
                        }),
                    }
                  : undefined,
                ...numberRestrictions,
                ...(field.pattern && { pattern: field.pattern }),
                ...(field.validate && { validate: field.validate }),
              })}
              className={`w-full px-4 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 truncate ${
                field.disabled
                  ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                  : ""
              }`}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onBlur={(e) => {
                e.currentTarget.style.borderColor = PRIMARY;
                field.onBlurCallback?.();
                if (field.validateOnBlur) void trigger(field.name);
              }}
            />
            {field.arabicPreview && (
              <p
                dir="rtl"
                className="text-base font-medium text-gray-700 mt-1 text-right"
              >
                {field.arabicPreview}
              </p>
            )}
            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
            {field.helperText && !errors[field.name] && (
              <p className="text-xs text-gray-400 mt-1">{field.helperText}</p>
            )}
          </div>
        );
      }
      // === PASSWORD WITH SHOW/HIDE ===
      if (field.type === "password") {
        // eslint-disable-next-line react-hooks/rules-of-hooks
        const [show, setShow] = useState(false);

        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <div className="relative">
              <input
                autoComplete="new-password"
                type={show ? "text" : "password"}
                placeholder={field.placeholder || field.label}
                {...register(field.name, {
                  required: field.required
                    ? t("form.required", { label: field.label })
                    : false,
                })}
                className="w-full px-4 py-2 border rounded-lg outline-none transition pr-12"
                style={{ borderColor: PRIMARY }}
                onFocus={(e) =>
                  (e.currentTarget.style.borderColor = PRIMARY_HOVER)
                }
                onBlur={(e) => (e.currentTarget.style.borderColor = PRIMARY)}
              />

              {/* 👁️ Eye Button */}
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-800 cursor-pointer"
                onClick={() => setShow(!show)}
              >
                {show ? "👁️" : "🙈"}
              </button>
            </div>

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === NUMBER INPUT WITH FULL VALIDATION + INPUT CONTROL ===
      // === SIMPLE NUMBER INPUT (basic, no min/max clamping) ===
      if (field.type === "number") {
        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <input
              autoComplete="off"
              type="number"
              placeholder={field.placeholder || field.label}
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                valueAsNumber: true,
                ...(field.deps && { deps: field.deps }),
                validate: (value, values) => {
                  if (value === undefined || isNaN(value)) {
                    return field.required
                      ? t("form.required", { label: field.label })
                      : true;
                  }
                  // Optional static min/max from field
                  if (field.min !== undefined && value < field.min)
                    return t("form.minimum", { min: field.min });
                  if (field.max !== undefined && value > field.max)
                    return t("form.maximum", { max: field.max });
                  if (
                    field.minLength !== undefined &&
                    String(value).length < field.minLength
                  )
                    return t("form.minDigits", {
                      label: field.label,
                      min: field.minLength,
                    });
                  if (
                    field.maxLength !== undefined &&
                    String(value).length > field.maxLength
                  )
                    return t("form.maxDigits", {
                      label: field.label,
                      max: field.maxLength,
                    });
                  if (field.validate) return field.validate(value, values);
                  return true;
                },
              })}
              onKeyDown={(e) => {
                if (["e", "E", "+", "-"].includes(e.key)) {
                  e.preventDefault();
                }
              }}
              onInput={(e) => {
                // ← ADD THIS BLOCK
                if (field.readOnly || field.disabled) return;
                if (field.maxLength !== undefined) {
                  const value = e.target.value;
                  if (value.length > field.maxLength) {
                    e.target.value = value.slice(0, field.maxLength);
                  }
                }
              }}
              readOnly={field.readOnly || field.disabled}
              aria-readonly={field.readOnly || field.disabled}
              className={`w-full px-4 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 truncate ${
                field.readOnly || field.disabled
                  ? "bg-gray-100 cursor-not-allowed"
                  : ""
              }`}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onBlur={(e) => (e.currentTarget.style.borderColor = PRIMARY)}
            />

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }

      // === ADVANCED RANGED NUMBER INPUT (with clamping & dynamic min/max) ===
      if (field.type === "rangedNumber") {
        const getMinValue = () =>
          typeof field.min === "function"
            ? field.min()
            : field.min ?? -Infinity;
        const getMaxValue = () =>
          typeof field.max === "function" ? field.max() : field.max ?? Infinity;

        const currentValue = watch(field.name);
        const min = getMinValue();
        const max = getMaxValue();

        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
              {/* Optional: Show current range */}
              {(field.min !== undefined || field.max !== undefined) && (
                <span className="text-xs text-gray-500 ml-2">
                  (Range: {min !== -Infinity ? min : "..."} -{" "}
                  {max !== Infinity ? max : "..."})
                </span>
              )}
            </label>

            <input
              autoComplete="off"
              type="number"
              placeholder={field.placeholder || field.label}
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                valueAsNumber: true,
                validate: (value) => {
                  if (value === undefined || isNaN(value)) {
                    return field.required
                      ? t("form.required", { label: field.label })
                      : true;
                  }

                  if (value < min) return t("form.cannotBeLess", { min });
                  if (value > max) return t("form.cannotExceed", { max });
                  return true;
                },
              })}
              onKeyDown={(e) => {
                if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
              }}
              // 🔥 CLAMPING: Prevent typing beyond limits
              onChange={(e) => {
                const value = e.target.valueAsNumber;
                if (isNaN(value)) return;

                let clamped = value;

                if (value < min) clamped = min;
                if (value > max) clamped = max;

                // Only update if clamped
                if (clamped !== value) {
                  setValue(field.name, clamped, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }
              }}
              // Optional: Visual feedback when at limit
              className={`w-full px-4 py-2 border rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 truncate ${
                currentValue === min || currentValue === max
                  ? "ring-2 ring-orange-400"
                  : ""
              }`}
              style={{ borderColor: PRIMARY }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onBlur={(e) => (e.currentTarget.style.borderColor = PRIMARY)}
            />

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }

      // === ADVANCED RANGED NUMBER INPUT (with clamping & dynamic min/max) ===
      if (field.type === "rangedNumber") {
        const getMinValue = () =>
          typeof field.min === "function"
            ? field.min()
            : field.min ?? -Infinity;
        const getMaxValue = () =>
          typeof field.max === "function" ? field.max() : field.max ?? Infinity;

        const currentValue = watch(field.name);
        const min = getMinValue();
        const max = getMaxValue();

        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
              {/* Optional: Show current range */}
              {(field.min !== undefined || field.max !== undefined) && (
                <span className="text-xs text-gray-500 ml-2">
                  (Range: {min !== -Infinity ? min : "..."} -{" "}
                  {max !== Infinity ? max : "..."})
                </span>
              )}
            </label>

            <input
              autoComplete="off"
              type="number"
              placeholder={field.placeholder || field.label}
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                valueAsNumber: true,
                validate: (value) => {
                  if (value === undefined || isNaN(value)) {
                    return field.required
                      ? t("form.required", { label: field.label })
                      : true;
                  }

                  if (value < min) return t("form.cannotBeLess", { min });
                  if (value > max) return t("form.cannotExceed", { max });
                  return true;
                },
              })}
              onKeyDown={(e) => {
                if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
              }}
              // 🔥 CLAMPING: Prevent typing beyond limits
              onChange={(e) => {
                const value = e.target.valueAsNumber;
                if (isNaN(value)) return;

                let clamped = value;

                if (value < min) clamped = min;
                if (value > max) clamped = max;

                // Only update if clamped
                if (clamped !== value) {
                  setValue(field.name, clamped, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                }
              }}
              // Optional: Visual feedback when at limit
              className={`w-full px-4 py-2 border rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 truncate ${
                currentValue === min || currentValue === max
                  ? "ring-2 ring-orange-400"
                  : ""
              }`}
              style={{ borderColor: PRIMARY }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onBlur={(e) => (e.currentTarget.style.borderColor = PRIMARY)}
            />

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }

      if (field.type === "date") {
        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2  md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <input
              type="date"
              placeholder={field.placeholder || "YYYY-MM-DD"}
              {...(field.disableFutureDates && {
                max: new Date().toISOString().split("T")[0],
              })}
              {...(field.min !== undefined && {
                min: typeof field.min === "function" ? field.min() : field.min,
              })}
              {...(field.max !== undefined && {
                max: typeof field.max === "function" ? field.max() : field.max,
              })}
              {...register(field.name, {
                ...(field.deps && { deps: field.deps }),
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                validate: (val) => {
                  if (!val) return true;
                  const [y, m, d] = val.split("-").map(Number);
                  if (!y || !m || !d) return t("form.invalidDate");
                  if (m < 1 || m > 12) return t("form.monthRange");
                  const maxDays = new Date(y, m, 0).getDate();
                  if (d < 1 || d > maxDays)
                    return t("form.dayRange", { max: maxDays });
                  // cross-field min/max validation
                  const minVal =
                    typeof field.min === "function" ? field.min() : field.min;
                  const maxVal =
                    typeof field.max === "function" ? field.max() : field.max;
                  if (minVal && val < minVal)
                    return t("form.notBefore", {
                      label: field.label,
                      date: minVal,
                    });
                  if (maxVal && val > maxVal)
                    return t("form.notAfter", {
                      label: field.label,
                      date: maxVal,
                    });
                  return true;
                },
              })}
              value={watch(field.name) || ""}
              onInput={(e) => {
                let val = e.target.value;

                // auto-fix month/day if out of bounds
                if (val.length === 10) {
                  const parts = val.split("-");
                  let y = Number(parts[0]);
                  let m = Math.min(Number(parts[1]), 12);
                  let maxDays = new Date(y, m, 0).getDate();
                  let d = Math.min(Number(parts[2]), maxDays);

                  const formatted = `${y.toString().padStart(4, "0")}-${m
                    .toString()
                    .padStart(2, "0")}-${d.toString().padStart(2, "0")}`;
                  setValue(field.name, formatted, {
                    shouldValidate: true,
                    shouldDirty: true,
                  });
                } else {
                  setValue(field.name, val, {
                    shouldValidate: false,
                    shouldDirty: true,
                  });
                }
              }}
              className="w-full px-4 py-2 border rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 truncate"
              style={{ borderColor: PRIMARY }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onBlur={(e) => (e.currentTarget.style.borderColor = PRIMARY)}
            />

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === CUSTOM (self-rendering, form-aware) ===
      // field.render({ watch, setValue, errors, t }) returns the JSX; field.rules are react-hook-form rules
      // registered on a hidden input so the value takes part in validate()/getValues() like any other field.
      if (field.type === "custom") {
        return (
          <div key={key} className={colSpan}>
            <input type="hidden" {...register(field.name, field.rules)} />
            {field.render({
              watch,
              setValue: (name, value, opts) => {
                setValue(name, value, {
                  shouldValidate: true,
                  shouldDirty: true,
                  ...opts,
                });
                // A programmatic setValue is not a "user event" for the watch subscription, so tell the
                // parent explicitly (same partial-update shape the select fields use).
                onChange?.({ [name]: value });
              },
              error: errors[field.name],
              errors,
              t,
            })}
          </div>
        );
      }

      // === CONTENT / CUSTOM JSX ===
      if (field.type === "content") {
        return (
          <div key={key} className={computeColSpan(field.gridCols || 12)}>
            {field.content}
          </div>
        );
      }

      if (field.type === "divider") {
        return (
          <div
            key={key}
            className={`${computeColSpan(field.gridCols || 12)} px-6`}
          >
            <div className="border-t border-gray-300 my-6" />

            {field.label && (
              <div className="-mt-4.5 mb-4">
                <span className="bg-white px-3 text-sm font-semibold text-gray-700">
                  {field.label}
                </span>
              </div>
            )}
          </div>
        );
      }

      // === READONLY (but controlled by form state) ===
      if (field.type === "readonly") {
        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>
            <div className="w-full px-4 py-2 border rounded-lg bg-gray-100">
              {watch(field.name) || "0"}
            </div>
            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === FLOAT (DECIMAL NUMBER) ===
      if (field.type === "float") {
        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2  md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <input
              autoComplete="off"
              type="number"
              step="any"
              readOnly={field.readOnly}
              placeholder={field.placeholder || field.label}
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                pattern: {
                  value: /^[0-9]*\.?[0-9]*$/,
                  message: t("form.decimalOnly"),
                },
                validate: (value) => {
                  if (value === undefined || value === null || value === "") {
                    return true;
                  }

                  const numericValue = Number(value);
                  if (Number.isNaN(numericValue)) {
                    return t("form.decimalOnly");
                  }

                  if (field.min !== undefined && numericValue < field.min) {
                    return (
                      field.minMessage ||
                      t("form.minValue", { label: field.label, min: field.min })
                    );
                  }

                  if (field.max !== undefined && numericValue > field.max) {
                    return (
                      field.maxMessage ||
                      t("form.maxValue", { label: field.label, max: field.max })
                    );
                  }

                  return true;
                },
              })}
              min={field.min}
              max={field.max}
              onKeyDown={(e) => {
                const invalid = ["e", "E", "+", "-"];
                if (invalid.includes(e.key)) e.preventDefault();

                // prevent more than one decimal point
                if (e.key === "." && (watch(field.name) || "").includes(".")) {
                  e.preventDefault();
                }
              }}
              className={`w-full px-4 py-2 border rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 truncate ${
                field.readOnly
                  ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                  : ""
              }`}
              style={{ borderColor: PRIMARY }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onBlur={(e) => (e.currentTarget.style.borderColor = PRIMARY)}
            />

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === DAYS OF WEEK MULTI-SELECT ===
      // if (field.type === "multiDays") {
      //   const dynamicOptions = (field.options || []).map((o) =>
      //     typeof o === "string" ? { label: o, value: o } : o
      //   );

      //   return (
      //     <div key={key} className={`${colSpan} min-w-0`}>
      //       <CustomSelect
      //         label={field.label}
      //         w
      //         name={field.name}
      //         options={dynamicOptions}
      //         register={register}
      //         required={field.required}
      //         error={errors[field.name]}
      //         placeholder={field.placeholder || t("form.selectDays")}
      //         setValue={setValue}
      //         value={watch(field.name)}
      //         isMulti={true}
      //       />
      //     </div>
      //   );
      // }
      if (field.type === "multiDays") {
        const dynamicOptions = (field.options || []).map((o) =>
          typeof o === "string" ? { label: o, value: o } : o
        );

        return (
          <div key={key} className={`${colSpan} min-w-0`}>
            <Select
              label={field.label}
              name={field.name}
              register={register}
              required={field.required}
              error={errors[field.name]}
              options={dynamicOptions}
              placeholder={field.placeholder || t("form.selectDays")}
              value={watch(field.name)}
              multiple={true}
              onChange={(val) => {
                setValue(field.name, val, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
              }}
            />
          </div>
        );
      }

      // === TEXTAREA ===
      if (field.type === "textarea") {
        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2  md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <textarea
              placeholder={field.placeholder || t("form.enterHere")}
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                minLength: field.minLength
                  ? {
                      value: field.minLength,
                      message:
                        field.minMessage ||
                        t("form.minChars", {
                          label: field.label,
                          min: field.minLength,
                        }),
                    }
                  : undefined,
                maxLength: field.maxLength
                  ? {
                      value: field.maxLength,
                      message:
                        field.maxMessage ||
                        t("form.maxChars", {
                          label: field.label,
                          max: field.maxLength,
                        }),
                    }
                  : undefined,
              })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg h-28 outline-none transition focus:outline-none focus:ring-primary focus:ring-1 "
            />
            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === RADIO ===
      if (field.type === "radio") {
        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <div className="flex gap-4 flex-wrap">
              {field.options?.map((opt) => {
                const stringValue = normalizeToString(opt.value);
                const currentValue = watch(field.name);

                return (
                  <label
                    key={stringValue}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="radio"
                      value={stringValue}
                      checked={normalizeToString(currentValue) === stringValue}
                      disabled={field.disabled}
                      {...register(field.name, {
                        required: field.required
                          ? t("form.required", { label: field.label })
                          : false,
                        setValueAs: (v) =>
                          restoreOriginalType(v, field.options),
                      })}
                      style={{ accentColor: PRIMARY }}
                    />
                    <span className="text-gray-700">{opt.label}</span>
                  </label>
                );
              })}
            </div>

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === DATE & TIME (DATETIME-LOCAL) ===
      if (field.type === "datetime") {
        const getMinValue = () =>
          typeof field.min === "function" ? field.min() : field.min;
        const getMaxValue = () =>
          typeof field.max === "function" ? field.max() : field.max;

        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <input
              type="datetime-local"
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
                validate: (val) => {
                  if (!val) return true;
                  const date = new Date(val);
                  if (isNaN(date.getTime())) return t("form.invalidDateTime");

                  const min = getMinValue();
                  const max = getMaxValue();

                  if (min && date < new Date(min)) {
                    return t("form.notEarlier", {
                      label: field.label,
                      date: min,
                    });
                  }

                  if (max && date > new Date(max)) {
                    return t("form.notLater", {
                      label: field.label,
                      date: max,
                    });
                  }

                  return true;
                },
              })}
              min={getMinValue()}
              max={getMaxValue()}
              value={watch(field.name) || ""}
              onChange={(e) =>
                setValue(field.name, e.target.value, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
              className="w-full px-4 py-2 border rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 truncate"
              style={{ borderColor: PRIMARY }}
              onFocus={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onBlur={(e) => (e.currentTarget.style.borderColor = PRIMARY)}
            />

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }

      // === FILE UPLOAD (IMAGE BOX 3-ROWS HIGH) ===
      if (field.type === "file") {
        return (
          <div
            key={key}
            className={`${colSpan} row-span-3`} // <-- MAKES IT 3 ROW HEIGHT
          >
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <div
              className="border rounded-md flex flex-col items-center justify-center p-3 pb-7 relative bg-(--primary2)"
              style={{ height: "240px", borderColor: PRIMARY }}
            >
              {/* Preview Box */}
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={t("form.preview")}
                  className="h-full w-full object-cover pb-7 rounded"
                />
              ) : (
                <div className="text-center text-white text-sm">
                  {t("form.noImage")}
                </div>
              )}

              {/* Upload & Delete Buttons */}
              <div className="absolute bottom-2 flex gap-2 ">
                <label className="cursor-pointer bg-primary text-white px-2 py-2 rounded-full text-sm hover:bg-(--primary-hover)">
                  <TiCameraOutline className="w-6 h-6" />
                  <input
                    type="file"
                    accept={field.accept || "image/*"}
                    {...register(field.name, {
                      required: field.required
                        ? t("form.required", { label: field.label })
                        : false,
                    })}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      setValue(field.name, file, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }}
                  />
                </label>

                {previewUrl && (
                  <button
                    type="button"
                    className="bg-red-600 text-white px-2 py-2 rounded-full text-sm hover:bg-red-700 cursor-pointer"
                    onClick={() => {
                      setValue(field.name, null, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }}
                  >
                    <RiDeleteBin6Line className="w-6 h-6 " />
                  </button>
                )}
              </div>
            </div>

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === DOCUMENT FILE UPLOAD (text-input styled) ===
      // === DOCUMENT FILE UPLOAD (text-input styled) ===
      if (field.type === "docfile") {
        const fileValue = watch(field.name);
        const documentUrl =
          typeof fileValue === "string" && fileValue ? fileValue : "";
        const getFileNameFromUrl = (value) => {
          if (!value || typeof value !== "string") return "";

          const withoutQuery = value.split("?")[0];
          const name = withoutQuery.split("/").pop();

          return name ? decodeURIComponent(name) : "";
        };
        const fileName =
          fileValue instanceof File
            ? fileValue.name
            : typeof fileValue === "string" && fileValue
            ? getFileNameFromUrl(fileValue)
            : "";

        return (
          <div key={key} className={colSpan}>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </label>

            <input
              type="hidden"
              {...register(field.name, {
                required: field.required
                  ? t("form.required", { label: field.label })
                  : false,
              })}
            />

            <label
              className="w-full px-4 py-2 border rounded-lg flex items-center justify-between cursor-pointer bg-white"
              style={{ borderColor: PRIMARY }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY_HOVER)
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = PRIMARY)
              }
            >
              <span
                className={`truncate text-sm ${
                  fileName ? "text-gray-800" : "text-gray-400"
                }`}
              >
                {fileName || field.placeholder || t("form.chooseFile")}
              </span>
              <div className="flex items-center gap-2 ml-2 shrink-0">
                {documentUrl && (
                  <button
                    type="button"
                    title={t("form.viewDocument")}
                    aria-label={t("form.viewDocument")}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      window.open(documentUrl, "_blank", "noopener,noreferrer");
                    }}
                    className="text-gray-500 hover:text-primary"
                  >
                    <FiEye className="w-4 h-4" />
                  </button>
                )}
                {fileName && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setValue(field.name, null, {
                        shouldValidate: true,
                        shouldDirty: true,
                      });
                    }}
                    className="text-red-500 hover:text-red-700 text-xs font-bold"
                  >
                    ✕
                  </button>
                )}

                {!documentUrl && <FiUpload className="w-4 h-4 text-gray-400" />}
              </div>
              <input
                type="file"
                accept={field.accept || "*"}
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setValue(field.name, file, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  }
                }}
              />
            </label>

            {errors[field.name] && (
              <p className="text-red-600 text-sm mt-1">
                {errors[field.name].message}
              </p>
            )}
          </div>
        );
      }
      // === SELECT ===
      // if (field.type === "select") {
      //   const memoizedOptions = memoizedSelectOptions[field.name] || [];

      //   return (
      //     <div key={key} className={`${colSpan} min-w-0`}>
      //       <CustomSelect
      //         label={field.label}
      //         name={field.name}
      //         options={memoizedOptions}
      //         register={register}
      //         required={field.required}
      //         error={errors[field.name]}
      //         placeholder={field.placeholder || t("form.select")}
      //         setValue={setValue}
      //         value={watch(field.name)}
      //         disabled={field.disabled}
      //         isMulti={field.isMulti || false} // 🔥 ADD THIS
      //         onChange={(val) => {
      //           // update RHF internal value programmatically
      //           setValue(field.name, val, {
      //             shouldDirty: true,
      //             shouldValidate: true,
      //           });

      //           // bubble per-field callback if field defines it
      //           field.onChange?.(val);

      //           // ALSO bubble a patch to global parent onChange (important for custom selects)
      //           // parent should merge the patch (see below change in parent)
      //           onChange?.({ [field.name]: val });
      //         }}
      //       />
      //     </div>
      //   );
      // }

      if (field.type === "select") {
        const memoizedOptions = memoizedSelectOptions[field.name] || [];
        const currentValue = watch(field.name);

        const hasCurrent = memoizedOptions.some(
          (o) => String(o.value) === String(currentValue)
        );

        const finalOptions =
          !hasCurrent &&
          currentValue != null &&
          currentValue !== "" &&
          field.selectedOption
            ? [...memoizedOptions, field.selectedOption]
            : memoizedOptions;

        return (
          <div key={key} className={`${colSpan} min-w-0`}>
            <Select
              label={field.label}
              name={field.name}
              register={register}
              required={field.required}
              error={errors[field.name]}
              options={finalOptions}
              labelAdornment={field.labelAdornment}
              placeholder={field.placeholder || t("form.select")}
              value={watch(field.name)}
              disabled={field.disabled}
              multiple={field.isMulti || false}
              onChange={(val, raw) => {
                setValue(field.name, val, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                field.onChange?.(val, raw);
                onChange?.({ [field.name]: val });
              }}
            />
          </div>
        );
      }

      if (field.type === "asyncSelect") {
        return (
          <div key={key} className={`${colSpan} min-w-0`}>
            <Select
              key={field.optionsKey}
              label={field.label}
              name={field.name}
              register={register}
              required={field.required}
              error={errors[field.name]}
              placeholder={field.placeholder || t("form.select")}
              value={watch(field.name)}
              disabled={field.disabled}
              multiple={field.isMulti || false}
              loadOptions={field.loadOptions}
              defaultOptions={field.defaultOptions || []}
              debounceMs={field.debounceMs ?? 300}
              getOptionLabel={field.getOptionLabel}
              getOptionValue={field.getOptionValue}
              onChange={(val, raw) => {
                setValue(field.name, val, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
                field.onChange?.(val, raw);
                onChange?.({ [field.name]: val });
              }}
            />
          </div>
        );
      }
      return null;
    };

    /**
     * 🔥 Render inputs grid
     *
     * Full-width fields (type "content" / "divider") and normal grid fields
     * are interleaved in the order they appear in `fields` — consecutive
     * grid fields are batched into a shared responsive grid (so their
     * columns/rows still line up), and each full-width field breaks out into
     * its own unpadded row at the point it occurs, instead of all full-width
     * fields being hoisted above every grid field regardless of where they
     * were declared.
     */
    const renderInputs = () => {
      const blocks = [];
      let currentRun = [];
      let currentRunSection;

      // activeSection is opt-in (undefined for every caller that doesn't
      // pass it) — isSectionHidden is always false in that case, so
      // behavior is byte-for-byte identical to before this field existed.
      const isSectionHidden = (section) =>
        activeSection != null && section != null && section !== activeSection;

      const flushRun = () => {
        if (currentRun.length === 0) return;
        const section = currentRunSection;
        blocks.push(
          <div
            key={`grid-${blocks.length}`}
            data-section={section}
            className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 px-6 ${
              isSectionHidden(section) ? "hidden" : ""
            }`}
          >
            {currentRun.map((field) => renderField(field))}
          </div>
        );
        currentRun = [];
        currentRunSection = undefined;
      };

      fields.forEach((field) => {
        if (isFullWidthField(field)) {
          flushRun();
          blocks.push(
            <div
              key={field.name || `content-${blocks.length}`}
              data-section={field.section}
              className={isSectionHidden(field.section) ? "hidden" : ""}
            >
              {renderField(field)}
            </div>
          );
        } else {
          // A section boundary between two non-full-width fields (no
          // divider/content field between them) still needs to split the
          // shared grid run, otherwise the whole run would be hidden/shown
          // as one unit keyed off whichever section happened to be set
          // last.
          if (currentRun.length > 0 && field.section !== currentRunSection) {
            flushRun();
          }
          currentRun.push(field);
          currentRunSection = field.section;
        }
      });
      flushRun();

      return <>{blocks}</>;
    };

    /**
     * 🔥 Render action buttons
     */
    const renderActions = () => {
      if (!actions) return null;

      return (
        <div className="flex md:flex-row flex-col justify-center gap-3 mt-6">
          {React.Children.map(actions, (child) => {
            if (!React.isValidElement(child)) return null;

            // Auto-disable submit when loading
            if (child.props?.type === "submit") {
              return React.cloneElement(child, {
                disabled: loading,
              });
            }

            return child;
          })}
        </div>
      );
    };

    return (
      <div className="w-full">
        <div className="bg-white rounded-2xl pb-0 pt-2 " style={{ height }}>
          {resolvedTitle && (
            <h2 className="text-xl px-1 mb-4">{resolvedTitle}</h2>
          )}
          {onSubmit ? (
            /**
             * SINGLE FORM MODE
             */
            <form
              onSubmit={handleSubmit(internalSubmit, onInvalid)}
              autoComplete="off"
            >
              <div>{renderInputs()}</div>
              <div
                className={`${
                  isBorder ? "" : " border-t mt-5 border-gray-300 px-6"
                }`}
              >
                {renderActions()}
              </div>
            </form>
          ) : (
            /**
             * MULTI FORM MODE (NO submit button)
             */
            <>{renderInputs()}</>
          )}
        </div>
      </div>
    );
  }
);

FormMaster.displayName = "FormMaster";

export default FormMaster;
