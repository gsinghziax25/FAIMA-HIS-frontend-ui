import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Ellipsis,
  Eye,
  MoreVertical,
  Pencil,
  PhoneIncoming,
  PhoneOutgoing,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { DateCell } from "../constants";
import CallStatusBadge from "@/components/reuseableComponents/CallStatusBadge";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";

function CallLogRowActions({ row, handleDeleteCallLogs }) {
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
        >
          <Link
            href={`/crm/dashboard/hisAI/logs/view/${row.id}`}
            className="flex w-full items-center gap-2.5"
          >
            <Eye className="h-4 w-4 text-slate-500" />
            <span>{t("hisAIB.logsTable.viewCallLog")}</span>
          </Link>
        </DropdownMenuItem>

        <DropdownMenuSeparator className="my-1" />

        <DropdownMenuItem
          className="cursor-pointer rounded-md px-3 py-2.5 text-sm font-medium text-red-600 outline-none focus:bg-red-50 focus:text-red-600"
          onClick={() => handleDeleteCallLogs(row.id)}
        >
          <Trash2 className="h-4 w-4 text-red-600" />
          <span>{t("common.delete")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// `t` is the "crm" module translator (useT("crm")) from the calling component.
export const getCallLogsTable = (handleDeleteCallLogs, t) => [
  {
    header: t("hisAIB.logsTable.callId"),
    accessor: "id",
    sortable: true,
    columnSearchable: true,

    render: (row) => (
      <Link
        href={`/crm/dashboard/hisAI/logs/view/${row.id}`}
        title={row.id || ""}
        className="text-blue-600 hover:underline cursor-pointer"
      >
        <bdi>{row.id?.split("-")[0] || "-"}</bdi>
      </Link>
    ),
  },
  {
    header: t("hisAIB.logsTable.date"),
    accessor: "date",
    sortable: true,
    columnSearchable: true,
    render: (row) => <DateCell value={row.date} />,
  },
  {
    header: t("hisAIB.logsTable.agent"),
    accessor: "agent",
    sortable: true,
    columnSearchable: true,
    render: (row) => {
      const type = row.type || "Unknown";
      const normalizedType = type.toLowerCase();
      const isInbound = normalizedType.includes("inbound");
      const isOutbound = normalizedType.includes("outbound");
      const PhoneIcon = isOutbound ? PhoneOutgoing : PhoneIncoming;

      return (
        <div className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-gray-500">
          <PhoneIcon
            className={`h-4 w-4 ${
              isInbound
                ? "text-blue-500"
                : isOutbound
                ? "text-green-600"
                : "text-gray-500"
            }`}
          />
          <span className="capitalize">{row.agent}</span>
        </div>
      );
    },
  },

  {
    header: t("hisAIB.logsTable.callStatus"),
    accessor: "status",
    sortable: true,
    columnSearchable: true,
    render: (row) => <CallStatusBadge status={row.status} />,
  },
  {
    header: t("hisAIB.logsTable.fromTo"),
    accessor: "from_number",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="flex items-center gap-2 whitespace-nowrap">
        <span
          className="text-sm font-medium text-slate-900"
          title={row?.from_number}
        >
          <bdi>{row?.from_number || "-"}</bdi>
        </span>

        <span className="inline-block text-sm font-medium text-slate-400 rtl:-scale-x-100">
          →
        </span>

        <span
          className="text-sm font-medium text-slate-900"
          title={row?.to_number}
        >
          <bdi>{row?.to_number || "-"}</bdi>
        </span>
      </div>
    ),
  },

  {
    header: t("hisAIB.logsTable.duration"),
    accessor: "duration",
    sortable: true,
    columnSearchable: true,
    render: (row) => <bdi>{row.duration}</bdi>,
  },
  {
    header: t("hisAIB.logsTable.action"),
    accessor: "action",
    render: (row) => (
      <CallLogRowActions row={row} handleDeleteCallLogs={handleDeleteCallLogs} />
    ),
  },
];

export const formatDuration = (durationInSeconds, t) => {
  const totalSeconds = Math.max(0, Math.floor(Number(durationInSeconds) || 0));

  if (totalSeconds < 60) {
    return t("hisAIB.duration.sec", { n: totalSeconds });
  }

  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return seconds
    ? t("hisAIB.duration.minSec", { min: minutes, sec: seconds })
    : t("hisAIB.duration.min", { n: minutes });
};

export const formatApiDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export const callStatusOptions = [
  { label: "Initiated", value: "INITIATED" },
  { label: "In Progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Busy", value: "BUSY" },
  { label: "Failed", value: "FAILED" },
  { label: "No Answer", value: "NO_ANSWER" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "Rescheduled", value: "RESCHEDULED" },
  { label: "Voicemail", value: "REACHED_VOICEMAIL" },
  { label: "Pending", value: "PENDING" },
];

export const CALL_TYPE_OPTIONS = [
  { label: "Inbound", value: "inbound" },
  { label: "Outbound", value: "outbound" },
];

export const INITIAL_DATE_RANGE = {
  from: "",
  to: "",
  fromTime: "",
  toTime: "",
};
