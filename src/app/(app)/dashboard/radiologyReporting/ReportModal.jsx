"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  useLazyGetRadiologyReportByOrderItemQuery,
  useEnterRadiologyReportMutation,
  useVerifyRadiologyReportMutation,
} from "@/features/api/radiologyApi";
import { useDoctorsQuery } from "@/features/api/doctorApi";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

// One modal for both radiologist actions, matching the real report lifecycle:
// InProgress items have no report yet (Enter Report — dictation); Preliminary
// items already have one and need a second-reader sign-off (Verify Report —
// distinct from the person who dictated it, matching real RIS practice);
// FinalReport items are read-only.
const ReportModal = ({ open, onOpenChange, row, onDone }) => {
  const t = useT("radiology");
  const currentUser = getCurrentUser();
  const [fetchReport] = useLazyGetRadiologyReportByOrderItemQuery();
  const [enterReport, { isLoading: entering }] = useEnterRadiologyReportMutation();
  const [verifyReport, { isLoading: verifying }] = useVerifyRadiologyReportMutation();
  const { data: doctorsResp } = useDoctorsQuery({ pageNumber: 1, pageSize: 200 });
  const doctorOptions = doctorsResp?.data ?? [];

  const [existingReport, setExistingReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [findings, setFindings] = useState("");
  const [impression, setImpression] = useState("");
  const [isCritical, setIsCritical] = useState(false);
  const [communicatedTo, setCommunicatedTo] = useState("");

  const isNew = row?.status === "InProgress";
  const isVerify = row?.status === "PreliminaryReport";
  const isReadOnly = row?.status === "FinalReport";

  useEffect(() => {
    if (!open || !row?.id) return;
    setFindings("");
    setImpression("");
    setIsCritical(false);
    setCommunicatedTo("");
    setExistingReport(null);

    if (isVerify || isReadOnly) {
      setLoadingReport(true);
      fetchReport(row.id)
        .unwrap()
        .then((res) => {
          const report = res?.data ?? res;
          setExistingReport(report);
          setFindings(report?.findings || "");
          setImpression(report?.impression || "");
          setIsCritical(!!report?.isCritical);
        })
        .catch(() => setExistingReport(null))
        .finally(() => setLoadingReport(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, row?.id]);

  const handleEnter = async () => {
    if (!findings.trim() && !impression.trim()) {
      handleApiError(t("reportModal.validation.findingsOrImpression"));
      return;
    }
    try {
      await enterReport({
        orderItemId: row.id,
        findings,
        impression,
        isCritical,
        criticalCommunicatedTo: isCritical ? communicatedTo || null : null,
        reportedBy: currentUser?.id,
      }).unwrap();
      handleApiSuccess(t("reportModal.toast.entered"));
      onDone?.();
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error, t("reportModal.toast.enterFailed"));
    }
  };

  const handleVerify = async () => {
    if (!existingReport?.id) return;
    try {
      await verifyReport({ reportId: existingReport.id, verifiedBy: currentUser?.id }).unwrap();
      handleApiSuccess(t("reportModal.toast.verified"));
      onDone?.();
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error, t("reportModal.toast.verifyFailed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {isNew ? t("reportModal.title.enter") : isVerify ? t("reportModal.title.verify") : t("reportModal.title.view")}
          </DialogTitle>
          {row?.patientName && (
            <p className="text-sm text-white/80 mt-1">
              {row.patientName} {row.patientMRN ? <>(<bdi>{row.patientMRN}</bdi>)</> : ""} — {row.studyName}
            </p>
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          {loadingReport ? (
            <p className="text-sm text-gray-400">{t("common.loading")}</p>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1 rtl:tracking-normal">{t("reportModal.findings")}</label>
                <textarea
                  value={findings}
                  onChange={(e) => setFindings(e.target.value)}
                  readOnly={!isNew}
                  className={`${inputClass} min-h-24 ${!isNew ? "bg-gray-50" : ""}`}
                  placeholder={t("reportModal.findingsPlaceholder")}
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1 rtl:tracking-normal">{t("reportModal.impression")}</label>
                <textarea
                  value={impression}
                  onChange={(e) => setImpression(e.target.value)}
                  readOnly={!isNew}
                  className={`${inputClass} min-h-16 ${!isNew ? "bg-gray-50" : ""}`}
                  placeholder={t("reportModal.impressionPlaceholder")}
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isCritical}
                  disabled={!isNew}
                  onChange={(e) => setIsCritical(e.target.checked)}
                  id="critical-finding"
                />
                <label htmlFor="critical-finding" className="text-sm text-gray-700">
                  {t("reportModal.criticalFinding")}
                </label>
              </div>

              {isCritical && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-2">
                  <p className="text-xs font-semibold text-red-700">
                    {t("reportModal.criticalNotice")}
                  </p>
                  {isNew ? (
                    <select value={communicatedTo} onChange={(e) => setCommunicatedTo(e.target.value)} className={inputClass}>
                      <option value="">{t("reportModal.communicatedTo")}</option>
                      {doctorOptions.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.providerName}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-xs text-red-700">
                      {existingReport?.criticalCommunicatedTo ? t("reportModal.communicatedAtEntry") : t("reportModal.notCommunicated")}
                    </p>
                  )}
                </div>
              )}

              {!isNew && existingReport?.reportStatus && (
                <p className="text-xs text-gray-500">
                  {t("reportModal.status")}:{" "}
                  <span className="font-medium">
                    {t(`reportModal.reportStatus.${keySlug(existingReport.reportStatus)}`, { defaultValue: existingReport.reportStatus })}
                  </span>
                  {existingReport.reportedByName && ` · ${t("reportModal.reportedBy", { name: existingReport.reportedByName })}`}
                </p>
              )}
            </>
          )}
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {isReadOnly ? t("common.close") : t("common.cancel")}
          </Button>
          {isNew && (
            <Button type="button" variant="danger" onClick={handleEnter} disabled={entering}>
              {entering ? t("common.saving") : t("reportModal.savePreliminary")}
            </Button>
          )}
          {isVerify && (
            <Button type="button" variant="danger" onClick={handleVerify} disabled={verifying || loadingReport}>
              {verifying ? t("reportModal.verifying") : t("reportModal.verifyFinalize")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReportModal;
