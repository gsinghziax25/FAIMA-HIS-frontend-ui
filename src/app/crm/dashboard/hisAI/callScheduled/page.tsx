"use client";

import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import {
  useDeleteScheduledCallMutation,
  useGetAssistantQuery,
  useGetCallScheduledQuery,
  useGetConfigEnumsQuery,
} from "@/features/api/aiApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useMemo, useState } from "react";
import Swal from "sweetalert2";
import { getScheduledCallsTable } from "./constants";
import { X } from "lucide-react";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import Select from "@/components/ui/Select";
import { formatApiDate, INITIAL_DATE_RANGE } from "../logs/constants";
import { showAlert } from "@/utils/sweetalert";
import { useT } from "@/lib/i18n/useT";

const getSuccessValue = (value: unknown) =>
  value === true || value === 1 || String(value).toLowerCase() === "true";

export default function CallScheduled() {
  const t: any = useT("crm");
  const { data: configEnums, isLoading: areEnumsLoading } =
    useGetConfigEnumsQuery({});
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const [deleteScheduledCall] = useDeleteScheduledCallMutation();
  const [dateRange, setDateRange] = useState(INITIAL_DATE_RANGE);
  const [statusFilter, setStatusFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState("");

  const apiFilters = useMemo(
    () => ({
      created_at__lte: dateRange?.to ? formatApiDate(dateRange.to) : "",
      created_at__gte: dateRange?.from ? formatApiDate(dateRange.from) : "",
      status: statusFilter,
      assistant_id: agentFilter,
    }),
    [agentFilter, dateRange, statusFilter]
  );

  const { data: callScheduledList, isLoading } = useGetCallScheduledQuery(
    { ...apiFilters, ...searchPagination },
    { refetchOnMountOrArgChange: true }
  );
  const { data: assistantsResponse } = useGetAssistantQuery({});

  const assistantOptions = useMemo(() => {
    const assistants = Array.isArray(assistantsResponse)
      ? assistantsResponse
      : assistantsResponse?.items ||
        assistantsResponse?.data ||
        assistantsResponse?.results ||
        [];

    return assistants.map((assistant: any) => ({
      label: assistant.assistant_name || assistant.name || t("hisAIC.callScheduled.unnamedAgent"),
      value: assistant.id || assistant.assistant_id,
    }));
  }, [assistantsResponse, t]);

  const handleDeleteScheduledCall = async (scheduledId: string) => {
    const result = await Swal.fire({
      title: t("hisAIC.callScheduled.confirm.title"),
      text: t("hisAIC.callScheduled.confirm.text"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6B7280",
      cancelButtonText: t("common.cancel"),
      confirmButtonText: t("hisAIC.callScheduled.confirm.yes"),
    });
    if (!result.isConfirmed) return;

    try {
      await deleteScheduledCall(scheduledId).unwrap();
      showAlert("success", t("hisAIC.callScheduled.cancelled"));
    } catch (error) {
      const apiError = error as {
        data?: { detail?: string; message?: string };
      };
      await Swal.fire({
        title: t("hisAIC.callScheduled.cancelFailed.title"),
        text:
          apiError.data?.detail ||
          apiError.data?.message ||
          t("hisAIC.callScheduled.cancelFailed.text"),
        icon: "error",
      });
    }
  };

  const columns = getScheduledCallsTable(handleDeleteScheduledCall);

  const tableData = useMemo(
    () =>
      callScheduledList?.items?.map((item) => ({
        id: item.id,
        status: item?.status,
        queued_at: UtcToLocal(item?.queued_at, { timeFormat: "h:mm A" }),
        triggered_at: UtcToLocal(item?.triggered_at, {
          timeFormat: "h:mm A",
        }),
        success: getSuccessValue(item?.success ?? item?.is_success),
        scheduled_at: UtcToLocal(item?.scheduled_at, {
          timeFormat: "h:mm A",
        }),
        queue_type: item?.queue_type || "—",
        attempts: item?.attempts ?? 0,
        assistant_name: item?.assistant?.assistant_name || "—",
      })) ?? [],
    [callScheduledList]
  );
  const callStatusOptions = useMemo(
    () =>
      (Array.isArray(configEnums?.Status) ? configEnums.Status : []).map(
        (option) => ({
          label: option.name.replaceAll("_", " "),
          value: option.value,
        })
      ),
    [configEnums]
  );

  const resetFilters = () => {
    setDateRange(INITIAL_DATE_RANGE);
    setStatusFilter("");
    setAgentFilter("");
  };

  return (
    <div className="mt-5 grid grid-cols-1">
      <div className="flex flex-col md:flex-row justify-between items-center gap-3">
        <h1 className="text-2xl font-semibold text-gray-700">
          {t("hisAIC.callScheduled.title")}
        </h1>
      </div>

      <div className="flex flex-col bg-white gap-3 mt-4 rounded-lg overflow-hidden border">
        <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4 px-4">
          <div className="relative w-full md:w-72" />

          <div className="flex items-end gap-2">
            <DateTimeRangePicker
              value={dateRange}
              onChange={setDateRange}
              showTime={false}
              showPresets
              placeholder={t("hisAIC.callScheduled.filters.dateRange")}
              maxDate={new Date()}
            />

            <Select
              name="callStatusFilter"
              placeholder={t("hisAIC.callScheduled.filters.status")}
              value={statusFilter}
              onChange={setStatusFilter}
              options={callStatusOptions}
              loading={areEnumsLoading}
              searchable
            />

            <Select
              name="callAgentFilter"
              placeholder={t("hisAIC.callScheduled.filters.agent")}
              value={agentFilter}
              onChange={setAgentFilter}
              options={assistantOptions}
              searchable
            />

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex h-10 items-center gap-2 rounded-md border border-gray-300 bg-white px-2.5 text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50"
            >
              <X size={16} />
              {t("common.reset")}
            </button>
          </div>
        </div>
        <div>
          {isLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow
              pageName={t("hisAIC.callScheduled.pageName")}
              showSearchAndFilter={false}
              showGlobalSearch={false}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(callScheduledList)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
