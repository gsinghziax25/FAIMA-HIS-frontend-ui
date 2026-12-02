"use client";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import Select from "@/components/ui/Select";
import { createContext, useContext, useMemo, useRef } from "react";


const SelectedOptionCacheContext = createContext(null);


export const SelectedOptionCacheProvider = ({ children }) => {
  const cacheRef = useRef(new Map());
  return (
    <SelectedOptionCacheContext.Provider value={cacheRef.current}>
      {children}
    </SelectedOptionCacheContext.Provider>
  );
};

const defaultGetOptionValue = (o) => o?.value;

export const FieldShell = ({ label, required, error, helperText, htmlFor, className = "", children }) => (
  <div className={className}>
    {label && (
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-gray-800">
        {label}
        {required && <span className="ms-0.5 text-red-500">*</span>}
      </label>
    )}
    {children}
    {error ? (
      <p role="alert" className="mt-1 text-xs text-red-600">{error.message}</p>
    ) : helperText ? (
      <p className="mt-1 text-xs text-gray-500">{helperText}</p>
    ) : null}
  </div>
);

const inputClass = (error, extra = "") =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none transition focus:ring-2 disabled:cursor-not-allowed disabled:bg-gray-100 ${
    error ? "border-red-400 focus:ring-red-200" : "border-gray-300 focus:border-primary focus:ring-primary/20"
  } ${extra}`;

export const RHFInput = ({ name, label, required, helperText, className, icon: Icon, type = "text", ...rest }) => {
  const { register, getFieldState, formState } = useFormContext();
  const { error } = getFieldState(name, formState);
  return (
    <FieldShell label={label} required={required} error={error} helperText={helperText} htmlFor={name} className={className}>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        )}
        <input
          id={name}
          type={type}
          aria-invalid={Boolean(error)}
          className={inputClass(error, Icon ? "ps-9" : "")}
          {...rest}
          {...register(name)}
        />
      </div>
    </FieldShell>
  );
};

export const RHFTextarea = ({ name, label, required, helperText, className, rows = 3, ...rest }) => {
  const { register, getFieldState, formState } = useFormContext();
  const { error } = getFieldState(name, formState);
  return (
    <FieldShell label={label} required={required} error={error} helperText={helperText} htmlFor={name} className={className}>
      <textarea
        id={name}
        rows={rows}
        aria-invalid={Boolean(error)}
        className={inputClass(error, "resize-y")}
        {...rest}
        {...register(name)}
      />
    </FieldShell>
  );
};

/** Wraps the shared Select (static `options` or async `loadOptions`). */
// export const RHFSelect = ({ name, label, required, helperText, className, onValueChange, ...selectProps }) => {
//   const { control } = useFormContext();
//   return (
//     <Controller
//       name={name}
//       control={control}
//       render={({ field, fieldState }) => (
//         <FieldShell label={label} required={required} error={fieldState.error} helperText={helperText} className={className}>
//           <Select
//             {...selectProps}
//             value={field.value ?? ""}
//             onChange={(value, raw) => {
//               field.onChange(value ?? null);
//               onValueChange?.(value, raw);
//             }}
//             className={fieldState.error ? "ring-1 ring-red-400" : ""}
//           />
//         </FieldShell>
//       )}
//     />
//   );
// };

export const RHFSelect = ({
  name,
  label,
  required,
  helperText,
  className,
  onValueChange,
  defaultOptions,
  ...selectProps
}) => {
  const { control } = useFormContext();
  const cache = useContext(SelectedOptionCacheContext);
  const value = useWatch({ control, name });
  const isAsync = typeof selectProps.loadOptions === "function";
  const getOptionValue = selectProps.getOptionValue ?? defaultGetOptionValue;

  // Prepend the cached raw option when it matches the current value, so the
  // remounted Select can resolve the label without a fetch.
  const seededOptions = useMemo(() => {
    const base = Array.isArray(defaultOptions) ? defaultOptions : [];
    if (!isAsync || value == null || value === "") return base;
    const cached = cache?.get(name);
    if (!cached || getOptionValue(cached) !== value) return base;
    return base.some((o) => getOptionValue(o) === value) ? base : [cached, ...base];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultOptions, value, isAsync, name]);

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FieldShell
          label={label}
          required={required}
          error={fieldState.error}
          helperText={helperText}
          className={className}
        >
          <Select
            {...selectProps}
            defaultOptions={seededOptions}
            value={field.value ?? ""}
            onChange={(next, raw) => {
              if (cache) {
                if (raw) cache.set(name, raw);
                else cache.delete(name);
              }
              field.onChange(next ?? null);
              onValueChange?.(next, raw);
            }}
            className={fieldState.error ? "ring-1 ring-red-400" : ""}
          />
        </FieldShell>
      )}
    />
  );
};

export const RHFCheckbox = ({ name, label, description, required, onValueChange }) => {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <div>
          <label className="flex w-fit cursor-pointer select-none items-start gap-3">
            <input
              type="checkbox"
              ref={field.ref}
              checked={Boolean(field.value)}
              onBlur={field.onBlur}
              onChange={(e) => {
                field.onChange(e.target.checked);
                onValueChange?.(e.target.checked);
              }}
              className="mt-0.5 h-5 w-5 cursor-pointer accent-primary"
            />
            <span>
              <span className="text-sm font-medium text-gray-800">
                {label}
                {required && <span className="ms-0.5 text-red-500">*</span>}
              </span>
              {description && <span className="block text-xs text-gray-500">{description}</span>}
            </span>
          </label>
          {fieldState.error && (
            <p role="alert" className="ms-8 mt-1 text-xs text-red-600">{fieldState.error.message}</p>
          )}
        </div>
      )}
    />
  );
};

export const ReadonlyField = ({ label, value, helperText, className }) => (
  <FieldShell label={label} helperText={helperText} className={className}>
    <div className="min-h-10 w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700">
      {value || "—"}
    </div>
  </FieldShell>
);