"use client";

import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";

export function OTSectionCard({ title, children }) {
  return (
    <section className="mb-6 overflow-hidden rounded-xl border border-blue-100 bg-white shadow-md">
      <header className="flex items-center gap-4 bg-gradient-to-r from-[#214465] via-[#2c5277] to-[#55789b] px-5 py-5 text-white md:px-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15"><ClipboardList className="h-6 w-6" aria-hidden="true" /></span>
        <h2 className="border-s border-white/40 ps-4 text-lg font-semibold md:text-xl">{title}</h2>
      </header>
      <div className="bg-gradient-to-br from-blue-50/40 to-white p-5 md:p-6">{children}</div>
    </section>
  );
}

export function OTFormField({ name, label, value, onChange, type = "text", options, loadOptions, required, error, placeholder, disabled, ...props }) {
  const t = useT("ot");
  const id = `ot-${name}`;
  if (type === "boolean" || options || loadOptions) {
    const boolean = type === "boolean";
    return (
      <div className="min-w-0">
        <Select name={name} label={label} required={Boolean(required)} disabled={disabled}
          value={boolean ? value == null ? "" : value ? "yes" : "no" : value}
          onChange={(next, option) => onChange(boolean ? next === "yes" ? true : next === "no" ? false : null : next || "", option)}
          options={boolean ? [{ value: "yes", label: t("common.yes") }, { value: "no", label: t("common.no") }] : options}
          loadOptions={loadOptions} searchable={!boolean} placeholder={placeholder}
          error={error ? { message: error } : undefined}
          className="min-h-11 border-slate-300 bg-white shadow-xs" {...props} />
      </div>
    );
  }
  const Control = type === "textarea" ? Textarea : Input;
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-[#214465]">{label}{required && <span className="ms-1 text-red-500">*</span>}</label>
      <Control id={id} name={name} type={type === "textarea" ? undefined : type} value={value}
        onChange={(event) => onChange(event.target.value)} placeholder={placeholder} disabled={disabled}
        required={Boolean(required)} aria-required={Boolean(required)} aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`min-h-11 min-w-0 border-slate-300 bg-white text-sm shadow-xs ${error ? "border-red-500" : ""}`} {...props} />
      {error && <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function useOTValidation() {
  const t = useT("ot");
  const [errors, setErrors] = useState({});
  const clearError = (name) => setErrors((prev) => ({ ...prev, [name]: undefined }));
  const validate = (values, fields) => {
    const next = {};
    for (const [name, label, positive] of fields) {
      const value = values[name];
      if (value == null || String(value).trim() === "") next[name] = t("common.fieldRequired", { field: label });
      else if (positive && (!Number.isFinite(Number(value)) || Number(value) <= 0)) next[name] = t("common.positiveNumber", { field: label });
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };
  return { errors, clearError, validate };
}
