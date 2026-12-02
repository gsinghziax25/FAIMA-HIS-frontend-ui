"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useCreateEDDispositionMutation } from "@/features/api/edApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
const labelClass = "block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1";

// Real ED disposition taxonomy (Epic/Cerner-equivalent). "Admitted" is
// deliberately not offered here — it's auto-recorded when an ED-sourced
// IPD_AdmissionRequest is approved, so this event never needs manual entry.
// Values are stored/compared in English; labels are translated at render.
const DISPOSITION_TYPES = ["DischargedHome", "TransferredToFacility", "LeftAMA", "Expired"];
const DISCHARGE_CONDITIONS = ["Stable", "Improved", "Unchanged"];
const TRANSPORT_MODES = ["Ambulance (BLS)", "Ambulance (ALS)", "Air Ambulance", "Private Vehicle"];

const DispositionModal = ({ open, onOpenChange, visit, onRecorded }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();
  const { data: profileResponse } = useGetProviderProfileByUserIdQuery(currentUser?.id, {
    skip: !currentUser?.id || !open || !!visit?.assignedProviderId,
  });
  const profile = profileResponse?.data ?? profileResponse;
  const disposedBy = visit?.assignedProviderId || profile?.providerMasterId || profile?.providerId || profile?.id;

  const [createDisposition, { isLoading: saving }] = useCreateEDDispositionMutation();

  const [form, setForm] = useState({
    dispositionType: "",
    dischargeCondition: "",
    dischargeInstructions: "",
    followUpInstructions: "",
    amaReason: "",
    risksExplained: false,
    receivingFacilityName: "",
    transferReason: "",
    transportMode: "",
    notes: "",
  });
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    if (!disposedBy) {
      handleApiError(t("edDisposition.validation.provider"));
      return;
    }
    if (!form.dispositionType) {
      handleApiError(t("edDisposition.validation.type"));
      return;
    }
    if (form.dispositionType === "DischargedHome" && !form.dischargeCondition) {
      handleApiError(t("edDisposition.validation.condition"));
      return;
    }
    if (form.dispositionType === "TransferredToFacility" && (!form.receivingFacilityName.trim() || !form.transferReason.trim())) {
      handleApiError(t("edDisposition.validation.transfer"));
      return;
    }
    if (form.dispositionType === "LeftAMA" && !form.amaReason.trim()) {
      handleApiError(t("edDisposition.validation.ama"));
      return;
    }

    try {
      await createDisposition({
        edVisitId: visit.id,
        dispositionType: form.dispositionType,
        disposedBy,
        dischargeCondition: form.dischargeCondition || null,
        dischargeInstructions: form.dischargeInstructions || null,
        followUpInstructions: form.followUpInstructions || null,
        amaReason: form.amaReason || null,
        risksExplained: form.risksExplained,
        receivingFacilityName: form.receivingFacilityName || null,
        transferReason: form.transferReason || null,
        transportMode: form.transportMode || null,
        notes: form.notes || null,
      }).unwrap();
      handleApiSuccess(t("edDisposition.toast.recorded"));
      onRecorded?.();
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error, t("edDisposition.toast.failed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edDisposition.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={`${visit.patientName} ${visit.patientMRN ? `(${visit.patientMRN})` : ""} · ${visit.visitNumber}`}
              nameArabic={visit.patientNameArabic}
            />
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          <div>
            <label className={labelClass}>{t("edDisposition.type")}</label>
            <select value={form.dispositionType} onChange={(e) => setField("dispositionType", e.target.value)} className={inputClass}>
              <option value="">{t("edDisposition.selectType")}</option>
              {DISPOSITION_TYPES.map((v) => (
                <option key={v} value={v}>
                  {t(`edDisposition.types.${keySlug(v)}`, { defaultValue: v })}
                </option>
              ))}
            </select>
          </div>

          {form.dispositionType === "DischargedHome" && (
            <>
              <div>
                <label className={labelClass}>{t("edDisposition.condition")}</label>
                <select value={form.dischargeCondition} onChange={(e) => setField("dischargeCondition", e.target.value)} className={inputClass}>
                  <option value="">{t("edDisposition.selectGeneric")}</option>
                  {DISCHARGE_CONDITIONS.map((v) => (
                    <option key={v} value={v}>
                      {t(`edDisposition.conditions.${keySlug(v)}`, { defaultValue: v })}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t("edDisposition.dischargeInstructions")}</label>
                <textarea
                  value={form.dischargeInstructions}
                  onChange={(e) => setField("dischargeInstructions", e.target.value)}
                  rows={3}
                  placeholder={t("edDisposition.dischargeInstructionsPlaceholder")}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("edDisposition.followUpInstructions")}</label>
                <textarea
                  value={form.followUpInstructions}
                  onChange={(e) => setField("followUpInstructions", e.target.value)}
                  rows={2}
                  placeholder={t("edDisposition.followUpPlaceholder")}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {form.dispositionType === "TransferredToFacility" && (
            <>
              <div>
                <label className={labelClass}>{t("edDisposition.receivingFacility")}</label>
                <input
                  value={form.receivingFacilityName}
                  onChange={(e) => setField("receivingFacilityName", e.target.value)}
                  placeholder={t("edDisposition.receivingFacilityPlaceholder")}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("edDisposition.transferReason")}</label>
                <textarea
                  value={form.transferReason}
                  onChange={(e) => setField("transferReason", e.target.value)}
                  rows={2}
                  placeholder={t("edDisposition.transferReasonPlaceholder")}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>{t("edDisposition.transportMode")}</label>
                <select value={form.transportMode} onChange={(e) => setField("transportMode", e.target.value)} className={inputClass}>
                  <option value="">{t("edDisposition.selectGeneric")}</option>
                  {TRANSPORT_MODES.map((v) => (
                    <option key={v} value={v}>
                      {t(`edDisposition.transport.${keySlug(v)}`, { defaultValue: v })}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {form.dispositionType === "LeftAMA" && (
            <>
              <div>
                <label className={labelClass}>{t("edDisposition.amaReason")}</label>
                <textarea
                  value={form.amaReason}
                  onChange={(e) => setField("amaReason", e.target.value)}
                  rows={3}
                  placeholder={t("edDisposition.amaReasonPlaceholder")}
                  className={inputClass}
                />
              </div>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.risksExplained}
                  onChange={(e) => setField("risksExplained", e.target.checked)}
                  className="w-4 h-4"
                />
                {t("edDisposition.risksExplained")}
              </label>
            </>
          )}

          {form.dispositionType && (
            <div>
              <label className={labelClass}>{t("edDisposition.notes")}</label>
              <textarea
                value={form.notes}
                onChange={(e) => setField("notes", e.target.value)}
                rows={2}
                className={inputClass}
              />
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving}>
            {saving ? t("edDisposition.recording") : t("edDisposition.record")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DispositionModal;
