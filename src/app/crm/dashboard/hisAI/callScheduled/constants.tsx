import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Eye,
  MoreVertical,
  Phone,
  PhoneIncoming,
  PhoneOutgoing,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { DateCell } from "../constants";
import { Button } from "@/components/ui/button";
import i18n from "@/lib/i18n/config";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";
import { keySlug } from "@/lib/i18n/slug";

// `t` is optional so existing call sites keep working; without it the global i18n instance is used.
const resolveT = (t?: any) => t ?? i18n.getFixedT(null, "crm");

function ScheduledCallRowActions({ row, handleDeleteScheduledCall }) {
  const t = useT("crm");
  const { direction } = useDirection();

  return (
    <DropdownMenu modal={false} dir={direction}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={t("common.actions")}
          className="h-8 w-8 rounded-md hover:bg-slate-100"
        >
          <MoreVertical className="h-4 w-4 text-slate-600" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-44 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg"
      >
        <DropdownMenuItem
          asChild
          className="cursor-pointer rounded-md px-3 py-2.5 text-sm font-medium text-slate-700 outline-none focus:bg-slate-100 focus:text-slate-900"
          inset={undefined}
        >
          <Link
            href={`/crm/dashboard/hisAI/callScheduled/view?id=${row.id}`}
            className="flex w-full items-center gap-2.5"
          >
            <Eye className="h-4 w-4 text-slate-500" />
            <span> {t("hisAIB.scheduledTable.viewDetails")}</span>
          </Link>
        </DropdownMenuItem>
        {row?.status === "pending" && (
          <>
            {" "}
            <DropdownMenuSeparator className="my-1" />
            <DropdownMenuItem
              className="cursor-pointer rounded-md px-3 py-2.5 text-sm font-medium text-red-600 outline-none focus:bg-red-50 focus:text-red-600"
              onClick={() => handleDeleteScheduledCall(row.id)}
              inset={undefined}
            >
              <Trash2 className="h-4 w-4 text-red-600" />
              <span> {t("hisAIB.scheduledTable.cancelSchedule")}</span>
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export const getScheduledCallsTable = (
  handleDeleteScheduledCall,
  t?: any
) => {
  const tr = resolveT(t);
  return [
  {
    header: tr("hisAIB.scheduledTable.callId"),
    accessor: "id",
    sortable: true,
    columnSearchable: true,

    render: (row) => (
      <Link
        href={`/crm/dashboard/hisAI/callScheduled/view?id=${row.id}`}
        title={row.id || ""}
        className="text-blue-600 hover:underline cursor-pointer"
      >
        <bdi>{row.id?.split("-")[0] || "-"}</bdi>
      </Link>
    ),
  },
  {
    header: tr("hisAIB.scheduledTable.status"),
    accessor: "status",
    sortable: true,
    render: (row) => {
      const status = String(row.status || "Unknown");
      const normalizedStatus = status.toLowerCase();
      const statusClasses = {
        triggered: "bg-blue-50 text-blue-500",
        pending: "bg-amber-50 text-amber-500",
        failed: "bg-red-50 text-red-500",
        cancelled: "bg-slate-100 text-slate-600",
        canceled: "bg-slate-100 text-slate-600",
        success: "bg-emerald-50 text-emerald-600",
        completed: "bg-emerald-50 text-emerald-600",
      };

      return (
        <span
          className={`inline-flex rounded px-2 py-1 text-xs font-medium capitalize ${
            statusClasses[normalizedStatus] ?? "bg-slate-100 text-slate-600"
          }`}
        >
          {tr(`hisAIB.callStatus.${keySlug(status)}`, {
            defaultValue: status.replaceAll("_", " "),
          })}
        </span>
      );
    },
  },
  {
    header: tr("hisAIB.scheduledTable.queuedAt"),
    accessor: "queued_at",
    sortable: true,
    render: (row) => <DateCell value={row.queued_at} />,
  },
  {
    header: tr("hisAIB.scheduledTable.triggerAt"),
    accessor: "triggered_at",
    sortable: true,
    render: (row) => <DateCell value={row.triggered_at} />,
  },

  {
    header: tr("hisAIB.scheduledTable.scheduledAt"),
    accessor: "scheduled_at",
    sortable: true,
    render: (row) => <DateCell value={row.scheduled_at} />,
  },
  {
    header: tr("hisAIB.scheduledTable.type"),
    accessor: "queue_type",
    sortable: true,
    render: (row) => (
      <span className="rounded bg-slate-100 px-2 py-1 text-xs capitalize text-sky-700">
        {row.queue_type
          ? tr(`hisAIB.queueType.${keySlug(row.queue_type)}`, {
              defaultValue: row.queue_type,
            })
          : row.queue_type}
      </span>
    ),
  },
  {
    header: tr("hisAIB.scheduledTable.attempts"),
    accessor: "attempts",
    sortable: true,
  },
  {
    header: tr("hisAIB.scheduledTable.assistant"),
    accessor: "assistant_name",
    sortable: true,
    render: (row) => {
      const type = row?.assistant_name;
      const normalizedType = type?.toLowerCase() || "";

      const isInbound = normalizedType.includes("inbound");
      const isOutbound = normalizedType.includes("outbound");

      const PhoneIcon = isOutbound ? PhoneOutgoing : PhoneIncoming;

      return (
        <div className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-gray-500">
          {row?.assistant_name ? (
            <PhoneIcon
              className={`h-4 w-4 ${
                isInbound
                  ? "text-blue-500"
                  : isOutbound
                  ? "text-green-600"
                  : "text-gray-500"
              }`}
            />
          ) : null}

          <span className="capitalize">{type || "--"}</span>
        </div>
      );
    },
  },
  {
    header: tr("hisAIB.scheduledTable.action"),
    accessor: "action",
    render: (row) => (
      <ScheduledCallRowActions
        row={row}
        handleDeleteScheduledCall={handleDeleteScheduledCall}
      />
    ),
  },
  ];
};

export const getCallExecutionTable = (t?: any) => {
  const tr = resolveT(t);
  return [
  {
    header: tr("hisAIB.executionTable.callId"),
    accessor: "id",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <Link
        href={`/crm/dashboard/hisAI/logs/view/${row.id}`}
        className="text-blue-600 hover:underline cursor-pointer"
        title={row.id}
      >
        <bdi>{row.id?.split("-")[0] || "-"}</bdi>
      </Link>
    ),
  },
  {
    header: tr("hisAIB.executionTable.status"),
    accessor: "status",
    sortable: true,
    render: (row) => {
      const status = String(row.status || "Unknown");
      const normalizedStatus = status.toLowerCase();
      const colorClasses =
        normalizedStatus === "completed" || normalizedStatus === "success"
          ? "bg-emerald-50 text-emerald-600"
          : normalizedStatus === "failed"
          ? "bg-red-50 text-red-500"
          : normalizedStatus === "pending"
          ? "bg-amber-50 text-amber-600"
          : "bg-blue-50 text-blue-600";

      return (
        <span
          className={`inline-flex rounded px-2 py-1 text-[11px] font-semibold uppercase ${colorClasses}`}
        >
          {tr(`hisAIB.callStatus.${keySlug(status)}`, {
            defaultValue: status.replaceAll("_", " "),
          })}
        </span>
      );
    },
  },
  {
    header: tr("hisAIB.executionTable.from"),
    accessor: "from_number",
    sortable: true,
    render: (row) => <bdi>{row.from_number}</bdi>,
    // render: (row) => <DateCell value={row.queued_at} />,
  },
  {
    header: tr("hisAIB.executionTable.to"),
    accessor: "to_number",
    sortable: true,
    render: (row) => <bdi>{row.to_number}</bdi>,
    // render: (row) => <DateCell value={row.queued_at} />,
  },
  {
    header: tr("hisAIB.executionTable.startedAt"),
    accessor: "started_at",
    sortable: true,
    render: (row) => <bdi>{row.started_at}</bdi>,
    // render: (row) => <DateCell value={row.queued_at} />,
  },
  {
    header: tr("hisAIB.executionTable.endedAt"),
    accessor: "ended_at",
    sortable: true,
    render: (row) => <bdi>{row.ended_at}</bdi>,
    // render: (row) => <DateCell value={row.queued_at} />,
  },
  {
    header: tr("hisAIB.executionTable.duration"),
    accessor: "duration",
    sortable: true,
    render: (row) => {
      const duration =
        row.duration === undefined ||
        row.duration === null ||
        row.duration === ""
          ? null
          : row.duration;

      return (
        <div className="inline-flex items-center gap-2 whitespace-nowrap text-slate-600">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50">
            <Phone className="h-3.5 w-3.5 text-emerald-500" />
          </span>
          <span>
            {duration === null ? (
              "—"
            ) : (
              <bdi>{tr("hisAIB.duration.sec", { n: duration })}</bdi>
            )}
          </span>
        </div>
      );
    },
  },
];
};
