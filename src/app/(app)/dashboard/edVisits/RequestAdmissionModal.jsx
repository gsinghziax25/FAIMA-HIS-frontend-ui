"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import {
  useCreateAdmissionRequestMutation,
  useGetAdmissionRequestsByEDVisitQuery,
  useCancelAdmissionRequestMutation,
  useGetWardsQuery,
} from "@/features/api/ipdApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
import { ADMISSION_TYPE_OPTIONS, PRIORITY_OPTIONS } from "../ipdAdmission/constants";
import { localizeOptions } from "../ipdAdmission/optionLabels";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
const labelClass = "block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1";

const statusBadge = (status) => {
  if (status === "Approved") return "bg-green-50 text-green-700 border-green-200";
  if (status === "Declined") return "bg-red-50 text-red-700 border-red-200";
  if (status === "Cancelled") return "bg-slate-50 text-slate-500 border-slate-200";
  return "bg-amber-50 text-amber-700 border-amber-200"; // Pending
};

const RequestAdmissionModal = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const tIpd = useT("ipd");
  const edVisitId = visit?.id;
  const currentUser = getCurrentUser();

  // Prefer the doctor actually assigned to treat this visit; fall back to the
  // logged-in user's own provider profile only if no one has been assigned yet.
  const { data: profileResponse } = useGetProviderProfileByUserIdQuery(currentUser?.id, {
    skip: !currentUser?.id || !open || !!visit?.assignedProviderId,
  });
  const profile = profileResponse?.data ?? profileResponse;
  const requestedByDoctorId = visit?.assignedProviderId || profile?.providerMasterId || profile?.providerId || profile?.id;

  const { data: requestsResponse, refetch } = useGetAdmissionRequestsByEDVisitQuery(edVisitId, {
    skip: !edVisitId || !open,
  });
  const requests = useMemo(() => requestsResponse?.data ?? [], [requestsResponse]);
  const hasPending = requests.some((r) => r?.status === "Pending");

  const { data: wardsData } = useGetWardsQuery({ pageNumber: 1, pageSize: 200 }, { skip: !open });
  const wardOptions = useMemo(
    () => (wardsData?.data ?? []).map((w) => ({ label: `${w.wardCode} - ${w.wardName}`, value: w.id })),
    [wardsData]
  );

  const admissionTypeOptions = useMemo(() => localizeOptions(tIpd, "admissionType", ADMISSION_TYPE_OPTIONS), [tIpd]);
  const priorityOptions = useMemo(() => localizeOptions(tIpd, "priority", PRIORITY_OPTIONS), [tIpd]);

  const [createAdmissionRequest, { isLoading: saving }] = useCreateAdmissionRequestMutation();
  const [cancelAdmissionRequest] = useCancelAdmissionRequestMutation();

  const [form, setForm] = useState({
    admissionType: "",
    priority: "Emergency",
    admittingDiagnosis: "",
    clinicalReason: "",
    preferredWardId: "",
  });
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleSubmit = async () => {
    if (!requestedByDoctorId) {
      handleApiError(t("edAdmit.validation.provider"));
      return;
    }
    if (!form.admissionType) {
      handleApiError(t("edAdmit.validation.type"));
      return;
    }
    if (!form.admittingDiagnosis.trim()) {
      handleApiError(t("edAdmit.validation.diagnosis"));
      return;
    }

    try {
      await createAdmissionRequest({
        edVisitId,
        requestedByDoctorId,
        admissionType: form.admissionType,
        priority: form.priority,
        admittingDiagnosis: form.admittingDiagnosis,
        clinicalReason: form.clinicalReason || null,
        preferredWardId: form.preferredWardId || null,
      }).unwrap();
      setForm({ admissionType: "", priority: "Emergency", admittingDiagnosis: "", clinicalReason: "", preferredWardId: "" });
      handleApiSuccess(t("edAdmit.toast.requested"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edAdmit.toast.failed"));
    }
  };

  const handleCancel = async (id) => {
    try {
      await cancelAdmissionRequest({ id, reason: "Cancelled by requesting ED physician" }).unwrap();
      handleApiSuccess(t("edAdmit.toast.cancelled"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edAdmit.toast.cancelFailed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edAdmit.title")}</DialogTitle>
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
          {requests.length > 0 && (
            <div className="space-y-2">
              {requests.map((r) => (
                <div
                  key={r.id}
                  className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2 text-sm"
                >
                  <div>
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-semibold me-2 ${statusBadge(r.status)}`}>
                      {t(`edAdmit.status.${keySlug(r.status)}`, { defaultValue: r.status })}
                    </span>
                    <span className="text-gray-700">{r.admittingDiagnosis}</span>
                  </div>
                  {r.status === "Pending" && (
                    <button type="button" onClick={() => handleCancel(r.id)} className="text-red-500 text-xs hover:underline">
                      {t("common.cancel")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {hasPending ? (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
              {t("edAdmit.pending")}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>{t("edAdmit.admissionType")}</label>
                <select value={form.admissionType} onChange={(e) => setField("admissionType", e.target.value)} className={inputClass}>
                  <option value="">{t("edAdmit.selectType")}</option>
                  {admissionTypeOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelClass}>{t("edAdmit.priority")}</label>
                <select value={form.priority} onChange={(e) => setField("priority", e.target.value)} className={inputClass}>
                  {priorityOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t("edAdmit.preferredWard")}</label>
                <select value={form.preferredWardId} onChange={(e) => setField("preferredWardId", e.target.value)} className={inputClass}>
                  <option value="">{t("edAdmit.noPreference")}</option>
                  {wardOptions.map((w) => (
                    <option key={w.value} value={w.value}>
                      {w.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t("edAdmit.admittingDiagnosis")}</label>
                <input
                  value={form.admittingDiagnosis}
                  onChange={(e) => setField("admittingDiagnosis", e.target.value)}
                  placeholder={t("edAdmit.admittingDiagnosisPlaceholder")}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>{t("edAdmit.clinicalReason")}</label>
                <textarea
                  value={form.clinicalReason}
                  onChange={(e) => setField("clinicalReason", e.target.value)}
                  rows={3}
                  placeholder={t("edAdmit.clinicalReasonPlaceholder")}
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-2 border-t border-gray-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
          {!hasPending && (
            <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving}>
              {saving ? t("edAdmit.submitting") : t("edAdmit.request")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RequestAdmissionModal;
