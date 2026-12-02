import {
  CalendarCheck,
  Clock3,
  Copy,
  Percent,
  Phone,
  PhoneCall,
  Play,
} from "lucide-react";

export const callRecordingTranscriptColumns = ({
  setSelectedCallId,
  activeCallId,
  t,
}) => [
  {
    header: t("hisAIB.logsTable.callId"),
    accessor: "id",
    sortable: true,
    render: (row) =>
      row.id ? (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCallId(row.id)}
            title={row.id}
            aria-pressed={activeCallId === row.id}
            className="cursor-pointer font-medium text-[#40566c] underline underline-offset-2"
          >
            <bdi>{row.id.split("-")[0]}</bdi>
          </button>
          <button
            type="button"
            title="Copy call ID"
            aria-label="Copy call ID"
            onClick={() =>
              navigator.clipboard?.writeText(row.id).catch(() => {})
            }
            className="rounded-md bg-[#40566c]/5 p-1 text-[#40566c] hover:bg-[#40566c]/10"
          >
            <Copy className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        "—"
      ),
  },
  {
    header: "From",
    accessor: "from_number",
    sortable: true,
    render: (row) => (
      <bdi className="font-medium text-slate-900">{row.from_number}</bdi>
    ),
  },
  {
    header: "To",
    accessor: "to_number",
    sortable: true,
    render: (row) => (
      <bdi className="font-medium text-slate-900">{row.to_number}</bdi>
    ),
  },
  {
    header: t("hisAIB.logsTable.duration"),
    accessor: "duration",
    render: (row) => (
      <span className="inline-flex items-center gap-2 whitespace-nowrap">
        <Clock3 className="h-4 w-4 text-[#40566c]" />
        <bdi>{row.duration}</bdi>
      </span>
    ),
  },
  {
    header: "",
    accessor: "preview",
    render: (row) => (
      <button
        type="button"
        onClick={() => setSelectedCallId(row.id)}
        aria-label={`Open recording ${row.id}`}
        aria-pressed={activeCallId === row.id}
        className={`grid h-9 w-9 cursor-pointer place-items-center rounded-full transition-colors ${
          activeCallId === row.id
            ? "bg-[#40566c] text-white shadow-sm"
            : "bg-[#40566c]/5 text-[#40566c] hover:bg-[#40566c]/15"
        }`}
      >
        <Play className="h-4 w-4 fill-current" />
      </button>
    ),
  },
];

export const pct = (a, b) => (b ? ((a / b) * 100).toFixed(1) : "0.0") + "%";
const formatCount = (v) => (v == null ? "—" : Number(v).toLocaleString());

export const formatDuration = (totalSeconds) => {
  if (totalSeconds == null) return "—";
  const s = Math.max(0, Math.round(Number(totalSeconds) || 0));
  return `${Math.floor(s / 60)}m ${s % 60}s`;
};

export const STAT_CARDS = [
  {
    label: "Total Calls",
    icon: Phone,
    tone: "blue",
    getValue: (s) => formatCount(s?.total_calls),
  },
  {
    label: "Answered Calls",
    icon: PhoneCall,
    tone: "green",
    getValue: (s) => formatCount(s?.answered),
  },
  {
    label: "Appointments Booked",
    icon: CalendarCheck,
    tone: "purple",
    getValue: (s) => formatCount(s?.appointments_booked),
  },
  {
    label: "Conversion Percentage",
    icon: Percent,
    tone: "orange",
    getValue: (s) => `${s?.conversion_percentage ?? 0}%`,
  },
  {
    label: "Avg. Call Duration",
    icon: Clock3,
    tone: "teal",
    getValue: (s) => s?.avg_call_duration_seconds,
  },
];

export const SPECIALITY_COLUMNS = [
  { header: "Speciality", accessor: "speciality_name" },
  { header: "Total Calls", accessor: "total_calls" },
  { header: "Answered", accessor: "answered" },
  {
    header: "Appointments",
    accessor: "appointments_booked",
    render: (row) => (
      <span className="font-medium text-primary">
        {row.appointments_booked}
      </span>
    ),
  },
  {
    header: "Conversion",
    accessor: "conversion_rate",
    render: (row) => (
      <span className="font-medium text-emerald-600">
        {Number(row.conversion_rate ?? 0).toFixed(1)}%
      </span>
    ),
  },
];

export const TONES = {
  blue: { box: "bg-[#f2f7ff]", icon: "bg-[#dbe8ff] text-blue-600" },
  green: { box: "bg-[#f1fbf5]", icon: "bg-[#d5f3e2] text-[#15935a]" },
  purple: { box: "bg-[#f6f3ff]", icon: "bg-[#e4dcff] text-[#7048e8]" },
  orange: { box: "bg-[#fff6f0]", icon: "bg-[#ffe1cf] text-[#e8590c]" },
  teal: { box: "bg-[#f0fbfb]", icon: "bg-[#cdf1f0] text-[#0c8f8f]" },
};
