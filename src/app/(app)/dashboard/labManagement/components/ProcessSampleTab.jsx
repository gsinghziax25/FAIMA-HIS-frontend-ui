"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useGetQueuedSamplesQuery, useProcessSampleMutation, useRejectSampleMutation } from "@/features/api/labWorkflowApi";
import { useGetLabAnalyzerMasterQuery } from "@/features/api/labMasterApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { groupPanelRows } from "@/lib/lab/groupPanelRows";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

// `value` is sent to the API; labels are translated at render via keySlug(value).
const REJECTION_REASON_CODES = [
  { value: "Clot", label: "Clot" },
  { value: "InsufficientVolume", label: "Insufficient Volume" },
  { value: "Hemolyzed", label: "Hemolyzed" },
  { value: "Lipemic", label: "Lipemic" },
  { value: "Other", label: "Other" },
];
const HEMOLYSIS_GRADES = ["None", "Slight", "Moderate", "Gross"];

const ProcessSampleTab = () => {
  const t = useT("lab");
  const [selectedSample, setSelectedSample] = useState(null);
  const [mode, setMode] = useState("process"); // "process" | "reject"
  const [analyzerId, setAnalyzerId] = useState("");
  const [remarks, setRemarks] = useState("");
  const [rejectionReasonCode, setRejectionReasonCode] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [hemolysisGrade, setHemolysisGrade] = useState("");
  const [volumeAdequate, setVolumeAdequate] = useState(true);
  const [transportConditionOk, setTransportConditionOk] = useState(true);
  const [transportTemperature, setTransportTemperature] = useState("");

  const { data, isLoading } = useGetQueuedSamplesQuery();
  const { data: analyzerData } = useGetLabAnalyzerMasterQuery({ pageSize: 100 });
  const [processSample, { isLoading: isProcessing }] = useProcessSampleMutation();
  const [rejectSample, { isLoading: isRejecting }] = useRejectSampleMutation();

  // The components of a panel share one specimen (one sample code): show them as a single row.
  // Processing / rejecting the row applies to the whole panel (the API propagates it).
  const samples = useMemo(
    () =>
      groupPanelRows(data?.data ?? [], {
        keyOf: (r) => `${r.sampleCode}|${r.panelTestId}`,
        label: (r) => t("labSample.panelRow", { name: r.panelName || r.testName, n: r.componentNames.length }),
      }),
    [data, t]
  );
  const analyzers = analyzerData?.data ?? [];

  const columns = [
    {
      header: t("labProcess.columns.sampleCode"),
      accessor: "sampleCode",
      sortable: true,
      columnSearchable: true,
      render: (row) => <bdi>{row?.sampleCode}</bdi>,
    },
    {
      header: t("labProcess.columns.test"),
      accessor: "testName",
      sortable: true,
      columnSearchable: true,
      render: (row) =>
        row?.isPanel ? <span title={row.componentNames.join(", ")}>{row.testName}</span> : row?.testName,
    },
    {
      header: t("labProcess.columns.status"),
      accessor: "status",
      render: (row) =>
        row?.status
          ? t(`labProcess.status.${keySlug(row.status)}`, { defaultValue: row.status })
          : row?.status,
    },
    {
      header: t("labProcess.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => { setSelectedSample(row); setMode("process"); }}>
            {t("labProcess.process")}
          </Button>
          <Button size="sm" variant="dangerOutline" onClick={() => { setSelectedSample(row); setMode("reject"); }}>
            {t("labProcess.reject")}
          </Button>
        </div>
      ),
    },
  ];

  const handleProcess = async () => {
    if (!selectedSample) return;
    const user = getCurrentUser();
    try {
      await processSample({
        orderItemId: selectedSample.orderItemId,
        analyzerId: analyzerId || null,
        newStatus: "Processing",
        processedBy: user?.id || null,
        remarks: remarks || null,
      }).unwrap();
      handleApiSuccess(t("labProcess.sentForProcessing"));
      setSelectedSample(null);
      setAnalyzerId("");
      setRemarks("");
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleReject = async () => {
    if (!selectedSample || !rejectionReasonCode) return;
    const user = getCurrentUser();
    try {
      await rejectSample({
        sampleId: selectedSample.sampleId,
        rejectedBy: user?.id || null,
        rejectionReasonCode,
        rejectionReason: rejectionReason.trim() || null,
        hemolysisGrade: hemolysisGrade || null,
        volumeAdequate,
        transportConditionOk,
        transportTemperature: transportTemperature === "" ? null : Number(transportTemperature),
      }).unwrap();
      handleApiSuccess(t("labProcess.sampleRejected"));
      setSelectedSample(null);
      setRejectionReasonCode("");
      setRejectionReason("");
      setHemolysisGrade("");
      setVolumeAdequate(true);
      setTransportConditionOk(true);
      setTransportTemperature("");
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={samples}
            cardShow={true}
            pageName={t("labProcess.tableName")}
          />
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          {mode === "reject" ? t("labProcess.rejectTitle") : t("labProcess.processTitle")}
        </h3>
        {!selectedSample && (
          <p className="text-xs text-gray-400">{t("labProcess.selectHint")}</p>
        )}
        {selectedSample && mode === "reject" && (
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-gray-800">{selectedSample.testName}</p>
              <p className="text-xs text-gray-500">{t("labProcess.sample")}: <bdi>{selectedSample.sampleCode}</bdi></p>
              {selectedSample.isPanel && (
                <p className="mt-1 text-[11px] text-gray-500">
                  {t("labProcess.panelHint", { n: selectedSample.componentNames.length })}
                </p>
              )}
            </div>
            <div>
              <span className={labelClass}>{t("labProcess.rejectionReason")}</span>
              <select
                className={inputClass}
                value={rejectionReasonCode}
                onChange={(e) => setRejectionReasonCode(e.target.value)}
              >
                <option value="">{t("labProcess.selectReason")}</option>
                {REJECTION_REASON_CODES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {t(`labProcess.rejectReasons.${keySlug(r.value)}`, { defaultValue: r.label })}
                  </option>
                ))}
              </select>
            </div>
            {rejectionReasonCode === "Hemolyzed" && (
              <div>
                <span className={labelClass}>{t("labProcess.hemolysisGrade")}</span>
                <select className={inputClass} value={hemolysisGrade} onChange={(e) => setHemolysisGrade(e.target.value)}>
                  <option value="">{t("labProcess.selectGrade")}</option>
                  {HEMOLYSIS_GRADES.map((g) => (
                    <option key={g} value={g}>
                      {t(`labProcess.hemolysisGrades.${keySlug(g)}`, { defaultValue: g })}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <label className="flex items-center gap-1.5 text-xs text-gray-700">
                <input type="checkbox" checked={volumeAdequate} onChange={(e) => setVolumeAdequate(e.target.checked)} />
                {t("labProcess.volumeAdequate")}
              </label>
              <label className="flex items-center gap-1.5 text-xs text-gray-700">
                <input type="checkbox" checked={transportConditionOk} onChange={(e) => setTransportConditionOk(e.target.checked)} />
                {t("labProcess.transportConditionOk")}
              </label>
            </div>
            <div>
              <span className={labelClass}>{t("labProcess.transportTemperature")}</span>
              <input
                type="number"
                step="0.1"
                className={inputClass}
                value={transportTemperature}
                onChange={(e) => setTransportTemperature(e.target.value)}
              />
            </div>
            <div>
              <span className={labelClass}>{t("labProcess.additionalNotes")}</span>
              <textarea
                className={`${inputClass} min-h-[60px] resize-none`}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder={t("labProcess.additionalNotesPlaceholder")}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedSample(null)}>{t("common.cancel")}</Button>
              <Button
                variant="danger"
                size="sm"
                loading={isRejecting}
                disabled={isRejecting || !rejectionReasonCode}
                onClick={handleReject}
              >
                {t("labProcess.confirmRejection")}
              </Button>
            </div>
          </div>
        )}
        {selectedSample && mode === "process" && (
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-gray-800">{selectedSample.testName}</p>
              <p className="text-xs text-gray-500">{t("labProcess.sample")}: <bdi>{selectedSample.sampleCode}</bdi></p>
              {selectedSample.isPanel && (
                <p className="mt-1 text-[11px] text-gray-500">
                  {t("labProcess.panelHint", { n: selectedSample.componentNames.length })}
                </p>
              )}
            </div>
            <div>
              <span className={labelClass}>{t("labProcess.analyzer")}</span>
              <select className={inputClass} value={analyzerId} onChange={(e) => setAnalyzerId(e.target.value)}>
                <option value="">{t("labProcess.selectAnalyzer")}</option>
                {analyzers.map((a) => (
                  <option key={a.id} value={a.id}>{a.name}</option>
                ))}
              </select>
            </div>
            <div>
              <span className={labelClass}>{t("labProcess.remarks")}</span>
              <textarea
                className={`${inputClass} min-h-[70px] resize-none`}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedSample(null)}>{t("common.cancel")}</Button>
              <Button
                variant="primary"
                size="sm"
                loading={isProcessing}
                disabled={isProcessing}
                onClick={handleProcess}
              >
                {t("labProcess.startProcessing")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProcessSampleTab;
