"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import {
  useGetRadiologyStudyMasterQuery,
  useCreateRadiologyOrderMutation,
  useGetRadiologyOrdersByEDVisitQuery,
  useLazyGetRadiologyReportByOrderItemQuery,
} from "@/features/api/radiologyApi";
import { useGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const PRIORITY_OPTIONS = ["Routine", "Urgent", "Stat"];
const LATERALITY_OPTIONS = ["NA", "Left", "Right", "Bilateral"];

// Real RIS/DICOM Modality Worklist status lifecycle — the ED doctor only
// places the order and reviews the report; scheduling, technologist
// performance, and radiologist reporting happen on their own worklists.
const STATUS_STYLES = {
  Ordered: "bg-slate-100 text-slate-600",
  Scheduled: "bg-blue-50 text-blue-700 border border-blue-200",
  Arrived: "bg-blue-50 text-blue-700 border border-blue-200",
  InProgress: "bg-amber-50 text-amber-700 border border-amber-200",
  PreliminaryReport: "bg-amber-50 text-amber-700 border border-amber-200",
  FinalReport: "bg-green-50 text-green-700 border border-green-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
};
const REPORT_AVAILABLE_STATUSES = new Set(["PreliminaryReport", "FinalReport"]);

const asList = (response) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const RadiologyPanel = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();
  const edVisitId = visit?.id;

  const { data: ordersResponse, refetch: refetchOrders } = useGetRadiologyOrdersByEDVisitQuery(
    edVisitId,
    { skip: !edVisitId || !open, refetchOnMountOrArgChange: true }
  );
  const orders = ordersResponse?.data?.items ?? ordersResponse?.items ?? [];

  const { data: studyData } = useGetRadiologyStudyMasterQuery({ pageSize: 1000 });
  const studies = studyData?.data ?? [];

  const { data: diagnosesResponse } = useGetDiagnosisMasterQuery(undefined);
  const diagnosisOptions = useMemo(() => asList(diagnosesResponse), [diagnosesResponse]);

  const [createOrder] = useCreateRadiologyOrderMutation();
  const [fetchReport] = useLazyGetRadiologyReportByOrderItemQuery();

  const tableData = orders.map((item) => ({
    id: item.orderItemId,
    studyName: item.studyName || "-",
    modality: item.modality,
    laterality: item.laterality,
    contrastRequired: item.contrastRequired,
    priority: item.priority,
    indication: item.indication,
    diagnosisLabel: item.diagnosisName || "-",
    status: item.status || "Ordered",
    orderDate: item.orderDate,
  }));

  const [selected, setSelected] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [priority, setPriority] = useState("Routine");
  const [indication, setIndication] = useState("");
  const [diagnosisId, setDiagnosisId] = useState("");
  const [saving, setSaving] = useState(false);
  const [reportView, setReportView] = useState(null);

  const suggestions = useMemo(() => {
    if (!searchValue.trim()) return [];
    const lower = searchValue.trim().toLowerCase();
    return studies
      .filter((s) => (s.code && s.code.toLowerCase().includes(lower)) || (s.name && s.name.toLowerCase().includes(lower)))
      .slice(0, 25);
  }, [studies, searchValue]);

  const addStudy = (s) => {
    if (!selected.some((x) => x.studyId === s.id)) {
      setSelected((prev) => [
        ...prev,
        { studyId: s.id, code: s.code, name: s.name, modality: s.modality, laterality: "NA", contrastRequired: !!s.requiresContrast },
      ]);
    }
    setSearchValue("");
    setShowSuggestions(false);
  };

  const removeStudy = (studyId) => setSelected((prev) => prev.filter((x) => x.studyId !== studyId));

  const updateField = (studyId, field, value) =>
    setSelected((prev) => prev.map((x) => (x.studyId === studyId ? { ...x, [field]: value } : x)));

  const handleSaveOrder = async () => {
    if (selected.length === 0) return;
    setSaving(true);
    try {
      const payload = buildCreatePayload({
        patientId: visit?.patientId,
        edVisitId,
        items: selected.map((s) => ({ studyId: s.studyId, laterality: s.laterality, contrastRequired: s.contrastRequired })),
        priority,
        orderedBy: currentUser?.id || null,
        indication: indication || null,
        diagnosisId: diagnosisId || null,
      });
      await createOrder(payload).unwrap();
      setSelected([]);
      setIndication("");
      setDiagnosisId("");
      setPriority("Routine");
      await refetchOrders();
      handleApiSuccess(t("edRad.toast.placed"));
    } catch (error) {
      handleApiError(error?.data || error, t("edRad.toast.failed"));
    } finally {
      setSaving(false);
    }
  };

  const handleViewReport = async (row) => {
    let result = null;
    try {
      result = await fetchReport(row.id).unwrap();
    } catch {
      // no report yet
    }
    setReportView({ row, report: result?.data ?? result });
  };

  const priorityLabel = (value) =>
    value ? t(`edRad.priority.${keySlug(value)}`, { defaultValue: value }) : value;
  const lateralityLabel = (value) =>
    value ? t(`edRad.laterality.${keySlug(value)}`, { defaultValue: value }) : value;

  const columns = [
    {
      header: t("edRad.columns.study"),
      accessor: "studyName",
      render: (row) => (
        <div>
          <div className="text-sm text-gray-800">{row.studyName}</div>
          <div className="text-[10px] text-gray-400">
            <bdi>{row.modality}</bdi> {row.laterality && row.laterality !== "NA" ? `· ${lateralityLabel(row.laterality)}` : ""} {row.contrastRequired ? `· ${t("edRad.contrast")}` : ""}
          </div>
        </div>
      ),
    },
    {
      header: t("edRad.columns.priority"),
      accessor: "priority",
      render: (row) => priorityLabel(row.priority),
    },
    {
      header: t("edRad.columns.status"),
      accessor: "status",
      render: (row) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[row.status] || STATUS_STYLES.Ordered}`}>
          {t(`edRad.status.${keySlug(row.status)}`, { defaultValue: row.status })}
        </span>
      ),
    },
    {
      header: t("edRad.columns.action"),
      accessor: "action",
      render: (row) =>
        REPORT_AVAILABLE_STATUSES.has(row.status) ? (
          <button type="button" onClick={() => handleViewReport(row)} className="text-xs font-medium text-[#446986] hover:underline">
            {t("edRad.viewReport")}
          </button>
        ) : (
          <span className="text-xs text-gray-400">{t("edRad.pendingInRadiology")}</span>
        ),
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edRad.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={
                <>
                  {visit.patientName} {visit.patientMRN ? <bdi>({visit.patientMRN})</bdi> : ""}
                </>
              }
              nameArabic={visit.patientNameArabic}
            />
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder={t("edRad.searchPlaceholder")}
              value={searchValue}
              onChange={(e) => {
                setSearchValue(e.target.value);
                setShowSuggestions(true);
              }}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 150)}
              onFocus={() => searchValue && setShowSuggestions(true)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:ring-primary focus:ring-1 text-sm"
            />
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full start-0 end-0 mt-1 max-h-56 overflow-y-auto bg-white border border-gray-200 rounded-lg shadow-lg z-50">
                {suggestions.map((s) => (
                  <div key={s.id} onMouseDown={() => addStudy(s)} className="flex items-center gap-3 px-3.5 py-2 cursor-pointer hover:bg-gray-50">
                    <bdi className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-1.5 py-0.5 font-mono shrink-0">{s.modality}</bdi>
                    <span className="text-sm text-gray-700 flex-1">{s.name}</span>
                    {s.requiresContrast && <span className="text-[10px] text-amber-600">{t("edRad.contrast")}</span>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {selected.length > 0 && (
            <div className="space-y-2">
              {selected.map((item) => (
                <div key={item.studyId} className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2">
                  <div className="flex items-center gap-3">
                    <bdi className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-1 font-mono shrink-0">{item.modality}</bdi>
                    <span className="text-sm text-gray-800 flex-1">{item.name}</span>
                    <button type="button" onClick={() => removeStudy(item.studyId)} className="text-gray-400 hover:text-red-500 text-xs">
                      {t("common.remove")}
                    </button>
                  </div>
                  <div className="flex items-center gap-3 flex-wrap ps-1">
                    <select
                      value={item.laterality}
                      onChange={(e) => updateField(item.studyId, "laterality", e.target.value)}
                      className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none"
                    >
                      {LATERALITY_OPTIONS.map((l) => (
                        <option key={l} value={l}>
                          {lateralityLabel(l)}
                        </option>
                      ))}
                    </select>
                    <label className="flex items-center gap-1.5 text-xs text-gray-600">
                      <input
                        type="checkbox"
                        checked={item.contrastRequired}
                        onChange={(e) => updateField(item.studyId, "contrastRequired", e.target.checked)}
                      />
                      {t("edRad.contrast")}
                    </label>
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <select value={priority} onChange={(e) => setPriority(e.target.value)} className="rounded-md border border-gray-200 px-2 py-1.5 text-xs text-gray-700 outline-none">
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {priorityLabel(p)}
                    </option>
                  ))}
                </select>
                <input
                  value={indication}
                  onChange={(e) => setIndication(e.target.value)}
                  placeholder={t("edRad.indicationPlaceholder")}
                  className="rounded-md border border-gray-200 px-2 py-1.5 text-xs text-gray-700 outline-none md:col-span-1"
                />
                <select value={diagnosisId} onChange={(e) => setDiagnosisId(e.target.value)} className="rounded-md border border-gray-200 px-2 py-1.5 text-xs text-gray-700 outline-none">
                  <option value="">{t("edRad.diagnosisNone")}</option>
                  {diagnosisOptions.map((d) => {
                    const label = `${d?.icdCode || d?.diagnosisCode || ""} ${d?.name || d?.diagnosisName || ""}`.trim();
                    return (
                      <option key={d.id} value={d.id}>
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="flex justify-end">
                <Button type="button" variant="danger" onClick={handleSaveOrder} disabled={saving}>
                  {saving ? t("common.saving") : t("edRad.orderButton")}
                </Button>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">{t("edRad.orderedSoFar")}</p>
            {tableData.length > 0 ? (
              <DataTable columns={columns} data={tableData} height="auto" cardShow="true" showSearchAndFilter={false} showGlobalSearch={false} />
            ) : (
              <p className="text-sm text-gray-400">{t("edRad.noneOrdered")}</p>
            )}
          </div>

          {reportView && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">{reportView.row.studyName}</p>
                <button type="button" onClick={() => setReportView(null)} className="text-xs text-gray-400 hover:text-gray-600">
                  {t("common.close")}
                </button>
              </div>
              {reportView.report ? (
                <>
                  <p className="text-xs text-gray-600">
                    <span className="font-medium">{t("edRad.report.findings")}:</span> {reportView.report.findings || "-"}
                  </p>
                  <p className="text-xs text-gray-600">
                    <span className="font-medium">{t("edRad.report.impression")}:</span> {reportView.report.impression || "-"}
                  </p>
                  <p className="text-xs text-gray-600">
                    {t("edRad.report.status")}: {reportView.report.reportStatus ? t(`edRad.reportStatus.${keySlug(reportView.report.reportStatus)}`, { defaultValue: t(`edRad.status.${keySlug(reportView.report.reportStatus)}`, { defaultValue: reportView.report.reportStatus }) }) : ""}
                    {reportView.report.isCritical && <span className="ms-2 text-red-600 font-semibold">{t("edRad.report.criticalFinding")}</span>}
                  </p>
                </>
              ) : (
                <p className="text-xs text-gray-400">{t("edRad.report.notEntered")}</p>
              )}
            </div>
          )}
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default RadiologyPanel;
