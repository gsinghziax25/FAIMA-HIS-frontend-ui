"use client";

import React from "react";
import * as yup from "yup";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import Select from "@/components/ui/Select";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";

export default function SafetyEntryForm({
  fields,
  onSubmit,
  submitText,
  submitting,
  onCancel,
}) {
  const t = useT("ipd");
  const shell = useT("shell");
  const shape = {};
  const initialValues = {};
  const normalizedFields = fields.map((field) => {
    const requiredMessage = shell("form.required", { label: field.label });
    initialValues[field.name] = ["boolean", "checkbox"].includes(field.type)
      ? false
      : "";
    let rule = yup.string().ensure().trim();
    if (field.type === "select") {
      rule = rule.test(
        "option",
        requiredMessage,
        (value) =>
          !value ||
          field.options.some((option) => String(option.value) === value)
      );
    }
    if (["boolean", "checkbox"].includes(field.type)) rule = yup.boolean();
    if (field.type === "float") {
      rule = yup
        .number()
        .transform((value, original) => (original === "" ? null : value))
        .nullable()
        .typeError(shell("form.decimalOnly"))
        .positive(shell("form.minValue", { label: field.label, min: 0 }));
    }
    if (field.required)
      rule = ["boolean", "checkbox"].includes(field.type)
        ? rule.oneOf([true], t("safetyReg.toasts.consentRequired"))
        : rule.required(requiredMessage);
    if (field.requiredWhen)
      rule = rule.when(field.requiredWhen, {
        is: true,
        then: (schema) => schema.required(requiredMessage),
      });
    shape[field.name] = rule;
    return {
      gridCols: 2,
      ...field,
      ...(field.type === "select"
        ? { placeholder: t("safetyReg.select") }
        : {}),
      ...(field.type === "boolean"
        ? {
            type: "radio",
            options: [
              { label: t("common.yes"), value: true },
              { label: t("common.no"), value: false },
            ],
          }
        : {}),
    };
  });
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: initialValues,
    resolver: yupResolver(yup.object(shape)),
    mode: "onChange",
    reValidateMode: "onChange",
  });
  const busy = submitting || isSubmitting;
  const inputClass =
    "w-full min-h-10 px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-primary text-sm disabled:bg-gray-100";
  const errorId = (name) => `safety-${name}-error`;
  const renderField = (field) => {
    if (field.showWhen && !watch(field.showWhen)) return null;
    const error = errors[field.name];
    const id = `safety-${field.name}`;
    const wrapperClass = `min-w-0 col-span-1 ${
      field.gridCols === 4 ? "sm:col-span-4" : "sm:col-span-2"
    } ${field.className || ""}`;
    const errorMessage = error && (
      <p
        id={errorId(field.name)}
        className="text-red-600 text-sm mt-1"
        role="alert"
      >
        {error.message}
      </p>
    );
    const label = (
      <label
        htmlFor={id}
        className="block font-medium mb-2 md:text-sm lg:text-base"
      >
        {field.label}
        {(field.required ||
          (field.requiredWhen && watch(field.requiredWhen))) && (
          <span className="text-red-500">*</span>
        )}
      </label>
    );
    if (field.type === "custom") {
      return (
        <div key={field.name} className={wrapperClass}>
          {field.render({ watch, setValue, error, errors })}
        </div>
      );
    }
    if (field.type === "checkbox") {
      return (
        <div key={field.name} className={wrapperClass}>
          <label
            htmlFor={id}
            className="flex items-center gap-3 cursor-pointer min-h-10 w-fit"
          >
            <Controller
              name={field.name}
              control={control}
              render={({ field: input }) => (
                <input
                  id={id}
                  type="checkbox"
                  name={input.name}
                  ref={input.ref}
                  onBlur={input.onBlur}
                  checked={Boolean(input.value)}
                  disabled={field.disabled || busy}
                  aria-required={field.required || undefined}
                  aria-invalid={!!error}
                  aria-describedby={error ? errorId(field.name) : undefined}
                  onChange={(event) => {
                    input.onChange(event.target.checked);
                    if (!event.target.checked)
                      (field.clearOnUncheck || []).forEach((name) => {
                        setValue(name, "", { shouldDirty: true });
                        clearErrors(name);
                      });
                  }}
                  className="h-4 w-4 shrink-0 accent-primary cursor-pointer"
                />
              )}
            />
            <span className="font-medium md:text-sm lg:text-base">
              {field.label}
              {field.required && <span className="text-red-500">*</span>}
            </span>
          </label>
          {errorMessage}
        </div>
      );
    }
    if (field.type === "select") {
      return (
        <div key={field.name} className={wrapperClass}>
          <Controller
            name={field.name}
            control={control}
            render={({ field: input }) => (
              <Select
                label={field.label}
                name={input.name}
                required={
                  field.required ||
                  Boolean(field.requiredWhen && watch(field.requiredWhen))
                }
                options={field.options}
                placeholder={field.placeholder}
                value={input.value}
                onChange={input.onChange}
                error={error}
                disabled={field.disabled || busy}
              />
            )}
          />
        </div>
      );
    }
    if (field.type === "radio") {
      return (
        <fieldset key={field.name} className={wrapperClass}>
          <legend className="font-medium mb-2 md:text-sm lg:text-base">
            {field.label}
          </legend>
          <Controller
            name={field.name}
            control={control}
            render={({ field: input }) => (
              <div className="flex items-center gap-4 min-h-10">
                {field.options.map((option) => (
                  <label
                    key={String(option.value)}
                    className="flex items-center gap-2 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name={input.name}
                      ref={input.ref}
                      value={String(option.value)}
                      checked={input.value === option.value}
                      onBlur={input.onBlur}
                      onChange={() => input.onChange(option.value)}
                      disabled={busy || field.disabled}
                      className="accent-primary"
                    />
                    {option.label}
                  </label>
                ))}
              </div>
            )}
          />
          {errorMessage}
        </fieldset>
      );
    }
    const commonProps = {
      id,
      placeholder: field.placeholder || field.label,
      disabled: field.disabled || busy,
      "aria-required":
        field.required ||
        Boolean(field.requiredWhen && watch(field.requiredWhen)),
      "aria-invalid": !!error,
      "aria-describedby": error ? errorId(field.name) : undefined,
    };
    return (
      <div key={field.name} className={wrapperClass}>
        {label}
        {field.type === "textarea" ? (
          <textarea
            {...commonProps}
            {...register(field.name)}
            rows={4}
            className={`${inputClass} min-h-28`}
          />
        ) : (
          <input
            {...commonProps}
            {...register(field.name)}
            type={field.type === "float" ? "number" : "text"}
            step={field.type === "float" ? "any" : undefined}
            className={inputClass}
          />
        )}
        {errorMessage}
      </div>
    );
  };
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (values) => {
        const saved = await onSubmit(values);
        if (saved) reset();
      })}
    >
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {normalizedFields.map(renderField)}
      </div>
      <div
        className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-3 mt-4 ${
          onCancel ? "border-t border-gray-200 pt-4" : ""
        }`}
      >
        {onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={busy}
            className="w-full sm:w-auto min-h-10"
          >
            {t("common.cancel")}
          </Button>
        )}
        <Button
          type="submit"
          variant="danger"
          disabled={busy}
          className="w-full sm:w-auto min-h-10"
        >
          <FiPlus className="h-4 w-4" aria-hidden="true" />
          {busy ? t("common.saving") : submitText}
        </Button>
      </div>
    </form>
  );
}
