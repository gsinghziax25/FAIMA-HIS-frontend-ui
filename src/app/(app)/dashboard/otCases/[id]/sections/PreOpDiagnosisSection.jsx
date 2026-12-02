"use client";

import React from "react";
import { Controller, useForm } from "react-hook-form";
import { Save, Stethoscope } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Select from "@/components/ui/Select";
import { useGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { useUpdateOTCaseMutation } from "@/features/api/otApi";
import { buildUpdatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

export const PreOpDiagnosisSection = ({ otCase }) => {
  const t = useT("ot");
  const [updateCase, { isLoading: saving }] = useUpdateOTCaseMutation();
  const { data: diagnoses, isLoading: diagnosesLoading } =
    useGetDiagnosisMasterQuery();
  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      preOpDiagnosisId: otCase.preOpDiagnosisId || "",
      preOpDiagnosis: otCase.preOpDiagnosis || "",
      indicationForSurgery: otCase.indicationForSurgery || "",
      relevantClinicalFindings: otCase.relevantClinicalFindings || "",
      relevantInvestigationFindings: otCase.relevantInvestigationFindings || "",
      previousTreatment: otCase.previousTreatment || "",
      previousSurgery: otCase.previousSurgery || "",
    },
  });
  const fields = [
    {
      name: "preOpDiagnosis",
      label: "freeText",
      placeholder: "freeTextPlaceholder",
      required: true,
      input: true,
    },
    { name: "indicationForSurgery", label: "indication", required: true },
    { name: "relevantClinicalFindings", label: "clinicalFindings" },
    {
      name: "relevantInvestigationFindings",
      label: "investigationFindings",
      required: true,
    },
    { name: "previousTreatment", label: "previousTreatment" },
    { name: "previousSurgery", label: "previousSurgery" },
  ];
  const onSubmit = async (values) => {
    try {
      await updateCase(
        buildUpdatePayload({
          ...otCase,
          ...values,
          preOpDiagnosisId: values.preOpDiagnosisId || null,
        })
      ).unwrap();
      handleApiSuccess(t("otCase.preop.saved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <section className="mb-6 overflow-hidden rounded-xl border border-blue-100 bg-white shadow-md">
      <header className="flex items-center gap-4 bg-gradient-to-r from-[#214465] via-[#2c5277] to-[#55789b] px-5 py-5 text-white md:px-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15">
          <Stethoscope className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="border-s border-white/40 ps-4 text-lg font-semibold leading-7 md:text-xl">
          {t("otCase.preop.title")}
        </h2>
      </header>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <fieldset
          disabled={saving}
          className="grid min-w-0 grid-cols-1 gap-x-6 gap-y-5 bg-gradient-to-br from-blue-50/40 to-white p-5 md:grid-cols-2 md:p-6"
        >
          <div className="min-w-0">
            <Controller
              name="preOpDiagnosisId"
              control={control}
              render={({ field }) => (
                <Select
                  name={field.name}
                  label={t("otCase.preop.icdDiagnosis")}
                  value={field.value}
                  onChange={(value) => field.onChange(value || "")}
                  disabled={saving}
                  loading={diagnosesLoading}
                  options={(diagnoses?.data || []).map((diagnosis) => ({
                    value: diagnosis.id,
                    label: `${diagnosis.name}${
                      diagnosis.icdCode ? ` (${diagnosis.icdCode})` : ""
                    }`,
                  }))}
                  placeholder={t("otCase.preop.icdSearchPlaceholder")}
                  className="min-h-11 border-slate-300 shadow-xs"
                />
              )}
            />
          </div>
          {fields.map(({ name, label, placeholder, required, input }) => {
            const Control = input ? Input : Textarea;
            const fieldLabel = t(`otCase.preop.${label}`);
            return (
              <div key={name} className="min-w-0">
                <label
                  htmlFor={`preop-${name}`}
                  className="mb-2 block text-sm font-medium leading-5 text-[#214465]"
                >
                  {fieldLabel}
                  {required && <span className="ms-1 text-red-500">*</span>}
                </label>
                <Control
                  id={`preop-${name}`}
                  {...register(name, {
                    validate: required
                      ? (value) =>
                          Boolean(value?.trim()) ||
                          t("common.fieldRequired", { field: fieldLabel })
                      : undefined,
                  })}
                  aria-required={Boolean(required)}
                  aria-invalid={Boolean(errors[name])}
                  aria-describedby={
                    errors[name] ? `preop-${name}-error` : undefined
                  }
                  placeholder={t(
                    `otCase.preop.${placeholder || `${label}Placeholder`}`
                  )}
                  className={`border-slate-300 bg-white text-sm shadow-xs ${
                    input ? "min-h-11" : "min-h-28"
                  } ${errors[name] ? "border-red-500" : ""}`}
                />
                {errors[name] && (
                  <p
                    id={`preop-${name}-error`}
                    role="alert"
                    className="mt-1 text-xs text-red-600"
                  >
                    {errors[name].message}
                  </p>
                )}
              </div>
            );
          })}
          <div className="flex items-end justify-end md:pt-6">
            <Button
              type="submit"
              variant="danger"
              disabled={saving}
              className="min-h-11 gap-2 rounded-lg px-5 text-sm font-medium shadow-sm"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              {saving ? t("common.saving") : t("otCase.preop.save")}
            </Button>
          </div>
        </fieldset>
      </form>
    </section>
  );
};
