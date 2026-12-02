"use client";

import React, { useMemo, useState } from "react";
import { FiAlertTriangle, FiCheckCircle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useGetLabDashboardQuery, useEnterResultMutation } from "@/features/api/labWorkflowApi";
import { useGetLabQCReagentLotQuery } from "@/features/api/labMasterApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const ELIGIBLE_STATUSES = ["SampleCollected", "Processing"];

const EnterResultsTab = () => {
  const t = useT("lab");
  const [selectedItem, setSelectedItem] = useState(null);
  const [resultValue, setResultValue] = useState("");
  const [unit, setUnit] = useState("");
  const [isDraft, setIsDraft] = useState(false);
  const [reagentLotId, setReagentLotId] = useState("");
  const [lastOutcome, setLastOutcome] = useState(null);

  const { data, isLoading } = useGetLabDashboardQuery({});
  const [enterResult, { isLoading: isSubmitting }] = useEnterResultMutation();

  const items = data?.data?.items ?? [];
  const eligibleItems = useMemo(
    () => items.filter((i) => ELIGIBLE_STATUSES.includes(i.status)),
    [items]
  );

  const { data: reagentLotData } = useGetLabQCReagentLotQuery({ pageSize: 500 });
  const matchingReagentLots = useMemo(
    () =>
      (reagentLotData?.data ?? []).filter(
        (l) => selectedItem && l.testName === selectedItem.testName && l.status !== "Expired" && l.status !== "Recalled"
      ),
    [reagentLotData, selectedItem]
  );

  const columns = [
    { header: t("labEnter.columns.orderNo"), accessor: "orderNumber", sortable: true, columnSearchable: true },
    {
      header: t("labEnter.columns.patient"),
      accessor: "patientName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div>
          <div>{row?.patientName}</div>
          {row?.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </div>
          )}
        </div>
      ),
    },
    { header: t("labEnter.columns.test"), accessor: "testName", sortable: true, columnSearchable: true },
    {
      header: t("labEnter.columns.status"),
      accessor: "status",
      render: (row) =>
        row?.status
          ? t(`labEnter.status.${keySlug(row.status)}`, { defaultValue: row.status })
          : "—",
    },
    {
      header: t("labEnter.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => { setSelectedItem(row); setLastOutcome(null); }}>
          {t("labEnter.enterResult")}
        </Button>
      ),
    },
  ];

  const handleSubmit = async () => {
    if (!selectedItem || !resultValue.trim()) return;
    const user = getCurrentUser();
    try {
      const res = await enterResult({
        orderItemId: selectedItem.orderItemId,
        resultValue: resultValue.trim(),
        unit: unit || null,
        enteredBy: user?.id || null,
        isDraft,
        reagentLotId: reagentLotId || null,
      }).unwrap();
      handleApiSuccess(res?.data?.message || t("labEnter.savedFallback"));
      setLastOutcome(res?.data);
      setSelectedItem(null);
      setResultValue("");
      setUnit("");
      setIsDraft(false);
      setReagentLotId("");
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
            data={eligibleItems}
            cardShow={true}
            pageName={t("labEnter.pageName")}
          />
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("labEnter.panelTitle")}</h3>
        {!selectedItem && !lastOutcome && (
          <p className="text-xs text-gray-400">{t("labEnter.selectPrompt")}</p>
        )}

        {selectedItem && (
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-gray-800">{selectedItem.testName}</p>
              <p className="text-xs text-gray-500">{selectedItem.patientName} · <bdi>{selectedItem.orderNumber}</bdi></p>
            </div>
            <div>
              <span className={labelClass}>{t("labEnter.resultValue")}</span>
              <input className={inputClass} value={resultValue} onChange={(e) => setResultValue(e.target.value)} />
            </div>
            <div>
              <span className={labelClass}>{t("labEnter.unit")}</span>
              <input className={inputClass} value={unit} onChange={(e) => setUnit(e.target.value)} />
            </div>
            {matchingReagentLots.length > 0 && (
              <div>
                <span className={labelClass}>{t("labEnter.reagentLot")}</span>
                <select className={inputClass} value={reagentLotId} onChange={(e) => setReagentLotId(e.target.value)}>
                  <option value="">{t("labEnter.lotNone")}</option>
                  {matchingReagentLots.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.lotNumber}{l.itemName ? ` — ${l.itemName}` : ""}
                    </option>
                  ))}
                </select>
              </div>
            )}
            <label className="flex items-center gap-2 text-xs text-gray-600">
              <input type="checkbox" className="w-4 h-4 accent-[#446986]" checked={isDraft} onChange={(e) => setIsDraft(e.target.checked)} />
              {t("labEnter.saveDraft")}
            </label>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedItem(null)}>{t("common.cancel")}</Button>
              <Button
                variant="primary"
                size="sm"
                loading={isSubmitting}
                disabled={isSubmitting || !resultValue.trim()}
                onClick={handleSubmit}
              >
                {t("labEnter.saveResult")}
              </Button>
            </div>
          </div>
        )}

        {lastOutcome && !selectedItem && (
          <div
            className={`flex items-start gap-2 rounded-lg border p-3 ${
              lastOutcome.isCritical
                ? "bg-red-50 border-red-200"
                : lastOutcome.isAbnormal
                ? "bg-orange-50 border-orange-200"
                : "bg-green-50 border-green-200"
            }`}
          >
            {lastOutcome.isCritical ? (
              <FiAlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
            ) : (
              <FiCheckCircle className="w-5 h-5 text-green-600 shrink-0" />
            )}
            <div>
              <p className="text-sm font-medium text-gray-800">
                {t("labEnter.resultStatus", {
                  status: lastOutcome.resultStatus
                    ? t(`labEnter.resultStatusValue.${keySlug(lastOutcome.resultStatus)}`, { defaultValue: lastOutcome.resultStatus })
                    : "—",
                })}
              </p>
              {lastOutcome.isCritical && (
                <p className="text-xs text-red-700 mt-1">
                  {t("labEnter.criticalFlagged")}
                </p>
              )}
              {!lastOutcome.isCritical && lastOutcome.isAbnormal && (
                <p className="text-xs text-orange-700 mt-1">{t("labEnter.outsideRange")}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnterResultsTab;
