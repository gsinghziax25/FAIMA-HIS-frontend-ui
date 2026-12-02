"use client";

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import TopPerformingAgents from "./TopPerformingAgents";
import { useT } from "@/lib/i18n/useT";
import { formatNumber } from "../constants";
import { useMemo } from "react";
import { useGetCallMetricsQuery } from "@/features/api/aiApi";

export const PURPOSE_STYLES = {
  appointment: {
    label: "Appointment",
    className: "border-blue-100 bg-blue-50 text-blue-600",
  },
  followup: {
    label: "Follow-up",
    className: "border-amber-100 bg-amber-50 text-amber-600",
  },
};
const getColumns = (t) => [
  {
    header: "Assistant name",
    accessor: "agentName",
    sortable: true,
    render: (row) => (
      <Link
        className="font-medium text-gray-700 transition-colors hover:text-primary hover:underline"
        href="/crm/dashboard/hisAI/agentsPerformance"
      >
        {row?.agentName}
      </Link>
    ),
  },
  {
    header: "Type",
    accessor: "type",
    sortable: true,
    render: (row) => (
      <span className="inline-flex items-center gap-1 rounded-md border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700">
        {row?.type === "inbound" ? (
          <ArrowDownLeft size={13} className="text-green-500" />
        ) : (
          <ArrowUpRight size={13} className="text-blue-500" />
        )}
        {row.type}
      </span>
    ),
  },

  {
    header: "Purpose",
    accessor: "purpose",
    sortable: true,
    render: (row) => {
      const key = row.purpose?.toLowerCase();
      const style = PURPOSE_STYLES[key];

      if (!row.purpose) return <span className="text-gray-400">—</span>;

      return (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
            style?.className || "border-gray-200 bg-gray-50 text-gray-600"
          }`}
        >
          {style?.label || row.purpose}
        </span>
      );
    },
  },
  {
    header: t("hisAIC.overview.agents.columns.bookedAppointments"),
    accessor: "appointment_booked",
    sortable: true,
  },
  {
    header: t("hisAIC.overview.agents.columns.totalCalls"),
    accessor: "total_calls",
    sortable: true,
  },
  {
    header: t("hisAIC.overview.agents.columns.answered"),
    accessor: "answered",
    sortable: true,
    render: (row) => (
      <bdi className="font-medium text-emerald-600">
        {formatNumber(row.answered)}
      </bdi>
    ),
  },
  {
    header: t("hisAIC.overview.agents.columns.missed"),
    accessor: "missed",
    sortable: true,
    render: (row) => (
      <bdi className="font-medium text-red-500">{formatNumber(row.missed)}</bdi>
    ),
  },

  {
    header: t("hisAIC.overview.agents.columns.avgDuration"),
    accessor: "avg_call_duration_seconds",
    sortable: true,
  },
];

export default function AgentsPerformanceTable() {
  const t = useT("crm");
  const {
    currentData: metrics,
    isFetching: loading,
    isError,
  } = useGetCallMetricsQuery();

  const tableData = useMemo(
    () =>
      metrics?.agents?.slice(0, 5).map((item) => ({
        agentName: item?.assistant_name,
        type: item?.type,
        purpose: item?.purpose,
        appointment_booked: item?.appointments_booked,
        total_calls: item?.total_calls,
        answered: item?.answered,
        missed: item?.missed,
        avg_call_duration_seconds: item?.avg_call_duration_seconds,
      })) ?? [],
    [metrics]
  );

  return (
    <div className="grid min-w-0 grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-4 px-5 pb-4 pt-5">
          <div>
            <h2 className="mb-1 text-xl font-semibold leading-none text-gray-800">
              {t("hisAIC.overview.agents.title")}
            </h2>
            <p className="text-[12px] text-gray-400">
              {t("hisAIC.overview.agents.subtitle")}
            </p>
          </div>
          <Link
            href="/crm/dashboard/hisAI/agentsPerformance"
            className="group inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-all duration-200 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          >
            View all
            <ArrowUpRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          </Link>
        </div>

        {isError ? (
          <p role="alert" className="p-5 text-sm text-red-600">
            Unable to load agent performance.
          </p>
        ) : loading ? (
          <TableSkeleton rows={5} columns={8} />
        ) : (
          <div className="[&_table]:w-full [&_table]:table-fixed [&_th]:!whitespace-normal [&_th]:!break-words [&_th]:!px-2 [&_th]:!py-4 [&_th]:!text-[11px] [&_th:first-child]:w-[22%] [&_td]:!whitespace-normal [&_td]:!break-words [&_td]:!px-2 [&_td]:!py-4 [&_td]:!text-xs [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-slate-50 [&_td_span]:max-w-full [&_td_span]:flex-wrap">
            <DataTable
              columns={getColumns(t)}
              data={tableData}
              cardShow
              pageName="Agent"
              showSearchAndFilter={false}
              showGlobalSearch={false}
              pagination={false}
            />
          </div>
        )}
      </div>
      <TopPerformingAgents />
    </div>
  );
}
