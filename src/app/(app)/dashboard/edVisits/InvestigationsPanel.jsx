"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { useGetLabTestMasterQuery } from "@/features/api/labMasterApi";
import {
  useCreateOrderMutation,
  useGetOrdersByEDVisitQuery,
  useLazyGetResultByOrderItemQuery,
} from "@/features/api/labWorkflowApi";
import { useGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const PRIORITY_OPTIONS = ["Routine", "Urgent", "Stat"];

// Same Lab_OrderItem.ItemStatus vocabulary as the OPD Doctor Station's
// Investigations tab — this panel only places/reviews orders, sample
// collection through result verification stays on the lab's own screens.
const STATUS_STYLES = {
  Ordered: "bg-slate-100 text-slate-600",
  SampleCollected: "bg-blue-50 text-blue-700 border border-blue-200",
  Received: "bg-blue-50 text-blue-700 border border-blue-200",
  Processing: "bg-amber-50 text-amber-700 border border-amber-200",
  ResultEntered: "bg-amber-50 text-amber-700 border border-amber-200",
  Verified: "bg-green-50 text-green-700 border border-green-200",
  Completed: "bg-green-50 text-green-700 border border-green-200",
  Rejected: "bg-red-50 text-red-700 border border-red-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
};
const RESULT_AVAILABLE_STATUSES = new Set(["ResultEntered", "Verified", "Completed"]);

const asList = (response) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const InvestigationsPanel = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();
  const edVisitId = visit?.id;

  const { data: ordersResponse, refetch: refetchOrders } = useGetOrdersByEDVisitQuery(
    edVisitId,
    { skip: !edVisitId || !open, refetchOnMountOrArgChange: true }
  );
  const orders = ordersResponse?.data?.items ?? ordersResponse?.items ?? [];

  const { data: testData } = useGetLabTestMasterQuery({ pageSize: 1000 });
  const tests = testData?.data ?? [];

  const { data: diagnosesResponse } = useGetDiagnosisMasterQuery(undefined);
  const diagnosisOptions = useMemo(() => asList(diagnosesResponse), [diagnosesResponse]);

  const [createOrder] = useCreateOrderMutation();
  const [fetchResult] = useLazyGetResultByOrderItemQuery();

  const tableData = orders.map((item) => ({
    id: item.orderItemId,
    testName: item.testName || "-",
    priority: item.priority,
    indication: item.indication,
    diagnosisLabel: item.diagnosisName || "-",
    status: item.status || "Ordered",
    orderDate: item.orderDate,
  }));

  const [selectedTests, setSelectedTests] = useState([]);
  const [searchValue, setSearchValue] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resultView, setResultView] = useState(null);

  const suggestions = useMemo(() => {
    if (!searchValue.trim()) return [];
    const lower = searchValue.trim().toLowerCase();
    return tests
      .filter(
        (t) =>
          (t.code && t.code.toLowerCase().includes(lower)) ||
          (t.name && t.name.toLowerCase().includes(lower))
      )
      .slice(0, 25);
  }, [tests, searchValue]);

  const addTest = (item) => {
    if (!selectedTests.some((x) => x.id === item.id)) {
      setSelectedTests((prev) => [
        ...prev,
        { id: item.id, code: item.code || "", name: item.name || "", priority: "Routine", indication: "", diagnosisId: "" },
      ]);
    }
    setSearchValue("");
    setShowSuggestions(false);
  };

  const removeTest = (id) => setSelectedTests((prev) => prev.filter((x) => x.id !== id));

  const updateField = (id, field, value) =>
    setSelectedTests((prev) => prev.map((x) => (x.id === id ? { ...x, [field]: value } : x)));

  const handleSaveOrder = async () => {
    setSaving(true);
    try {
      for (const item of selectedTests) {
        const payload = buildCreatePayload({
          patientId: visit?.patientId,
          edVisitId,
          testIds: [item.id],
          priority: item.priority,
          orderedBy: currentUser?.id || null,
          indication: item.indication || null,
          diagnosisId: item.diagnosisId || null,
        });
        await createOrder(payload).unwrap();
      }
      setSelectedTests([]);
      await refetchOrders();
      handleApiSuccess(t("edInv.toast.ordered"));
    } catch (error) {
      handleApiError(error?.data || error, t("edInv.toast.failed"));
    } finally {
      setSaving(false);
    }
  };

  const handleViewResult = async (row) => {
    let result = null;
    try {
      result = await fetchResult(row.id).unwrap();
    } catch {
      // no result yet
    }
    setResultView({ row, result: result?.data ?? result });
  };

  const priorityLabel = (value) =>
    value ? t(`edInv.priority.${keySlug(value)}`, { defaultValue: value }) : value;

  const columns = [
    { header: t("edInv.columns.investigation"), accessor: "testName" },
    {
      header: t("edInv.columns.priority"),
      accessor: "priority",
      render: (row) => priorityLabel(row.priority),
    },
    {
      header: t("edInv.columns.status"),
      accessor: "status",
      render: (row) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[row.status] || STATUS_STYLES.Ordered}`}>
          {t(`edInv.status.${keySlug(row.status)}`, { defaultValue: row.status })}
        </span>
      ),
    },
    {
      header: t("edInv.columns.action"),
      accessor: "action",
      render: (row) =>
        RESULT_AVAILABLE_STATUSES.has(row.status) ? (
          <button type="button" onClick={() => handleViewResult(row)} className="text-xs font-medium text-[#446986] hover:underline">
            {t("edInv.viewResult")}
          </button>
        ) : (
          <span className="text-xs text-gray-400">{t("edInv.pendingInLab")}</span>
        ),
    },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edInv.title")}</DialogTitle>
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
              placeholder={t("edInv.searchPlaceholder")}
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
                {suggestions.map((item) => (
                  <div
                    key={item.id}
                    onMouseDown={() => addTest(item)}
                    className="flex items-center gap-3 px-3.5 py-2 cursor-pointer hover:bg-gray-50"
                  >
                    <bdi className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-1.5 py-0.5 font-mono shrink-0">
                      {item.code}
                    </bdi>
                    <span className="text-sm text-gray-700">{item.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedTests.length > 0 && (
            <div className="space-y-2">
              {selectedTests.map((item) => (
                <div key={item.id} className="border border-gray-200 rounded-lg px-3.5 py-2.5 bg-white space-y-2">
                  <div className="flex items-center gap-3">
                    <bdi className="text-xs font-semibold text-blue-600 bg-blue-50 rounded px-2 py-1 font-mono shrink-0">
                      {item.code || "-"}
                    </bdi>
                    <span className="text-sm text-gray-800 flex-1">{item.name}</span>
                    <select
                      value={item.priority}
                      onChange={(e) => updateField(item.id, "priority", e.target.value)}
                      className="border border-gray-300 rounded-md text-xs text-gray-600 px-2 py-1 outline-none"
                    >
                      {PRIORITY_OPTIONS.map((p) => (
                        <option key={p} value={p}>
                          {priorityLabel(p)}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => removeTest(item.id)} className="text-gray-400 hover:text-red-500 text-xs">
                      {t("common.remove")}
                    </button>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <input
                      value={item.indication}
                      onChange={(e) => updateField(item.id, "indication", e.target.value)}
                      placeholder={t("edInv.indicationPlaceholder")}
                      className="flex-1 min-w-[200px] rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none"
                    />
                    <select
                      value={item.diagnosisId}
                      onChange={(e) => updateField(item.id, "diagnosisId", e.target.value)}
                      className="rounded-md border border-gray-200 px-2 py-1 text-xs text-gray-700 outline-none max-w-[200px]"
                    >
                      <option value="">{t("edInv.diagnosisNone")}</option>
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
                </div>
              ))}
              <div className="flex justify-end">
                <Button type="button" variant="danger" onClick={handleSaveOrder} disabled={saving}>
                  {saving ? t("common.saving") : t("edInv.orderButton")}
                </Button>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">{t("edInv.orderedSoFar")}</p>
            {tableData.length > 0 ? (
              <DataTable columns={columns} data={tableData} height="auto" cardShow="true" showSearchAndFilter={false} showGlobalSearch={false} />
            ) : (
              <p className="text-sm text-gray-400">{t("edInv.noneOrdered")}</p>
            )}
          </div>

          {resultView && (
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">{resultView.row.testName}</p>
                <button type="button" onClick={() => setResultView(null)} className="text-xs text-gray-400 hover:text-gray-600">
                  {t("common.close")}
                </button>
              </div>
              {resultView.result ? (
                <>
                  <p className="text-xs text-gray-600">
                    {t("edInv.result.label")}: <bdi className="font-medium text-gray-800">{resultView.result.resultValue ?? "-"} {resultView.result.unit || ""}</bdi>
                  </p>
                  <p className="text-xs text-gray-600">{t("edInv.result.referenceRange")}: <bdi>{resultView.result.referenceRange || "-"}</bdi></p>
                  <p className="text-xs text-gray-600">
                    {t("edInv.result.abnormal")}: {resultView.result.isAbnormal ? t("common.yes") : t("common.no")} · {t("edInv.result.critical")}: {resultView.result.isCritical ? t("common.yes") : t("common.no")}
                  </p>
                </>
              ) : (
                <p className="text-xs text-gray-400">{t("edInv.result.notEntered")}</p>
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

export default InvestigationsPanel;
