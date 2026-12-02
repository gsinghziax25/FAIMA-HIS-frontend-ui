"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useCreateEDTriageMutation } from "@/features/api/edApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

// ESI 1 (most urgent, red) through 5 (least urgent, blue) — the standard
// Epic/Cerner Track Board acuity color convention.
export const ESI_COLORS = {
  1: "bg-red-600 text-white border-red-700",
  2: "bg-orange-500 text-white border-orange-600",
  3: "bg-amber-400 text-gray-900 border-amber-500",
  4: "bg-green-500 text-white border-green-600",
  5: "bg-blue-500 text-white border-blue-600",
};

const TriagePanel = ({ open, onOpenChange, visit, onTriaged }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();
  const [createTriage, { isLoading: saving }] = useCreateEDTriageMutation();

  const [form, setForm] = useState({
    isDying: false,
    cannotWait: false,
    resourceCount: 0,
    heartRate: "",
    respiratoryRate: "",
    spO2: "",
    triageNotes: "",
  });
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  // Real ESI implementation-handbook pediatric danger-zone thresholds —
  // mirrors ED_TriageManager.GetAgeAdjustedThresholdsAsync exactly so this
  // preview matches what the server will actually compute.
  const dangerThresholds = useMemo(() => {
    const age = visit?.patientAge;
    if (age == null) return { hr: 100, rr: 20 };
    if (age < 1) return { hr: 180, rr: 50 };
    if (age < 3) return { hr: 140, rr: 40 };
    if (age < 5) return { hr: 120, rr: 35 };
    if (age < 12) return { hr: 120, rr: 30 };
    return { hr: 100, rr: 20 };
  }, [visit?.patientAge]);

  // Client-side preview only — the real ESI level is always computed
  // server-side by ED_TriageManager; this just gives the nurse a live
  // preview before submitting.
  const previewESI = useMemo(() => {
    if (form.isDying) return 1;
    if (form.cannotWait) return 2;
    const hr = Number(form.heartRate);
    const rr = Number(form.respiratoryRate);
    const spo2 = Number(form.spO2);
    const dangerZone =
      (form.heartRate && hr > dangerThresholds.hr) ||
      (form.respiratoryRate && rr > dangerThresholds.rr) ||
      (form.spO2 && spo2 < 92);
    const resources = Number(form.resourceCount) || 0;
    if (dangerZone && resources >= 2) return 2;
    if (resources <= 0) return 5;
    if (resources === 1) return 4;
    return 3;
  }, [form, dangerThresholds]);

  const handleSubmit = async () => {
    try {
      const result = await createTriage({
        edVisitId: visit.id,
        isDying: form.isDying,
        cannotWait: form.cannotWait,
        resourceCount: Number(form.resourceCount) || 0,
        heartRate: form.heartRate ? Number(form.heartRate) : null,
        respiratoryRate: form.respiratoryRate ? Number(form.respiratoryRate) : null,
        spO2: form.spO2 ? Number(form.spO2) : null,
        triageNotes: form.triageNotes || null,
        triagedBy: currentUser?.id,
      }).unwrap();
      const esiLevel = result?.data?.esiLevel ?? result?.esiLevel;
      handleApiSuccess(t("edTriage.success", { level: esiLevel }));
      onTriaged?.();
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error, t("edTriage.failed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edTriage.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={`${visit.patientName} ${visit.patientMRN ? `(${visit.patientMRN})` : ""}`}
              nameArabic={visit.patientNameArabic}
            />
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
              {t("edTriage.decisionPoints")}
            </p>
            <label className="flex items-center gap-2 text-sm text-gray-800 mb-2">
              <input
                type="checkbox"
                checked={form.isDying}
                onChange={(e) => setField("isDying", e.target.checked)}
              />
              {t("edTriage.dyingQuestion")}
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-800">
              <input
                type="checkbox"
                checked={form.cannotWait}
                onChange={(e) => setField("cannotWait", e.target.checked)}
                disabled={form.isDying}
              />
              {t("edTriage.highRiskQuestion")}
            </label>
          </div>

          {!form.isDying && !form.cannotWait && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
                {t("edTriage.resourcesLabel")}
              </label>
              <select
                value={form.resourceCount}
                onChange={(e) => setField("resourceCount", e.target.value)}
                className={inputClass}
              >
                <option value={0}>{t("edTriage.resources.zero")}</option>
                <option value={1}>{t("edTriage.resources.one")}</option>
                <option value={2}>{t("edTriage.resources.twoPlus")}</option>
              </select>
            </div>
          )}

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
              {t("edTriage.dangerVitals", {
                basis:
                  visit?.patientAge != null
                    ? t("edTriage.thresholdAge", { age: visit.patientAge })
                    : t("edTriage.thresholdAdult"),
              })}
            </p>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">{t("edTriage.heartRate")}</label>
                <input
                  type="number"
                  value={form.heartRate}
                  onChange={(e) => setField("heartRate", e.target.value)}
                  placeholder={t("edTriage.dangerAbove", { value: dangerThresholds.hr })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">{t("edTriage.respRate")}</label>
                <input
                  type="number"
                  value={form.respiratoryRate}
                  onChange={(e) => setField("respiratoryRate", e.target.value)}
                  placeholder={t("edTriage.dangerAbove", { value: dangerThresholds.rr })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">{t("edTriage.spo2")}</label>
                <input
                  type="number"
                  value={form.spO2}
                  onChange={(e) => setField("spO2", e.target.value)}
                  placeholder={t("edTriage.dangerBelow", { value: 92 })}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
              {t("edTriage.notes")}
            </label>
            <textarea
              value={form.triageNotes}
              onChange={(e) => setField("triageNotes", e.target.value)}
              className={`${inputClass} min-h-16`}
            />
          </div>

          <div className="flex items-center justify-center gap-3 py-2">
            <span className="text-xs font-semibold text-gray-500">{t("edTriage.preview")}</span>
            <span
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full border-2 font-bold text-lg ${ESI_COLORS[previewESI]}`}
            >
              {previewESI}
            </span>
          </div>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving}>
            {saving ? t("common.saving") : t("edTriage.complete")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TriagePanel;
