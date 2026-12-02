"use client";

import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  useDeleteScheduledCallMutation,
  useGetCallScheduledQuery,
} from "@/features/api/aiApi";
import { Bot, CalendarDays, Phone, Trash2, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { getCallExecutionTable } from "../constants";
import { GoArrowLeft } from "react-icons/go";
import Swal from "sweetalert2";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale, timeLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

dayjs.extend(utc);

const EMPTY_VALUE = "—";

const displayValue = (value) =>
  value === undefined || value === null || value === ""
    ? EMPTY_VALUE
    : String(value);

const formatDateTime = (value, lang) => {
  if (!value) return EMPTY_VALUE;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return EMPTY_VALUE;
  if (lang !== "ar") {
    return UtcToLocal(value, {
      dateFormat: "DD MMM YYYY",
      timeFormat: "hh:mm A",
    });
  }
  // Same semantics as UtcToLocal (UTC -> local), with Arabic month names / ص-م markers.
  const local = dayjs.utc(value).local().toDate();
  const datePart = local.toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const timePart = local.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${datePart} ${timePart}`;
};

const statusClass = (status) => {
  const normalized = String(status || "").toLowerCase();
  if (["completed", "success"].includes(normalized))
    return "bg-emerald-50 text-emerald-600";
  if (["failed", "cancelled", "canceled"].includes(normalized))
    return "bg-red-50 text-red-500";
  if (normalized === "pending") return "bg-amber-50 text-amber-600";
  return "bg-blue-50 text-blue-600";
};

const StatusBadge = ({ status }) => {
  const t = useT("crm");
  const text = displayValue(status);

  return (
    <span
      className={`inline-flex rounded px-2 py-1 text-[11px] font-semibold uppercase ${statusClass(
        status
      )}`}
    >
      {text === EMPTY_VALUE
        ? text
        : t(`hisAIB.callStatus.${keySlug(text)}`, {
            defaultValue: text.replaceAll("_", " "),
          })}
    </span>
  );
};

const InfoRow = ({ label, value, children }: any) => (
  <div className="grid grid-cols-[100px_10px_1fr] items-start gap-2 text-sm">
    <span className="text-slate-500">{label}</span>
    <span className="text-slate-300">:</span>
    <span className="min-w-0 break-words font-medium text-slate-700">
      {children || <bdi>{displayValue(value)}</bdi>}
    </span>
  </div>
);

const SectionCard = ({ icon: Icon, title, children, className = "" }) => (
  <section
    className={`rounded-xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}
  >
    <div className="mb-5 flex items-center gap-3">
      <span className="rounded-lg bg-violet-50 p-2 text-#101828-600">
        <Icon size={18} />
      </span>
      <h2 className="font-semibold text-slate-800">{title}</h2>
    </div>
    {children}
  </section>
);

export default function ViewScheduledCallsDetails() {
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const searchParams = useSearchParams();
  const scheduleId = searchParams.get("id") || "";
  const [deleteScheduleCall] = useDeleteScheduledCallMutation();

  const {
    data: response,
    isLoading,
    isError,
  } = useGetCallScheduledQuery(
    { call_queue_id: scheduleId, page: 1, page_size: 20 },
    { skip: !scheduleId }
  );

  const schedule = useMemo(() => {
    const directItem = response?.data || response?.item;
    if (directItem && !Array.isArray(directItem)) return directItem;
    return (
      response?.items?.find(
        (item) => String(item.id || item.call_queue_id) === String(scheduleId)
      ) ||
      response?.items?.[0] ||
      {}
    );
  }, [response, scheduleId]);

  const callHistory =
    schedule?.call_logs ||
    schedule?.executions ||
    schedule?.execution_history ||
    schedule?.attempt_history ||
    [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 text-sm text-slate-500">
        {t("hisAIB.scheduleView.loading")}
      </div>
    );
  }

  if (!scheduleId || isError) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <p className="text-sm text-red-600">
          {t("hisAIB.scheduleView.loadFailed")}
        </p>
      </div>
    );
  }

  const handleDeleteScheduledCall = async (scheduleId) => {
    const result = await Swal.fire({
      title: t("hisAIB.scheduleView.confirmTitle"),
      text: t("hisAIB.scheduleView.confirmText"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#6B7280",
      confirmButtonText: t("hisAIB.scheduleView.confirmDelete"),
      cancelButtonText: t("common.cancel"),
    });
    if (!result.isConfirmed) return;

    try {
      await deleteScheduleCall(scheduleId).unwrap();
      await Swal.fire({
        title: t("hisAIB.scheduleView.deletedTitle"),
        text: t("hisAIB.scheduleView.deletedText"),
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      });
      router.push("/crm/dashboard/hisAI/callScheduled");
    } catch (error) {
      Swal.fire({
        title: t("hisAIB.scheduleView.deleteFailedTitle"),
        text:
          error?.data?.detail ||
          error?.data?.message ||
          t("hisAIB.scheduleView.deleteFailedText"),
        icon: "error",
      });
    }
  };
  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-6">
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <header className="flex flex-col gap-4 border-b border-slate-200 px-5 pt-0 md:px-7">
          <div className="flex gap-3 justify-between items-center">
            <p
              onClick={() => router.back()}
              className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
            >
              <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
              {t("common.back")}
            </p>
          </div>
          <div className="flex flex-col justify-between md:flex-row md:items-center mb-4">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-xl font-bold text-slate-900">
                {t("hisAIB.scheduleView.title")}
              </h1>
              {/* <StatusBadge status="TRIGGERED" /> */}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {response?.status === "pending" && (
                <button
                  type="button"
                  onClick={() => handleDeleteScheduledCall(scheduleId)}
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-red-200 px-3 text-sm font-medium text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={15} />
                  {t("hisAIB.scheduleView.cancelSchedule")}
                </button>
              )}
            </div>
          </div>
        </header>

        <div className="p-5 md:p-7 ">
          <div className="grid gap-5 lg:grid-cols-2">
            <SectionCard icon={CalendarDays} title={t("hisAIB.scheduleView.scheduleInfo")}>
              <div className="grid gap-x-8 gap-y-4 md:grid-cols-2">
                <div className="space-y-4">
                  <InfoRow
                    label={t("hisAIB.scheduleView.fields.scheduleId")}
                    value={(schedule.id || scheduleId)?.replace(/-/g, "")}
                  />
                  <InfoRow label={t("hisAIB.scheduleView.fields.status")}>
                    <StatusBadge status={response.status} />
                  </InfoRow>
                  <InfoRow label={t("hisAIB.scheduleView.fields.queueType")}>
                    <span className="rounded bg-violet-50 px-2 py-1 text-xs capitalize text-grey-600">
                      {response.queue_type
                        ? t(`hisAIB.queueType.${keySlug(response.queue_type)}`, {
                            defaultValue: displayValue(response.queue_type),
                          })
                        : displayValue(response.queue_type)}
                    </span>
                  </InfoRow>
                  <InfoRow
                    label={t("hisAIB.scheduleView.fields.attempts")}
                    value={response.attempts ?? 0}
                  />
                  <InfoRow
                    label={t("hisAIB.scheduleView.fields.scheduledAt")}
                    value={formatDateTime(response.scheduled_at, lang)}
                  />
                </div>
                <div className="space-y-4">
                  <InfoRow
                    label={t("hisAIB.scheduleView.fields.queuedAt")}
                    value={formatDateTime(response.queued_at, lang)}
                  />
                  <InfoRow
                    label={t("hisAIB.scheduleView.fields.triggeredAt")}
                    value={formatDateTime(response.triggered_at || "--", lang)}
                  />
                </div>
              </div>
            </SectionCard>

            <SectionCard icon={Bot} title={t("hisAIB.scheduleView.assistantInfo")}>
              <div className="space-y-6">
                <InfoRow
                  label={t("hisAIB.scheduleView.fields.assistantName")}
                  value={response?.assistant?.assistant_name || response.name}
                />
                <InfoRow label={t("hisAIB.scheduleView.fields.assistantType")}>
                  <span className="rounded bg-emerald-50 px-2 py-1 text-xs capitalize text-emerald-600">
                    {response?.assistant?.type
                      ? t(`hisAIB.agentType.${keySlug(response.assistant.type)}`, {
                          defaultValue: displayValue(response.assistant.type),
                        })
                      : displayValue(response?.assistant?.type)}
                  </span>
                </InfoRow>
                <InfoRow
                  label={t("hisAIB.scheduleView.fields.assistantId")}
                  value={(response.id || response.assistant_id)?.replace(
                    /-/g,
                    ""
                  )}
                />
              </div>
            </SectionCard>

            <ExecutionHistory
              callHistory={callHistory}
              className="lg:col-span-2"
            />
          </div>
        </div>
      </div>
    </main>
  );
}

function ExecutionHistory({ callHistory, className = "" }) {
  const t = useT("crm");
  const columns = getCallExecutionTable(t);
  // const { searchPagination, handleSearchChange, getPaginationProps } =
  //   useDataTablePagination();
  const searchParams = useSearchParams();
  const scheduleId = searchParams.get("id") || "";

  const {
    data: response,
    isLoading,
    isError,
  } = useGetCallScheduledQuery(
    { call_queue_id: scheduleId, page: 1, page_size: 20 },
    { skip: !scheduleId }
  );

  const tableData = useMemo(
    () =>
      response?.call_logs?.map((item) => ({
        id: item.id,
        status: item.status,
        from_number: item?.from_number,
        to_number: item?.to_number,
        duration: item?.duration_in_seconds,
        started_at: item?.started_at,
        ended_at: item?.ended_at,
      })) ?? [],
    [response]
  );
  return (
    <SectionCard
      icon={Phone}
      title={t("hisAIB.scheduleView.executionHistory")}
      className={className}
    >
      {isLoading ? (
        <TableSkeleton rowsPerPage={5} />
      ) : (
        <DataTable
          columns={columns}
          data={tableData}
          cardShow
          pageName="Agent"
          showSearchAndFilter={false}
          showGlobalSearch={false}
          // onSearchChange={handleSearchChange}
          // pagination={getPaginationProps(callScheduledList)}
        />
      )}
    </SectionCard>
  );
}
