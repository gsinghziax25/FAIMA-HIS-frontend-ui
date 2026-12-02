"use client";

import React, { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
// import { useCreateIpdOtRequestMutation } from "@/features/api/otApi";
import { handleApiError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import Select from "@/components/ui/Select";
import { useProcedureList } from "@/hooks/useAsyncOptions/useProcedureList";
import { useDiagnosisList } from "@/hooks/useAsyncOptions/useDiagnosisList";
import { useCreateIpdOtRequestMutation } from "@/features/api/stationRequestsApi";
import Swal from "sweetalert2";

// Values are sent to the API as-is (must match backend enums); only labels are translated.
const LATERALITY_VALUES = [
  ["Left", "left"],
  ["Right", "right"],
  ["Bilateral", "bilateral"],
  ["Not Applicable", "not_applicable"],
];
const PRIORITY_VALUES = [
  ["Elective", "elective"],
  ["Urgent", "urgent"],
  ["Emergency", "emergency"],
];

const INDICATION_MAX = 1000;

const DEFAULT_VALUES = {
  procedureId: null,
  laterality: "",
  diagnosisId: null,
  indication: "",
  priority: "Elective",
};

// Module-level so they stay referentially stable across renders.
const getId = (option) => option?.id;
const procedureLabel = (option) =>
  option?.name
    ? `${option?.code ? `${option.code} - ` : ""}${option.name}`
    : "";
const diagnosisLabel = (option) =>
  option?.name
    ? `${option?.icdCode ? `${option.icdCode} - ` : ""}${option.name}`
    : "";

export default function OtRequestModal({ open, onOpenChange, admission }) {
  const t = useT("ipd");
  const k = (key, opts) => t(`admOtRequest.${key}`, opts);

  const [createOtRequest, { isLoading }] = useCreateIpdOtRequestMutation();
  const procedureList = useProcedureList();
  const diagnosisList = useDiagnosisList();

  const lateralityOptions = useMemo(
    () =>
      LATERALITY_VALUES.map(([value, key]) => ({
        value,
        label: t(`admOtRequest.laterality.${key}`),
      })),
    [t]
  );
  const priorityOptions = useMemo(
    () =>
      PRIORITY_VALUES.map(([value, key]) => ({
        value,
        label: t(`admOtRequest.priority.${key}`),
      })),
    [t]
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ defaultValues: DEFAULT_VALUES });

  // Fresh form every time the dialog opens (or targets a different admission).
  useEffect(() => {
    if (open) reset(DEFAULT_VALUES);
  }, [open, admission?.id, reset]);

  const handleOpenChange = (next) => {
    if (isLoading) return; // don't close mid-submit
    onOpenChange?.(next);
  };

  const onSubmit = async (values) => {
    if (!admission?.id) return;
    try {
      await createOtRequest({
        ipdAdmissionId: admission.id,
        procedureId: values.procedureId,
        laterality: values.laterality,
        diagnosisId: values.diagnosisId,
        indication: values.indication.trim(),
        priority: values.priority,
      }).unwrap();

      await Swal.fire({
        icon: "success",
        title: "Success!",
        text: "OT request created successfully.",
        timer: 2000,
        showConfirmButton: false,
      });
      onOpenChange?.(false);
    } catch (error) {
      handleApiError(
        error?.data?.message || error?.message || k("toast.failed")
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl gap-0 p-0">
        <DialogHeader className="bg-primary px-6 py-4 text-white">
          <DialogTitle>{k("title")}</DialogTitle>
          <DialogDescription className="text-white/80">
            {admission?.patientName || "-"}
            {admission?.patientMRN && (
              <>
                {" "}
                · {k("mrn")}: <bdi>{admission.patientMRN}</bdi>
              </>
            )}
            {admission?.admissionNumber && (
              <>
                {" "}
                · <bdi>{admission.admissionNumber}</bdi>
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="grid max-h-[65vh] grid-cols-1 gap-4 overflow-y-auto p-6 md:grid-cols-2">
            <div className="md:col-span-2">
              <Controller
                name="procedureId"
                control={control}
                rules={{ required: k("validation.procedureRequired") }}
                render={({ field, fieldState }) => (
                  <Select
                    label={k("fields.procedure")}
                    required
                    value={field.value}
                    onChange={(v) => field.onChange(v)}
                    loadOptions={procedureList}
                    getOptionLabel={procedureLabel}
                    getOptionValue={getId}
                    placeholder={k("placeholders.procedure")}
                    searchPlaceholder={k("placeholders.searchProcedure")}
                    disabled={isLoading}
                    error={fieldState.error}
                  />
                )}
              />
            </div>

            <div className="md:col-span-2">
              <Controller
                name="diagnosisId"
                control={control}
                rules={{ required: k("validation.diagnosisRequired") }}
                render={({ field, fieldState }) => (
                  <Select
                    label={k("fields.diagnosis")}
                    required
                    value={field.value}
                    onChange={(v) => field.onChange(v)}
                    loadOptions={diagnosisList}
                    getOptionLabel={diagnosisLabel}
                    getOptionValue={getId}
                    placeholder={k("placeholders.diagnosis")}
                    searchPlaceholder={k("placeholders.searchDiagnosis")}
                    disabled={isLoading}
                    error={fieldState.error}
                  />
                )}
              />
            </div>

            <Controller
              name="laterality"
              control={control}
              rules={{ required: k("validation.lateralityRequired") }}
              render={({ field, fieldState }) => (
                <Select
                  label={k("fields.laterality")}
                  required
                  searchable={false}
                  options={lateralityOptions}
                  value={field.value}
                  onChange={(v) => field.onChange(v)}
                  placeholder={k("placeholders.laterality")}
                  disabled={isLoading}
                  error={fieldState.error}
                />
              )}
            />

            <Controller
              name="priority"
              control={control}
              rules={{ required: k("validation.priorityRequired") }}
              render={({ field, fieldState }) => (
                <Select
                  label={k("fields.priority")}
                  required
                  searchable={false}
                  options={priorityOptions}
                  value={field.value}
                  onChange={(v) => field.onChange(v)}
                  placeholder={k("placeholders.priority")}
                  disabled={isLoading}
                  error={fieldState.error}
                />
              )}
            />

            <div className="md:col-span-2">
              <label
                htmlFor="ot-indication"
                className="mb-2 block font-medium md:text-sm lg:text-base"
              >
                {k("fields.indication")}{" "}
                <span className="text-gray-400">{k("optionalSuffix")}</span>
              </label>
              <textarea
                id="ot-indication"
                rows={4}
                disabled={isLoading}
                placeholder={k("placeholders.indication")}
                {...register("indication", {
                  maxLength: {
                    value: INDICATION_MAX,
                    message: k("validation.indicationMax", {
                      max: INDICATION_MAX,
                    }),
                  },
                })}
                className="w-full resize-y rounded-md border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15 disabled:opacity-50"
              />
              {errors.indication && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.indication.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter className="border-t border-gray-200 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
              disabled={isLoading}
            >
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? k("buttons.submitting") : k("buttons.submit")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
