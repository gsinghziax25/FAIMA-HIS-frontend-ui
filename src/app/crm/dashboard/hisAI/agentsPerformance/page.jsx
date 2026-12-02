"use client";

import { ArrowDownLeft, ArrowUpRight, ChartNoAxesCombined } from "lucide-react";
import Link from "next/link";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";
import { useMemo } from "react";
import { formatNumber } from "../overview/constants";
import { useGetCallMetricsQuery } from "@/features/api/aiApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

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
const getColumns = (t, router) => [
  {
    header: "Assistant name",
    accessor: "agentName",
    sortable: true,
    render: (row) => (
      <Link
        className="font-medium text-gray-700 transition-colors hover:text-primary hover:underline"
        href={`/crm/dashboard/hisAI/agentsPerformance/details?assistantId=${encodeURIComponent(
          row.agent_id
        )}`}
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
      <span className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium capitalize text-gray-700">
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
    header: "Appointments",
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
  {
    header: "Action",
    accessor: "agent_id",
    sortable: false,
    render: (row) => {
      return (
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              router.push(
                `/crm/dashboard/hisAI/agentsPerformance/details?assistantId=${encodeURIComponent(
                  row.agent_id
                )}`
              )
            }
          >
            View
          </Button>
        </div>
      );
    },
  },
];

export default function AgentsPerformance() {
  const router = useRouter();
  const t = useT("crm");
  const { searchPagination, getPaginationProps } = useDataTablePagination();

  const {
    currentData: metrics,
    isFetching: metricsLoading,
    isError: metricsError,
  } = useGetCallMetricsQuery({
    pageNumber: searchPagination.pageNumber,
    pageSize: searchPagination.pageSize,
  });

  const tableData = useMemo(
    () =>
      metrics?.agents?.map((item) => ({
        agentName: item?.assistant_name,
        type: item?.type,
        purpose: item?.purpose,
        appointment_booked: item?.appointments_booked,
        total_calls: item?.total_calls,
        answered: item?.answered,
        missed: item?.missed,
        avg_call_duration_seconds: item?.avg_call_duration_seconds,
        agent_id: item?.assistant_id,
      })) ?? [],
    [metrics]
  );

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1800px] space-y-5 px-3 py-6 sm:px-5 lg:px-7">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <ChartNoAxesCombined className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold text-gray-700">
            {t("hisAIC.overview.agents.title")}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {t("hisAIC.overview.agents.subtitle")}
          </p>
        </div>
      </div>

      <div className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-5 [&>div]:shadow-none">
        {metricsError ? (
          <p role="alert" className="p-5 text-sm text-red-600">
            Unable to load agent performance.
          </p>
        ) : metricsLoading ? (
          <TableSkeleton rows={5} columns={9} />
        ) : (
          <DataTable
            columns={getColumns(t, router)}
            data={tableData}
            pageName="Agent"
            showSearchAndFilter={false}
            showGlobalSearch={false}
            pagination={getPaginationProps(metrics?.pagination ?? metrics)}
          />
        )}
      </div>
    </div>
  );
}
