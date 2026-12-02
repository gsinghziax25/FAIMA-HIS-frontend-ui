"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";
import {
  useGetMRDPotentialDuplicatesQuery,
  useGetMRDPatientMergeRequestsQuery,
  useCreateMRDPatientMergeRequestMutation,
  useApproveMRDPatientMergeRequestMutation,
  useRejectMRDPatientMergeRequestMutation,
  useCompleteMRDPatientMergeRequestMutation,
} from "@/features/api/mrdApi";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
const textareaClass = `${inputClass} min-h-20`;

const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Approved: "bg-blue-50 text-blue-700 border-blue-200",
  Rejected: "bg-red-50 text-red-700 border-red-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
};
const StatusBadge = ({ status }) => {
  const t = useT("mrd");
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status] || "bg-gray-100 text-gray-600 border-gray-300"}`}>
      {status ? t(`patientMerge.status.${keySlug(status)}`, { defaultValue: status }) : "-"}
    </span>
  );
};

// MPI match reasons are fixed server-side strings ("Name", "Phone", "Name + Phone").
const matchReasonLabel = (t, reason) =>
  reason
    ? String(reason)
        .split(" + ")
        .map((part) => t(`patientMerge.matchReasons.${keySlug(part)}`, { defaultValue: part }))
        .join(" + ")
    : "";

const RequestMergeDialog = ({ open, onOpenChange, pair, onCreated }) => {
  const t = useT("mrd");
  const { date } = useLocaleFormat();
  const [survivingId, setSurvivingId] = useState("");
  const [reason, setReason] = useState("");
  const [createRequest, { isLoading: saving }] = useCreateMRDPatientMergeRequestMutation();

  React.useEffect(() => {
    if (pair) setSurvivingId(pair.patient1Id);
  }, [pair]);

  const handleSubmit = async () => {
    if (!survivingId) return handleApiError(t("patientMerge.validation.surviving"));
    const mergedId = survivingId === pair.patient1Id ? pair.patient2Id : pair.patient1Id;
    try {
      await createRequest(
        buildCreatePayload({
          survivingPatientId: survivingId,
          mergedPatientId: mergedId,
          mergeReason: reason || pair.matchReason,
        })
      ).unwrap();
      handleApiSuccess(t("patientMerge.toast.submitted"));
      onCreated();
      onOpenChange(false);
      setReason("");
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (!pair) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{t("patientMerge.requestDialog.title")}</DialogTitle>
        <p className="text-sm text-gray-500 mt-1">{t("patientMerge.requestDialog.matchInfo", { reason: matchReasonLabel(t, pair.matchReason), dob: pair.dob ? date(pair.dob) : "-" })}</p>
        <div className="mt-4 space-y-2">
          <label className="flex items-center gap-2 text-sm border rounded-lg p-2 cursor-pointer">
            <input type="radio" checked={survivingId === pair.patient1Id} onChange={() => setSurvivingId(pair.patient1Id)} />
            <span>
              <Trans
                t={t}
                i18nKey="patientMerge.requestDialog.keep"
                values={{ name: pair.patient1Name, mrn: pair.patient1MRN }}
                components={{ strong: <strong />, bdi: <bdi /> }}
              />
            </span>
          </label>
          <label className="flex items-center gap-2 text-sm border rounded-lg p-2 cursor-pointer">
            <input type="radio" checked={survivingId === pair.patient2Id} onChange={() => setSurvivingId(pair.patient2Id)} />
            <span>
              <Trans
                t={t}
                i18nKey="patientMerge.requestDialog.keep"
                values={{ name: pair.patient2Name, mrn: pair.patient2MRN }}
                components={{ strong: <strong />, bdi: <bdi /> }}
              />
            </span>
          </label>
        </div>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("patientMerge.requestDialog.notesPlaceholder")} className={`${inputClass} mt-3 min-h-20`} />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={saving}>{t("common.cancel")}</Button>
          <Button variant="danger" onClick={handleSubmit} disabled={saving}>{t("patientMerge.requestDialog.submit")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const RejectDialog = ({ open, onOpenChange, request, onConfirm, submitting }) => {
  const t = useT("mrd");
  const [reason, setReason] = useState("");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{t("patientMerge.rejectDialog.title")}</DialogTitle>
        <p className="text-sm text-gray-500 mt-1"><bdi>{request?.survivingPatientName}</bdi> <span className="inline-block rtl:rotate-180">←</span> <bdi>{request?.mergedPatientName}</bdi></p>
        <textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder={t("patientMerge.rejectDialog.reasonPlaceholder")} className={`${inputClass} mt-4 min-h-24`} />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>{t("common.back")}</Button>
          <Button variant="danger" disabled={submitting || !reason.trim()} onClick={() => onConfirm(reason)}>{t("patientMerge.rejectDialog.confirm")}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const MrdPatientMergePage = () => {
  const router = useRouter();
  const t = useT("mrd");
  const { date } = useLocaleFormat();
  const currentUser = getCurrentUser();
  const [mergePair, setMergePair] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);

  const { data: dupResp, isLoading: dupLoading, refetch: refetchDup } = useGetMRDPotentialDuplicatesQuery(
    { tenantId: currentUser?.tenantId, entityId: currentUser?.selectedEntityId },
    { skip: !currentUser?.tenantId }
  );
  const duplicates = dupResp?.data ?? [];

  const { data: reqResp, isLoading: reqLoading } = useGetMRDPatientMergeRequestsQuery(undefined);
  const requests = reqResp?.data ?? [];

  const [approveRequest] = useApproveMRDPatientMergeRequestMutation();
  const [rejectRequest, { isLoading: rejecting }] = useRejectMRDPatientMergeRequestMutation();
  const [completeRequest] = useCompleteMRDPatientMergeRequestMutation();

  const handleApprove = async (row) => {
    try {
      await approveRequest({ id: row.id, userId: currentUser?.id }).unwrap();
      handleApiSuccess(t("patientMerge.toast.approved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleConfirmReject = async (reason) => {
    try {
      await rejectRequest({ id: rejectTarget.id, userId: currentUser?.id, reason }).unwrap();
      handleApiSuccess(t("patientMerge.toast.rejected"));
      setRejectTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleComplete = async (row) => {
    try {
      await completeRequest(row.id).unwrap();
      handleApiSuccess(t("patientMerge.toast.completed"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap mb-2">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("patientMerge.title")}</h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("patientMerge.subtitle")}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push("/dashboard")}>
          <GiExitDoor className="w-5 h-5" /> {t("patientMerge.exit")}
        </Button>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 p-4 md:p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">{t("patientMerge.duplicates.title")}</h2>
        {dupLoading ? (
          <p className="text-sm text-gray-400">{t("patientMerge.duplicates.scanning")}</p>
        ) : duplicates.length === 0 ? (
          <p className="text-sm text-gray-400">{t("patientMerge.duplicates.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs text-gray-500 uppercase tracking-wide border-b border-gray-200">
                  <th className="py-2 pe-3">{t("patientMerge.duplicates.patient1")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.duplicates.patient2")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.duplicates.dob")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.duplicates.matchReason")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.action")}</th>
                </tr>
              </thead>
              <tbody>
                {duplicates.map((d, idx) => (
                  <tr key={idx} className="border-b border-gray-100">
                    <td className="py-2 pe-3">{d.patient1Name} <span className="text-xs text-gray-400">(<bdi>{d.patient1MRN}</bdi>)</span></td>
                    <td className="py-2 pe-3">{d.patient2Name} <span className="text-xs text-gray-400">(<bdi>{d.patient2MRN}</bdi>)</span></td>
                    <td className="py-2 pe-3">{d.dob ? date(d.dob) : "-"}</td>
                    <td className="py-2 pe-3">{matchReasonLabel(t, d.matchReason)}</td>
                    <td className="py-2 pe-3">
                      <Button size="sm" variant="danger" onClick={() => setMergePair(d)}>{t("patientMerge.duplicates.requestMerge")}</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 p-4 md:p-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-3">{t("patientMerge.requests.title")}</h2>
        {reqLoading ? (
          <p className="text-sm text-gray-400">{t("common.loading")}</p>
        ) : requests.length === 0 ? (
          <p className="text-sm text-gray-400">{t("patientMerge.requests.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-start text-xs text-gray-500 uppercase tracking-wide border-b border-gray-200">
                  <th className="py-2 pe-3">{t("patientMerge.requests.surviving")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.requests.merged")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.requests.reason")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.requests.requestedBy")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.requests.status")}</th>
                  <th className="py-2 pe-3">{t("patientMerge.action")}</th>
                </tr>
              </thead>
              <tbody>
                {requests.map((row) => (
                  <tr key={row.id} className="border-b border-gray-100">
                    <td className="py-2 pe-3">
                      {row.survivingPatientName} <span className="text-xs text-gray-400">(<bdi>{row.survivingPatientMRN}</bdi>)</span>
                      {row.survivingPatientNameArabic && (
                        <div dir="rtl" className="text-xs text-gray-500 text-start">{row.survivingPatientNameArabic}</div>
                      )}
                    </td>
                    <td className="py-2 pe-3">
                      {row.mergedPatientName} <span className="text-xs text-gray-400">(<bdi>{row.mergedPatientMRN}</bdi>)</span>
                      {row.mergedPatientNameArabic && (
                        <div dir="rtl" className="text-xs text-gray-500 text-start">{row.mergedPatientNameArabic}</div>
                      )}
                    </td>
                    <td className="py-2 pe-3 max-w-48">{row.mergeReason || "-"}</td>
                    <td className="py-2 pe-3">{row.requestedByName || "-"}</td>
                    <td className="py-2 pe-3"><StatusBadge status={row.status} /></td>
                    <td className="py-2 pe-3">
                      {row.status === "Pending" && (
                        <div className="flex gap-2">
                          <Button size="sm" variant="primary" onClick={() => handleApprove(row)}>{t("patientMerge.requests.approve")}</Button>
                          <Button size="sm" variant="dangerOutline" onClick={() => setRejectTarget(row)}>{t("patientMerge.requests.reject")}</Button>
                        </div>
                      )}
                      {row.status === "Approved" && (
                        <Button size="sm" variant="primary" onClick={() => handleComplete(row)}>{t("patientMerge.requests.markDone")}</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <RequestMergeDialog open={!!mergePair} onOpenChange={(open) => !open && setMergePair(null)} pair={mergePair} onCreated={refetchDup} />
      <RejectDialog open={!!rejectTarget} onOpenChange={(open) => !open && setRejectTarget(null)} request={rejectTarget} onConfirm={handleConfirmReject} submitting={rejecting} />
    </div>
  );
};

export default MrdPatientMergePage;
