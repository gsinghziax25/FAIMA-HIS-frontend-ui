"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import {
  formatApiDate,
  formatDuration,
  getCallLogsTable,
  INITIAL_DATE_RANGE,
} from "./constants";
import { useMemo, useState } from "react";
import {
  useDeleteCallLogsMutation,
  useGetAssistantQuery,
  useGetCallLogsQuery,
  useGetConfigEnumsQuery,
} from "@/features/api/aiApi";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import { X } from "lucide-react";
import Swal from "sweetalert2";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useSearchParams } from "next/navigation";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import Select from "@/components/ui/Select";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { getCallStatusDisplay } from "@/components/reuseableComponents/CallStatusBadge";
import { showAlert } from "@/utils/sweetalert";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

dayjs.extend(utc);

// English keeps the exact UtcToLocal output ("05-10-2026 8:30 AM"); Arabic swaps only the
// AM/PM marker via the locale (same UTC -> local conversion).
const formatLogDate = (value, lang) => {
  if (lang !== "ar" || !value) {
    return UtcToLocal(value, { timeFormat: "h:mm A" });
  }
  const datePart = UtcToLocal(value, { showTime: false });
  const timePart = dayjs
    .utc(value)
    .local()
    .toDate()
    .toLocaleTimeString(timeLocale(lang), {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  return `${datePart} ${timePart}`;
};

export default function Logs() {
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const searchParams = useSearchParams();
  const [deleteCalllogs] = useDeleteCallLogsMutation();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const [dateRange, setDateRange] = useState(INITIAL_DATE_RANGE);
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [agentFilter, setAgentFilter] = useState(
    () => searchParams.get("assistant_id") || ""
  );

  const apiFilters = useMemo(
    () => ({
      created_at__lte: dateRange?.to ? formatApiDate(dateRange.to) : "",
      created_at__gte: dateRange?.from ? formatApiDate(dateRange.from) : "",
      assistant_type: typeFilter,
      status: statusFilter,
      assistant_id: agentFilter,
    }),
    [agentFilter, dateRange, statusFilter, typeFilter]
  );

  const { data: callLogsList, isLoading } = useGetCallLogsQuery(
    { ...apiFilters, ...searchPagination },
    { refetchOnMountOrArgChange: true }
  );

  const { data: assistantsResponse } = useGetAssistantQuery({});
  const { data: configEnums, isLoading: areEnumsLoading } =
    useGetConfigEnumsQuery({});

  const assistantOptions = useMemo(() => {
    const assistants = Array.isArray(assistantsResponse)
      ? assistantsResponse
      : assistantsResponse?.items ||
        assistantsResponse?.data ||
        assistantsResponse?.results ||
        [];

    return assistants.map((a) => ({
      label: a.assistant_name || a.name || t("hisAIB.logs.unnamedAgent"),
      value: a.id || a.assistant_id,
    }));
  }, [assistantsResponse, t]);

  const callTypeOptions = useMemo(
    () =>
      (Array.isArray(configEnums?.AssistantType)
        ? configEnums.AssistantType
        : []
      ).map((option) => ({
        label: t(`hisAIB.agentType.${keySlug(option.name)}`, {
          defaultValue: option.name,
        }),
        value: option.value,
      })),
    [configEnums, t]
  );

  const callStatusOptions = useMemo(
    () =>
      (Array.isArray(configEnums?.CallStatus)
        ? configEnums.CallStatus
        : []
      ).map((option) => ({
        label: t(`hisAIB.callStatus.${keySlug(option.name || option.value)}`, {
          defaultValue: getCallStatusDisplay(option.name || option.value).label,
        }),
        value: option.value,
      })),
    [configEnums, t]
  );

  const tableData = useMemo(
    () =>
      callLogsList?.items?.map((item) => ({
        id: item.id,
        date: formatLogDate(item?.created_at, lang),
        status: item?.status || "--",
        from_number: item?.from_number || "--",
        to_number: item?.to_number || "--",
        duration: formatDuration(item.duration_in_seconds, t),
        agent: item?.assistant?.assistant_name || "--",
        type: item?.assistant?.type,
      })) ?? [],
    [callLogsList, lang, t]
  );

  const handleDeleteCallLogs = async (callLogId) => {
    const result = await Swal.fire({
      title: t("hisAIB.logs.confirmTitle"),
      text: t("hisAIB.logs.confirmText"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6B7280",
      confirmButtonText: t("hisAIB.logs.confirmDelete"),
      cancelButtonText: t("common.cancel"),
    });
    if (!result.isConfirmed) return;

    try {
      await deleteCalllogs({ callLogId }).unwrap();
      showAlert("success", t("hisAIB.logs.deleted"));
    } catch (error) {
      Swal.fire({
        title: t("hisAIB.logs.deleteFailedTitle"),
        text:
          error?.data?.detail ||
          error?.data?.message ||
          t("hisAIB.logs.deleteFailedText"),
        icon: "error",
      });
    }
  };

  const resetFilters = () => {
    setDateRange(INITIAL_DATE_RANGE);
    setTypeFilter("");
    setStatusFilter("");
    setAgentFilter("");
  };

  const columns = getCallLogsTable(handleDeleteCallLogs, t);

  return (
    <div className="mt-5 grid grid-cols-1">
      <div className="flex flex-col md:flex-row justify-between items-center gap-3">
        <h1 className="text-2xl font-semibold text-gray-700">
          {t("hisAIB.logs.title")}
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
              placeholder={t("hisAIB.logs.selectDateRange")}
              maxDate={new Date()}
            />

            <Select
              name="callTypeFilter"
              placeholder={t("hisAIB.logs.selectCallType")}
              value={typeFilter}
              onChange={setTypeFilter}
              options={callTypeOptions}
              loading={areEnumsLoading}
            />

            <Select
              placeholder={t("hisAIB.logs.selectCallStatus")}
              value={statusFilter}
              onChange={setStatusFilter}
              options={callStatusOptions}
              loading={areEnumsLoading}
              searchable
            />

            <Select
              name="callAgentFilter"
              placeholder={t("hisAIB.logs.selectAgent")}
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
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow
              pageName="Agent"
              showSearchAndFilter={false}
              showGlobalSearch={false}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(callLogsList)}
            />
          )}
        </div>
      </div>
    </div>
  );
}
