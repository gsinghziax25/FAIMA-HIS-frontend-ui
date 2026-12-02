"use client";
import {
  useCreateDischargeMedicationMutation,
  useDischargeAdmissionMutation,
} from "@/features/api/ipdApi";
import {
  emptyDischargeForm,
  makeMedicationRow,
} from "../utils/emptyDischargeForm";
import { useEffect, useMemo, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useMedicineList } from "@/hooks/useAsyncOptions/useMedicineList";
import { handleApiError, showWarning } from "@/utils/alertServices";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import Swal from "sweetalert2";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import Select from "@/components/ui/Select";
import { Button } from "@/components/ui/button";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { openIpdPdf } from "@/utils/opdPdf";
import {
  CONDITION_AT_DISCHARGE_OPTIONS,
  DISCHARGE_DISPOSITION_OPTIONS,
  DISCHARGE_MEDICATION_ACTION_OPTIONS,
} from "../constants";
import { dischargeSchema } from "../schema/dischargeSchema";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { localizeOptions } from "../optionLabels";

const dischargeInputClass =
  "w-full px-4 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1";
const dischargeTextareaClass =
  "w-full px-4 py-3 border border-gray-300 rounded-lg h-20 outline-none transition focus:outline-none focus:ring-primary focus:ring-1";

const printDischargeSummary = (admissionId) =>
  openIpdPdf(`/api/IPD_Admission/${admissionId}/discharge-summary-pdf`);

const getLocalDateTime = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;

  return new Date(now.getTime() - offset)
    .toISOString()
    .slice(0, 16);
};

const providerOptionLabel = (p) =>
  p?.specializationName
    ? `${p.providerName} (${p.specializationName})`
    : p?.providerName;

export const DischargeAdmissionModal = ({ open, onOpenChange, admission }) => {
  const t = useT("ipd");
  const optional = (key) => `${t(key)} ${t("admDischarge.optionalSuffix")}`;
  const dispositionOptions = useMemo(
    () => localizeOptions(t, "dischargeDisposition", DISCHARGE_DISPOSITION_OPTIONS),
    [t]
  );
  const conditionOptions = useMemo(
    () => localizeOptions(t, "conditionAtDischarge", CONDITION_AT_DISCHARGE_OPTIONS),
    [t]
  );
  const medicationActionOptions = useMemo(
    () =>
      localizeOptions(
        t,
        "dischargeMedicationAction",
        DISCHARGE_MEDICATION_ACTION_OPTIONS
      ),
    [t]
  );
  const [dischargeAdmission, { isLoading: submitting }] =
    useDischargeAdmissionMutation();
  const [createDischargeMedication] = useCreateDischargeMedicationMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(dischargeSchema),
    defaultValues: emptyDischargeForm(),
    mode: "onSubmit",
  });

  const loadDischargingPhysicians = useProviderMasterList();
  const loadFollowUpDoctors = useProviderMasterList();
  const loadMedicines = useMedicineList();

  // Discharge Medications — repeatable row list, intentionally NOT part of
  // the RHF form/discharge payload. Saved via its own create calls, in a
  // best-effort loop, only after the discharge itself has succeeded.
  const [medicationRows, setMedicationRows] = useState([]);
  const [savingMedications, setSavingMedications] = useState(false);

  useEffect(() => {
    if (open) {
      reset(emptyDischargeForm());
      setMedicationRows([]);
    }
  }, [open, admission?.id, reset]);

  const addMedicationRow = () =>
    setMedicationRows((prev) => [...prev, makeMedicationRow()]);
  const removeMedicationRow = (rowId) =>
    setMedicationRows((prev) => prev.filter((r) => r.rowId !== rowId));
  const updateMedicationRow = (rowId, patch) =>
    setMedicationRows((prev) =>
      prev.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r))
    );

  const dischargeDisposition = watch("dischargeDisposition");
  const isDeceased = dischargeDisposition === "Deceased";

  const followUpHref = admission?.patientId
    ? `/dashboard/appointmentCreation?patientId=${admission.patientId}`
    : "/dashboard/appointmentCreation";


  const onSubmit = async (form) => {
    const payload = {
      id: admission.id,
      dischargeDate: new Date(form.dischargeDate).toISOString(),
      dischargeDisposition: form.dischargeDisposition,
      dischargingPhysicianId: form.dischargingPhysicianId,
      finalDiagnosis: form.finalDiagnosis,
      proceduresPerformed: form.proceduresPerformed || null,
      complications: form.complications || null,
      conditionAtDischarge: form.conditionAtDischarge,
      dischargeSummaryNotes: form.dischargeSummaryNotes || null,
      dischargeMedicationsReconciled: form.dischargeMedicationsReconciled,
      dischargeEducationProvided: form.dischargeEducationProvided,
      dischargeSummaryProvidedToPatient: form.dischargeSummaryProvidedToPatient,
      dateOfDeath:
        isDeceased && form.dateOfDeath
          ? new Date(form.dateOfDeath).toISOString()
          : null,
      causeOfDeath: isDeceased ? form.causeOfDeath || null : null,
      dietAdvice: form.dietAdvice || null,
      activityRestrictions: form.activityRestrictions || null,
      woundCareInstructions: form.woundCareInstructions || null,
      homeCareInstructions: form.homeCareInstructions || null,
      warningSigns: form.warningSigns || null,
      patientEducationNotes: form.patientEducationNotes || null,
      followUpDoctorId: form.followUpDoctorId || null,
      followUpDate: form.followUpDate || null,
      followUpInvestigationsRequired:
        form.followUpInvestigationsRequired || null,
      referralInstructions: form.referralInstructions || null,
      emergencyContactInstructions: form.emergencyContactInstructions || null,
      followUpAppointmentId: form.followUpAppointmentId || null,
    };

    try {
      const result = await dischargeAdmission(payload);
      if (result?.error) {
        handleApiError(result?.error?.data?.message || result?.error);
        return;
      }

      const rowsToSave = medicationRows.filter((r) => r.medicineId);
      const failedRows = [];
      if (rowsToSave.length) {
        setSavingMedications(true);
        for (const row of rowsToSave) {
          try {
            await createDischargeMedication(
              buildCreatePayload({
                admissionId: admission.id,
                medicineId: row.medicineId,
                dose: row.dose || null,
                route: row.route || null,
                frequency: row.frequency || null,
                durationDays: row.durationDays
                  ? Number(row.durationDays)
                  : null,
                instructions: row.instructions || null,
                medicationAction: row.action || "Continue",
              })
            ).unwrap();
          } catch (medError) {
            const label = row.medicineLabel || row.medicineId;
            failedRows.push(label);
            console.error(
              `Failed to save discharge medication "${label}":`,
              medError
            );
          }
        }
        setSavingMedications(false);
      }

      if (failedRows.length) {
        showWarning(
          t("admDischarge.toast.medFailed", {
            count: failedRows.length,
            names: failedRows.join(t("admDischarge.listSeparator")),
          })
        );
      }

      onOpenChange(false);

      const summaryResult = await Swal.fire({
        icon: "success",
        title: t("admDischarge.swal.title"),
        html: admission?.admissionNumber
          ? t("admDischarge.swal.textWithNumber", {
              number: admission.admissionNumber,
              interpolation: { escapeValue: false },
            })
          : t("admDischarge.swal.textGeneric"),
        confirmButtonText: t("admDischarge.swal.ok"),
        confirmButtonColor: "#ea1e21",
        showDenyButton: true,
        denyButtonText: t("admDischarge.swal.print"),
        denyButtonColor: "#446986",
      });

      if (summaryResult.isDenied) {
        try {
          await printDischargeSummary(admission.id);
        } catch (pdfError) {
          handleApiError(
            pdfError?.message || t("admDischarge.toast.pdfFailed")
          );
        }
      }
    } catch (error) {
      handleApiError(error);
    }
  };

  // Validation messages come from dischargeSchema (English literals). Look them up in the
  // dictionary by slug; anything not found (or already translated) is shown unchanged.
  const FieldError = ({ message }) => {
    if (!message) return null;
    const slug = keySlug(message);
    const text = slug
      ? t(`admDischarge.validation.${slug}`, { defaultValue: message })
      : message;
    return <p className="text-red-600 text-xs mt-1">{text}</p>;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-4xl p-0 overflow-hidden z-100"
        showCloseButton
      >
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("admDischarge.title")}
            {admission?.admissionNumber ? (
              <>
                {" — "}
                <bdi>{admission.admissionNumber}</bdi>
              </>
            ) : null}
          </DialogTitle>
          {admission?.patientName && (
            <p className="text-sm text-white/80 mt-1">
              {admission.patientName}
              {admission.patientMRN ? (
                <>
                  {" ("}
                  <bdi>{admission.patientMRN}</bdi>
                  {")"}
                </>
              ) : null}
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
            <div className="rounded-lg border-2 border-red-200 bg-red-50 p-3 text-xs text-red-700">
              {t("admDischarge.warning")}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {t("admDischarge.fields.dischargeDateTime")}<span className="text-red-500">*</span>
                </label>
                <input
                  type="datetime-local"
                  max={getLocalDateTime()}
                  className={dischargeInputClass}
                  {...register("dischargeDate")}
                />
                <FieldError message={errors.dischargeDate?.message} />
              </div>
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {t("admDischarge.fields.disposition")}<span className="text-red-500">*</span>
                </label>
                <Controller
                  name="dischargeDisposition"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={dispositionOptions}
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      placeholder={t("admDischarge.placeholders.disposition")}
                    />
                  )}
                />
                <FieldError message={errors.dischargeDisposition?.message} />
              </div>
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {t("admDischarge.fields.physician")}<span className="text-red-500">*</span>
                </label>
                <Controller
                  name="dischargingPhysicianId"
                  control={control}
                  render={({ field }) => (
                    <Select
                      loadOptions={loadDischargingPhysicians}
                      getOptionValue={(p) => p.id}
                      getOptionLabel={providerOptionLabel}
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      placeholder={t("admDischarge.placeholders.physician")}
                      searchPlaceholder={t("admDischarge.placeholders.searchPhysicians")}
                    />
                  )}
                />
                <FieldError message={errors.dischargingPhysicianId?.message} />
              </div>
            </div>

            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admDischarge.fields.finalDiagnosis")}<span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                className={dischargeInputClass}
                {...register("finalDiagnosis")}
              />
              <FieldError message={errors.finalDiagnosis?.message} />
            </div>

            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admDischarge.fields.proceduresPerformed")}
              </label>
              <textarea
                className={dischargeTextareaClass}
                {...register("proceduresPerformed")}
              />
            </div>

            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admDischarge.fields.conditionAtDischarge")}<span className="text-red-500">*</span>
              </label>
              <Controller
                name="conditionAtDischarge"
                control={control}
                render={({ field }) => (
                  <Select
                    options={conditionOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    placeholder={t("admDischarge.placeholders.condition")}
                  />
                )}
              />
              <FieldError message={errors.conditionAtDischarge?.message} />
            </div>

            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admDischarge.fields.summaryNotes")}
              </label>
              <textarea
                placeholder={t("admDischarge.placeholders.summaryNotes")}
                className={dischargeTextareaClass}
                {...register("dischargeSummaryNotes")}
              />
            </div>

            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admDischarge.fields.complications")}
              </label>
              <textarea
                className={dischargeTextareaClass}
                {...register("complications")}
              />
            </div>

            <div className="rounded-lg border border-gray-200 p-4 flex flex-col gap-3">
              <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
                <input
                  type="checkbox"
                  className="w-5 h-5 accent-primary cursor-pointer"
                  {...register("dischargeMedicationsReconciled")}
                />
                <span className="font-medium md:text-sm lg:text-base">
                  {t("admDischarge.checks.medsReconciled")}<span className="text-red-500">*</span>
                </span>
              </label>
              <FieldError message={errors.dischargeMedicationsReconciled?.message} />
              <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
                <input
                  type="checkbox"
                  className="w-5 h-5 accent-primary cursor-pointer"
                  {...register("dischargeEducationProvided")}
                />
                <span className="font-medium md:text-sm lg:text-base">
                  {t("admDischarge.checks.educationProvided")}
                  <span className="text-red-500">*</span>
                </span>
              </label>
              <FieldError message={errors.dischargeEducationProvided?.message} />
              <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
                <input
                  type="checkbox"
                  className="w-5 h-5 accent-primary cursor-pointer"
                  {...register("dischargeSummaryProvidedToPatient")}
                />
                <span className="font-medium md:text-sm lg:text-base">
                  {t("admDischarge.checks.summaryProvided")}
                  <span className="text-red-500">*</span>
                </span>
              </label>
              <FieldError message={errors.dischargeSummaryProvidedToPatient?.message} />
            </div>

            {isDeceased && (
              <div className="rounded-lg border border-gray-300 bg-gray-50 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.dateOfDeath")}
                  </label>
                  <input
                    type="datetime-local"
                    className={dischargeInputClass}
                    {...register("dateOfDeath")}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.causeOfDeath")}
                  </label>
                  <input
                    type="text"
                    className={dischargeInputClass}
                    {...register("causeOfDeath")}
                  />
                </div>
              </div>
            )}

            <div className="rounded-lg border border-gray-200 p-4 space-y-3">
              <h4 className="font-semibold text-sm text-gray-800">
                {t("admDischarge.sections.instructions")}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.dietAdvice")}
                  </label>
                  <textarea
                    className={dischargeTextareaClass}
                    {...register("dietAdvice")}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.activityRestrictions")}
                  </label>
                  <textarea
                    className={dischargeTextareaClass}
                    {...register("activityRestrictions")}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.woundCare")}
                  </label>
                  <textarea
                    className={dischargeTextareaClass}
                    {...register("woundCareInstructions")}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.homeCare")}
                  </label>
                  <textarea
                    className={dischargeTextareaClass}
                    {...register("homeCareInstructions")}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.warningSigns")}
                  </label>
                  <textarea
                    placeholder={t("admDischarge.placeholders.warningSigns")}
                    className={dischargeTextareaClass}
                    {...register("warningSigns")}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.patientEducationNotes")}
                  </label>
                  <textarea
                    className={dischargeTextareaClass}
                    {...register("patientEducationNotes")}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="font-semibold text-sm text-gray-800">
                  {t("admDischarge.sections.followUp")}
                </h4>
                <a
                  href={followUpHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  {t("admDischarge.followUp.book")}{" "}
                  <span className="inline-block rtl:rotate-180">&rarr;</span>
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.followUpDoctor")}
                  </label>
                  <Controller
                    name="followUpDoctorId"
                    control={control}
                    render={({ field }) => (
                      <Select
                        loadOptions={loadFollowUpDoctors}
                        getOptionValue={(p) => p.id}
                        getOptionLabel={providerOptionLabel}
                        value={field.value}
                        onChange={(value) => field.onChange(value)}
                        placeholder={t("admDischarge.placeholders.followUpDoctor")}
                        searchPlaceholder={t("admDischarge.placeholders.searchPhysicians")}
                      />
                    )}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.followUpDate")}
                  </label>
                  <input
                    type="date"
                    min={watch("dischargeDate")?.split("T")[0] || undefined}
                    className={dischargeInputClass}
                    {...register("followUpDate")}
                  />
                  <FieldError message={errors.followUpDate?.message} />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.followUpInvestigations")}
                  </label>
                  <input
                    type="text"
                    className={dischargeInputClass}
                    {...register("followUpInvestigationsRequired")}
                  />
                </div>
                <div>
                  <label className="block font-medium mb-2 md:text-sm lg:text-base">
                    {optional("admDischarge.fields.followUpAppointmentRef")}
                  </label>
                  <input
                    type="text"
                    disabled
                    placeholder={t("admDischarge.placeholders.appointmentRef")}
                    className={dischargeInputClass}
                    {...register("followUpAppointmentId")}
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {optional("admDischarge.fields.referralInstructions")}
                </label>
                <textarea
                  className={dischargeTextareaClass}
                  {...register("referralInstructions")}
                />
              </div>
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {optional("admDischarge.fields.emergencyContactInstructions")}
                </label>
                <textarea
                  className={dischargeTextareaClass}
                  {...register("emergencyContactInstructions")}
                />
              </div>
            </div>

            <div className="rounded-lg border border-gray-200 p-4 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h4 className="font-semibold text-sm text-gray-800">
                  {t("admDischarge.sections.medications")}
                </h4>
                <span className="text-xs text-gray-400">
                  {t("admDischarge.meds.savedAfter")}
                </span>
              </div>

              {medicationRows.length === 0 && (
                <p className="text-xs text-gray-500">
                  {t("admDischarge.meds.none")}
                </p>
              )}

              <div className="space-y-3">
                {medicationRows.map((row) => (
                  <div
                    key={row.rowId}
                    className="rounded-lg border border-gray-200 p-3 relative"
                  >
                    <button
                      type="button"
                      title={t("admDischarge.meds.remove")}
                      onClick={() => removeMedicationRow(row.rowId)}
                      className="absolute top-2 end-2 text-gray-400 hover:text-red-600 cursor-pointer transition"
                    >
                      <FiTrash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pe-6">
                      <div className="lg:col-span-2">
                        <label className="block text-xs font-medium mb-1">
                          {t("admDischarge.meds.medicine")}<span className="text-red-500">*</span>
                        </label>
                        <Select
                          loadOptions={loadMedicines}
                          getOptionValue={(m) => m.id}
                          getOptionLabel={(m) =>
                            m?.name || m?.medicineName || m?.drugName || "-"
                          }
                          value={row.medicineId}
                          onChange={(value, raw) =>
                            updateMedicationRow(row.rowId, {
                              medicineId: value || "",
                              medicineLabel:
                                raw?.name ||
                                raw?.medicineName ||
                                raw?.drugName ||
                                "",
                            })
                          }
                          defaultOptions={
                            row.medicineId && row.medicineLabel
                              ? [
                                  {
                                    id: row.medicineId,
                                    name: row.medicineLabel,
                                  },
                                ]
                              : []
                          }
                          placeholder={t("admDischarge.placeholders.searchMedicine")}
                          searchPlaceholder={t("admDischarge.placeholders.searchMedicine")}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          {t("admDischarge.meds.dose")}
                        </label>
                        <input
                          type="text"
                          value={row.dose}
                          onChange={(e) =>
                            updateMedicationRow(row.rowId, {
                              dose: e.target.value,
                            })
                          }
                          className={dischargeInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          {t("admDischarge.meds.route")}
                        </label>
                        <input
                          type="text"
                          value={row.route}
                          onChange={(e) =>
                            updateMedicationRow(row.rowId, {
                              route: e.target.value,
                            })
                          }
                          className={dischargeInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          {t("admDischarge.meds.frequency")}
                        </label>
                        <input
                          type="text"
                          value={row.frequency}
                          onChange={(e) =>
                            updateMedicationRow(row.rowId, {
                              frequency: e.target.value,
                            })
                          }
                          className={dischargeInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          {t("admDischarge.meds.durationDays")}
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={row.durationDays}
                          onChange={(e) =>
                            updateMedicationRow(row.rowId, {
                              durationDays: e.target.value,
                            })
                          }
                          className={dischargeInputClass}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium mb-1">
                          {t("admDischarge.meds.action")}
                        </label>
                        <Select
                          options={medicationActionOptions}
                          value={row.action}
                          onChange={(value) =>
                            updateMedicationRow(row.rowId, { action: value })
                          }
                          searchable={false}
                          placeholder={t("admDischarge.placeholders.action")}
                        />
                      </div>
                      <div className="lg:col-span-3">
                        <label className="block text-xs font-medium mb-1">
                          {optional("admDischarge.meds.instructions")}
                        </label>
                        <textarea
                          type="text"
                          value={row.instructions}
                          onChange={(e) =>
                            updateMedicationRow(row.rowId, {
                              instructions: e.target.value,
                            })
                          }
                          className={dischargeInputClass}
                        />
                      </div>
                      
                    </div>
                  </div>
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                onClick={addMedicationRow}
              >
                <FiPlus className="w-4 h-4" /> {t("admDischarge.meds.add")}
              </Button>
            </div>
          </div>

          <div className="border-t p-4 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              variant="danger"
              disabled={submitting || savingMedications}
            >
              {submitting
                ? t("admDischarge.buttons.discharging")
                : savingMedications
                ? t("admDischarge.buttons.savingMedications")
                : t("admDischarge.buttons.discharge")}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
