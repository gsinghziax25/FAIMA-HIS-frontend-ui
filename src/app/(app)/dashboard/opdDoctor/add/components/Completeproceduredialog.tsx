import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const ANESTHESIA_OPTIONS = ["None", "Local", "Topical", "Regional", "Sedation"];
const PREGNANCY_OPTIONS = ["Not Applicable", "Not Pregnant", "Pregnant", "Unknown"];
const RECOVERY_STATUS_OPTIONS = ["Discharged", "Observation", "Transferred"];

const EMPTY_FORM = {
  timeOutCompleted: false,
  allergiesChecked: false,
  vitalsReviewed: false,
  fitnessConfirmed: false,
  anticoagulantUse: false,
  anticoagulantDetails: "",
  pregnancyStatus: "Not Applicable",
  anesthesiaType: "None",
  anesthesiaDetails: "",
  notes: "",
  specimenSent: false,
  specimenDetails: "",
  complications: "",
  postProcVitalsStable: false,
  postProcPainScore: "",
  postProcRecoveryStatus: RECOVERY_STATUS_OPTIONS[0],
  postProcPatientCondition: "",
  woundCareAdvice: "",
  activityRestrictions: "",
  medicationAdvice: "",
  followUpDate: "",
};

const inputCls =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 outline-none transition-colors hover:border-gray-400 focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/15";
const labelCls = "text-sm font-medium";
const checkboxRowCls = "flex items-center gap-2 text-sm";

export interface CompleteProcedurePayload {
  complications: string | null;
  notes: string | null;
  anesthesiaType: string;
  anesthesiaDetails: string | null;
  timeOutCompleted: boolean;
  specimenSent: boolean;
  specimenDetails: string | null;
  allergiesChecked: boolean;
  anticoagulantUse: boolean;
  anticoagulantDetails: string | null;
  pregnancyStatus: string;
  fitnessConfirmed: boolean;
  vitalsReviewed: boolean;
  woundCareAdvice: string | null;
  activityRestrictions: string | null;
  medicationAdvice: string | null;
  followUpDate: string | null;
  postProcVitalsStable: boolean;
  postProcPainScore: number | null;
  postProcRecoveryStatus: string | null;
  postProcPatientCondition: string | null;
}

interface CompleteProcedureDialogProps {
  open: boolean;
  procedureName?: string;
  needsTimeOut: boolean;
  isSubmitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: CompleteProcedurePayload) => void | Promise<void>;
}

export default function CompleteProcedureDialog({
  open,
  procedureName,
  needsTimeOut,
  isSubmitting,
  onClose,
  onSubmit,
}: CompleteProcedureDialogProps) {
  const t: any = useT("opd");
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  // Option values are sent to the API in English; only the visible label is translated.
  const optionLabel = (group: string, value: string) =>
    t(`completeProc.${group}.${keySlug(value)}`, { defaultValue: value });

  // Fresh form every time the dialog opens for a (possibly different) row.
  useEffect(() => {
    if (open) {
      setForm(EMPTY_FORM);
      setError("");
    }
  }, [open]);

  const set = (field: keyof typeof EMPTY_FORM) => (value: any) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const showRecovery = form.anesthesiaType === "Sedation";

  const handleSubmit = async () => {
    if (needsTimeOut && !form.timeOutCompleted) {
      setError(t("completeProc.timeOutRequired"));
      return;
    }
    setError("");

    const payload: CompleteProcedurePayload = {
      complications: form.complications || null,
      notes: form.notes || null,
      anesthesiaType: form.anesthesiaType,
      anesthesiaDetails: form.anesthesiaDetails || null,
      timeOutCompleted: form.timeOutCompleted,
      specimenSent: form.specimenSent,
      specimenDetails: form.specimenSent ? form.specimenDetails || null : null,
      allergiesChecked: form.allergiesChecked,
      anticoagulantUse: form.anticoagulantUse,
      anticoagulantDetails: form.anticoagulantUse ? form.anticoagulantDetails || null : null,
      pregnancyStatus: form.pregnancyStatus,
      fitnessConfirmed: form.fitnessConfirmed,
      vitalsReviewed: form.vitalsReviewed,
      woundCareAdvice: form.woundCareAdvice || null,
      activityRestrictions: form.activityRestrictions || null,
      medicationAdvice: form.medicationAdvice || null,
      followUpDate: form.followUpDate || null,
      postProcVitalsStable: form.postProcVitalsStable,
      postProcPainScore: form.postProcPainScore ? Number(form.postProcPainScore) : null,
      postProcRecoveryStatus: form.postProcRecoveryStatus || null,
      postProcPatientCondition: form.postProcPatientCondition || null,
    };

    await onSubmit(payload);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto p-6">
        <DialogHeader className={""}>
          <DialogTitle className={""}>{t("completeProc.title")}</DialogTitle>
          {procedureName && <DialogDescription className={""}>{procedureName}</DialogDescription>}
        </DialogHeader>

        <div className="flex flex-col gap-4">
          {needsTimeOut && (
            <div className="rounded-md border border-orange-200 bg-orange-50 p-3 flex flex-col gap-3">
              <label className={checkboxRowCls}>
                <input
                  type="checkbox"
                  checked={form.timeOutCompleted}
                  onChange={(e) => set("timeOutCompleted")(e.target.checked)}
                />
                {t("completeProc.timeOutConfirmed")}
              </label>

              <p className="text-xs font-semibold text-stone-500">{t("completeProc.safetyChecklist")}</p>
              <div className="grid grid-cols-2 gap-3">
                <label className={checkboxRowCls}>
                  <input
                    type="checkbox"
                    checked={form.allergiesChecked}
                    onChange={(e) => set("allergiesChecked")(e.target.checked)}
                  />
                  {t("completeProc.allergiesChecked")}
                </label>
                <label className={checkboxRowCls}>
                  <input
                    type="checkbox"
                    checked={form.vitalsReviewed}
                    onChange={(e) => set("vitalsReviewed")(e.target.checked)}
                  />
                  {t("completeProc.vitalsReviewed")}
                </label>
                <label className={checkboxRowCls}>
                  <input
                    type="checkbox"
                    checked={form.fitnessConfirmed}
                    onChange={(e) => set("fitnessConfirmed")(e.target.checked)}
                  />
                  {t("completeProc.fitnessConfirmed")}
                </label>
                <label className={checkboxRowCls}>
                  <input
                    type="checkbox"
                    checked={form.anticoagulantUse}
                    onChange={(e) => set("anticoagulantUse")(e.target.checked)}
                  />
                  {t("completeProc.anticoagulantUse")}
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder={t("completeProc.anticoagulantDetailsPlaceholder")}
                  value={form.anticoagulantDetails}
                  onChange={(e) => set("anticoagulantDetails")(e.target.value)}
                  className={inputCls}
                  disabled={!form.anticoagulantUse}
                />
                <select
                  value={form.pregnancyStatus}
                  onChange={(e) => set("pregnancyStatus")(e.target.value)}
                  className={inputCls}
                >
                  {PREGNANCY_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {optionLabel("pregnancy", o)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>{t("completeProc.anesthesiaLabel")}</label>
              <select
                value={form.anesthesiaType}
                onChange={(e) => set("anesthesiaType")(e.target.value)}
                className={inputCls}
              >
                {ANESTHESIA_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {optionLabel("anesthesia", o)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelCls}>{t("completeProc.routeDose")}</label>
              <input
                placeholder={t("completeProc.routeDose")}
                value={form.anesthesiaDetails}
                onChange={(e) => set("anesthesiaDetails")(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("completeProc.technique")}</label>
            <textarea
              placeholder={t("completeProc.techniquePlaceholder")}
              value={form.notes}
              onChange={(e) => set("notes")(e.target.value)}
              rows={3}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 items-end">
            <label className={checkboxRowCls}>
              <input
                type="checkbox"
                checked={form.specimenSent}
                onChange={(e) => set("specimenSent")(e.target.checked)}
              />
              {t("completeProc.specimenSent")}
            </label>
            <input
              placeholder={t("completeProc.specimenDetailsPlaceholder")}
              value={form.specimenDetails}
              onChange={(e) => set("specimenDetails")(e.target.value)}
              className={inputCls}
              disabled={!form.specimenSent}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelCls}>{t("completeProc.complications")}</label>
            <textarea
              placeholder={t("completeProc.complicationsPlaceholder")}
              value={form.complications}
              onChange={(e) => set("complications")(e.target.value)}
              rows={2}
              className={inputCls}
            />
          </div>

          {showRecovery && (
            <div className="rounded-md border border-blue-200 bg-blue-50 p-3 flex flex-col gap-3">
              <p className="text-xs font-semibold text-blue-700">{t("completeProc.recoveryTitle")}</p>
              <label className={checkboxRowCls}>
                <input
                  type="checkbox"
                  checked={form.postProcVitalsStable}
                  onChange={(e) => set("postProcVitalsStable")(e.target.checked)}
                />
                {t("completeProc.vitalsStable")}
              </label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  min={0}
                  max={10}
                  placeholder={t("completeProc.painScorePlaceholder")}
                  value={form.postProcPainScore}
                  onChange={(e) => set("postProcPainScore")(e.target.value)}
                  className={inputCls}
                />
                <select
                  value={form.postProcRecoveryStatus}
                  onChange={(e) => set("postProcRecoveryStatus")(e.target.value)}
                  className={inputCls}
                >
                  {RECOVERY_STATUS_OPTIONS.map((o) => (
                    <option key={o} value={o}>
                      {optionLabel("recovery", o)}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                placeholder={t("completeProc.patientConditionPlaceholder")}
                value={form.postProcPatientCondition}
                onChange={(e) => set("postProcPatientCondition")(e.target.value)}
                rows={2}
                className={inputCls}
              />
            </div>
          )}

          <p className="text-xs font-semibold text-stone-500">{t("completeProc.instructionsTitle")}</p>
          <textarea
            placeholder={t("completeProc.woundCare")}
            value={form.woundCareAdvice}
            onChange={(e) => set("woundCareAdvice")(e.target.value)}
            rows={2}
            className={inputCls}
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              placeholder={t("completeProc.activityRestrictions")}
              value={form.activityRestrictions}
              onChange={(e) => set("activityRestrictions")(e.target.value)}
              className={inputCls}
            />
            <input
              placeholder={t("completeProc.medicationAdvice")}
              value={form.medicationAdvice}
              onChange={(e) => set("medicationAdvice")(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="date"
              aria-label={t("completeProc.followUpDate")}
              value={form.followUpDate}
              onChange={(e) => set("followUpDate")(e.target.value)}
              className={inputCls}
            />
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>

        <DialogFooter className={""}>
          <Button variant="outline" onClick={onClose} disabled={isSubmitting}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? t("common.saving") : t("completeProc.markCompleted")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}