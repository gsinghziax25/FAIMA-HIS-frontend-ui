"use client";

import React, { useMemo, useState } from "react";
import {
  FaClipboardList,
  FaHourglassHalf,
  FaSpinner,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";
import { Button } from "@/components/ui/button";
import StatsGrid from "@/components/reuseableComponents/StatsGrid";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useGetLabDashboardQuery, useAddOnTestMutation } from "@/features/api/labWorkflowApi";
import { useGetLabTestMasterQuery } from "@/features/api/labMasterApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const statusPill = (status) => {
  const map = {
    Ordered: "bg-blue-50 text-blue-700 border-blue-200",
    SampleCollected: "bg-yellow-50 text-yellow-700 border-yellow-200",
    Processing: "bg-purple-50 text-purple-700 border-purple-200",
    ResultEntered: "bg-orange-50 text-orange-700 border-orange-200",
    Verified: "bg-green-50 text-green-700 border-green-200",
    Completed: "bg-green-50 text-green-700 border-green-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
  };
  return map[status] || "bg-gray-50 text-gray-700 border-gray-200";
};

const getColumns = (onAddOn, t) => [
  {
    header: t("labDash.columns.orderNumber"),
    accessor: "orderNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row?.orderNumber}</bdi>,
  },
  {
    header: t("labDash.columns.patient"),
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
  { header: t("labDash.columns.test"), accessor: "testName", sortable: true, columnSearchable: true },
  {
    header: t("labDash.columns.priority"),
    accessor: "priority",
    render: (row) => (
      <span
        className={`text-xs font-semibold px-2 py-1 rounded-full border ${
          row.priority === "STAT" || row.priority === "Urgent"
            ? "bg-red-50 text-red-700 border-red-200"
            : "bg-gray-50 text-gray-600 border-gray-200"
        }`}
      >
        {row.priority
          ? t(`labDash.priority.${keySlug(row.priority)}`, { defaultValue: row.priority })
          : row.priority}
      </span>
    ),
  },
  {
    header: t("labDash.columns.status"),
    accessor: "status",
    render: (row) => (
      <span className={`text-xs font-semibold px-2 py-1 rounded-full border ${statusPill(row.status)}`}>
        {row.status
          ? t(`labDash.status.${keySlug(row.status)}`, { defaultValue: row.status })
          : row.status}
      </span>
    ),
  },
  {
    header: t("labDash.columns.action"),
    accessor: "action",
    render: (row) => (
      <Button size="sm" variant="outline" onClick={() => onAddOn(row)}>
        {t("labDash.addOnButton")}
      </Button>
    ),
  },
];

const DashboardTab = () => {
  const t = useT("lab");
  const [addOnOrder, setAddOnOrder] = useState(null);
  const [addOnTestId, setAddOnTestId] = useState("");

  const { data, isLoading } = useGetLabDashboardQuery({});
  const { data: testData } = useGetLabTestMasterQuery({ pageSize: 200 });
  const [addOnTest, { isLoading: isAddingOn }] = useAddOnTestMutation();

  const summary = data?.data;
  const tests = testData?.data ?? [];

  const cards = useMemo(
    () => [
      { icon: FaClipboardList, title: t("labDash.cards.totalOrders"), value: summary?.totalOrders ?? 0 },
      { icon: FaHourglassHalf, title: t("labDash.cards.pending"), value: summary?.pending ?? 0 },
      { icon: FaSpinner, title: t("labDash.cards.inProgress"), value: summary?.inProgress ?? 0 },
      { icon: FaCheckCircle, title: t("labDash.cards.completed"), value: summary?.completed ?? 0 },
      { icon: FaExclamationTriangle, title: t("labDash.cards.urgent"), value: summary?.urgent ?? 0 },
    ],
    [summary, t]
  );

  const tableData = useMemo(() => summary?.items ?? [], [summary]);
  const columns = useMemo(
    () => getColumns((row) => { setAddOnOrder(row); setAddOnTestId(""); }, t),
    [t]
  );

  const handleAddOn = async () => {
    if (!addOnOrder || !addOnTestId) return;
    const user = getCurrentUser();
    try {
      const res = await addOnTest({
        orderId: addOnOrder.orderId,
        testId: addOnTestId,
        requestedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.data?.message || t("labDash.addOn.created"));
      setAddOnOrder(null);
      setAddOnTestId("");
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <StatsGrid cards={cards} />
        <div className="mt-8">
          {isLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("labDash.tableName")}
            />
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit mt-2">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("labDash.addOn.title")}</h3>
        {!addOnOrder && (
          <p className="text-xs text-gray-400">
            {t("labDash.addOn.hint")}
          </p>
        )}
        {addOnOrder && (
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-gray-800"><bdi>{addOnOrder.orderNumber}</bdi></p>
              <p className="text-xs text-gray-500">{addOnOrder.patientName}</p>
            </div>
            <div>
              <span className={labelClass}>{t("labDash.addOn.testToAdd")}</span>
              <select className={inputClass} value={addOnTestId} onChange={(e) => setAddOnTestId(e.target.value)}>
                <option value="">{t("labDash.addOn.selectTest")}</option>
                {tests.map((test) => (
                  <option key={test.id} value={test.id}>{test.name} ({test.code})</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setAddOnOrder(null)}>{t("common.cancel")}</Button>
              <Button
                variant="primary"
                size="sm"
                loading={isAddingOn}
                disabled={isAddingOn || !addOnTestId}
                onClick={handleAddOn}
              >
                {t("labDash.addOn.addTest")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardTab;
