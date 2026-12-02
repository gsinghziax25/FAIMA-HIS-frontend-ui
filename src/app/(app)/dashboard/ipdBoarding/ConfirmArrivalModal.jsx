"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import Select from "@/components/ui/Select";
import { useAssignBedRequestMutation } from "@/features/api/ipdApi";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { PATIENT_CLASS_OPTIONS, FINANCIAL_CLASS_OPTIONS } from "../ipdAdmission/constants";
import { localizeOptions } from "../ipdAdmission/optionLabels";
import { useT } from "@/lib/i18n/useT";

const emptyForm = () => ({
  attendingPhysicianId: "",
  patientClass: "Inpatient",
  financialClass: "",
  expectedLOS: "",
});

const providerOptionLabel = (p) =>
  p?.specializationName ? `${p.providerName} (${p.specializationName})` : p?.providerName;

const ConfirmArrivalModal = ({ open, onOpenChange, bedRequest, onAssigned }) => {
  const t = useT("ipd");
  const currentUser = getCurrentUser();
  const [assignBedRequest, { isLoading: submitting }] = useAssignBedRequestMutation();
  const loadPhysicians = useProviderMasterList();

  const [form, setForm] = useState(emptyForm);
  useEffect(() => {
    if (open) setForm(emptyForm());
  }, [open, bedRequest?.id]);
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const patientClassOptions = useMemo(() => localizeOptions(t, "patientClass", PATIENT_CLASS_OPTIONS), [t]);
  const financialClassOptions = useMemo(() => localizeOptions(t, "financialClass", FINANCIAL_CLASS_OPTIONS), [t]);

  const handleSubmit = async () => {
    const missing = [];
    if (!form.attendingPhysicianId) missing.push(t("boarding.arrival.attendingPhysician"));
    if (!form.financialClass) missing.push(t("boarding.arrival.financialClass"));
    if (missing.length) {
      handleApiError(t("boarding.arrival.pleaseComplete", { fields: missing.join(t("boarding.arrival.listSeparator")) }));
      return;
    }

    try {
      await assignBedRequest({
        id: bedRequest.id,
        assignedBy: currentUser?.id,
        attendingPhysicianId: form.attendingPhysicianId,
        patientClass: form.patientClass,
        financialClass: form.financialClass,
        expectedLOS: form.expectedLOS ? Number(form.expectedLOS) : null,
      }).unwrap();
      handleApiSuccess(t("boarding.toast.admitted"));
      onOpenChange(false);
      onAssigned?.();
    } catch (error) {
      handleApiError(error?.data?.message || error, t("boarding.toast.arrivalFailed"), t("boarding.toast.arrivalFailed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("boarding.arrival.title")}</DialogTitle>
          {bedRequest?.patientName && (
            <p className="text-sm text-white/80 mt-1">
              {bedRequest.patientName} {bedRequest.patientMRN ? <bdi>({bedRequest.patientMRN})</bdi> : ""}
              {bedRequest.reservedBedCode ? (
                <>
                  {" · "}
                  {t("boarding.bed")} <bdi>{bedRequest.reservedBedCode}</bdi>
                </>
              ) : (
                ""
              )}
            </p>
          )}
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
              {t("boarding.arrival.attendingPhysician")}<span className="text-red-500">*</span>
            </label>
            <Select
              loadOptions={loadPhysicians}
              getOptionValue={(p) => p.id}
              getOptionLabel={providerOptionLabel}
              value={form.attendingPhysicianId}
              onChange={(value) => setField("attendingPhysicianId", value)}
              placeholder={t("boarding.arrival.attendingPhysicianPlaceholder")}
              searchPlaceholder={t("boarding.arrival.searchPhysicians")}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">{t("boarding.arrival.patientClass")}</label>
              <Select
                options={patientClassOptions}
                value={form.patientClass}
                onChange={(value) => setField("patientClass", value)}
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
                {t("boarding.arrival.financialClass")}<span className="text-red-500">*</span>
              </label>
              <Select
                options={financialClassOptions}
                value={form.financialClass}
                onChange={(value) => setField("financialClass", value)}
                placeholder={t("common.select")}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">{t("boarding.arrival.expectedLOS")}</label>
            <input
              type="number"
              min="0"
              value={form.expectedLOS}
              onChange={(e) => setField("expectedLOS", e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-primary focus:ring-1"
            />
          </div>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" onClick={handleSubmit} disabled={submitting}>
            {submitting ? t("boarding.arrival.admitting") : t("boarding.arrival.confirmAndAdmit")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmArrivalModal;
