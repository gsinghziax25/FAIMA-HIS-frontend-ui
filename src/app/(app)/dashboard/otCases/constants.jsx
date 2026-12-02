import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { formatDateTime } from "./[id]/shared";

// Optional-`t` helper (t = useT("ot")): falls back to the English text when no `t` is given,
// so callers that have not been converted keep working.
const tr = (t, key, fallback, opts) =>
  t ? t(`otConstants.${key}`, { defaultValue: fallback, ...opts }) : fallback;

export const PRIORITY_OPTIONS = [
  { label: "Elective", value: "Elective" },
  { label: "Urgent", value: "Urgent" },
  { label: "Emergency", value: "Emergency" },
];

// Translated label for a case status / urgency value (value itself stays English).
export const statusLabel = (t, status) =>
  status ? tr(t, `status.${keySlug(status)}`, String(status)) : "-";
export const priorityLabel = (t, priority) =>
  priority ? tr(t, `priority.${keySlug(priority)}`, String(priority)) : "-";

// Same array with translated labels; values unchanged.
export const getPriorityOptions = (t) =>
  PRIORITY_OPTIONS.map((o) => ({ ...o, label: priorityLabel(t, o.value) }));

const STATUS_STYLES = {
  Scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  InProgress: "bg-orange-50 text-orange-700 border-orange-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

export const StatusBadge = ({ status }) => {
  const t = useT("ot");
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-600 border-gray-300"
      }`}
    >
      {statusLabel(t, status)}
    </span>
  );
};

const PRIORITY_STYLES = {
  Elective: "bg-gray-100 text-gray-600 border-gray-300",
  Urgent: "bg-amber-50 text-amber-700 border-amber-200",
  Emergency: "bg-red-50 text-red-700 border-red-200",
};

export const PriorityBadge = ({ priority }) => {
  const t = useT("ot");
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        PRIORITY_STYLES[priority] || "bg-gray-100 text-gray-600 border-gray-300"
      }`}
    >
      {priorityLabel(t, priority)}
    </span>
  );
};

// t = useT("ot") (optional; English fallback)
export const getOTCaseTable = (router, onStart, onComplete, onCancel, t) => [
  {
    header: tr(t, "columns.caseNumber", "Case #"),
    accessor: "caseNumber",
    sortable: true,
    columnSearchable: true,
    render: (row) => <div className="text-sm leading-5 font-medium">{row?.caseNumber ? <bdi>{row.caseNumber}</bdi> : "-"}</div>,
  },
  {
    header: tr(t, "columns.patient", "Patient"),
    accessor: "patientName",
    columnSearchable: true,
    render: (row) => (
      <div className="text-sm leading-5">
        <div className="font-medium">{row?.patientName || "-"}</div>
        {row?.patientNameArabic && (
          <div dir="rtl" className="text-xs text-gray-500 text-start">
            {row.patientNameArabic}
          </div>
        )}
        {row?.patientMRN && <div className="text-xs text-gray-500">{tr(t, "columns.mrn", "MRN")}: <bdi>{row.patientMRN}</bdi></div>}
      </div>
    ),
  },
  {
    header: tr(t, "columns.procedure", "Procedure"),
    accessor: "procedureName",
    render: (row) => <div className="max-w-60 text-sm leading-5">{row?.procedureName || "-"}</div>,
  },
  {
    header: tr(t, "columns.theatre", "Theatre"),
    accessor: "theatreName",
    render: (row) => <div className="text-sm leading-5">{row?.theatreName || "-"}</div>,
  },
  {
    header: tr(t, "columns.surgeon", "Surgeon"),
    accessor: "surgeonName",
    render: (row) => <div className="text-sm leading-5">{row?.surgeonName || "-"}</div>,
  },
  {
    header: tr(t, "columns.scheduled", "Scheduled"),
    accessor: "scheduledDate",
    sortable: true,
    render: (row) => <div className="text-sm leading-5"><bdi>{formatDateTime(row?.scheduledDate)}</bdi></div>,
  },
  {
    header: tr(t, "columns.priority", "Priority"),
    accessor: "priority",
    render: (row) => <PriorityBadge priority={row?.priority} />,
  },
  {
    header: tr(t, "columns.status", "Status"),
    accessor: "status",
    render: (row) => <StatusBadge status={row?.status} />,
  },
  {
    header: tr(t, "columns.action", "Action"),
    accessor: "action",
    render: (row) => (
      <div className="flex gap-2 flex-wrap">
        <Button
          size="sm"
          variant="outline"
          onClick={() => router.push(`/dashboard/otCases/${row.id}`)}
        >
          {tr(t, "actions.view", "View")}
        </Button>
        {row?.status === "Scheduled" && (
          <>
            <Button size="sm" variant="primary" onClick={() => onStart(row)}>
              {tr(t, "actions.start", "Start")}
            </Button>
            <Button size="sm" variant="dangerOutline" onClick={() => onCancel(row)}>
              {tr(t, "actions.cancel", "Cancel")}
            </Button>
          </>
        )}
        {row?.status === "InProgress" && (
          <Button size="sm" variant="primary" onClick={() => onComplete(row)}>
            {tr(t, "actions.complete", "Complete")}
          </Button>
        )}
      </div>
    ),
  },
];

export const getOTCaseForm = ({
  loadPatients,
  loadTheatres,
  loadProcedures,
  loadSurgeons,
  loadAssistantSurgeons,
  loadAnesthesiologists,
  loadScrubNurses,
  loadCirculatingNurses,
  onPatientChange,
  patientLabel,
  t, // optional: useT("ot"); English fallback
}) => [
  {
    name: "patientId",
    label: tr(t, "form.patient", "Patient"),
    type: "asyncSelect",
    loadOptions: loadPatients,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) =>
      p?.mrnNumber ? `${p.patientName} (${p.mrnNumber})` : p.patientName || patientLabel,
    required: true,
    gridCols: 1,
    onChange: onPatientChange,
  },
  {
    name: "procedureId",
    label: tr(t, "form.procedure", "Surgical Procedure"),
    type: "asyncSelect",
    loadOptions: loadProcedures,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => `${p.serviceName}${p.serviceCode ? ` (${p.serviceCode})` : ""}`,
    required: true,
    gridCols: 1,
  },
  {
    name: "theatreId",
    label: tr(t, "form.theatre", "Theatre"),
    type: "asyncSelect",
    loadOptions: loadTheatres,
    getOptionValue: (t) => t.id,
    getOptionLabel: (t) => `${t.theatreName}${t.theatreCode ? ` (${t.theatreCode})` : ""}`,
    required: true,
    gridCols: 1,
  },
  {
    name: "priority",
    label: tr(t, "form.priority", "Priority"),
    type: "select",
    options: getPriorityOptions(t),
    required: true,
    gridCols: 1,
  },
  {
    name: "scheduledDate",
    label: tr(t, "form.scheduledDate", "Scheduled Date & Time"),
    type: "datetime",
    required: true,
    gridCols: 1,
  },
  {
    name: "estimatedDurationMinutes",
    label: tr(t, "form.duration", "Estimated Duration (minutes)"),
    type: "number",
    gridCols: 1,
  },
  {
    name: "surgeonId",
    label: tr(t, "form.surgeon", "Surgeon"),
    type: "asyncSelect",
    loadOptions: loadSurgeons,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.providerName,
    required: true,
    gridCols: 1,
  },
  {
    name: "assistantSurgeonId",
    label: tr(t, "form.assistantSurgeon", "Assistant Surgeon"),
    type: "asyncSelect",
    loadOptions: loadAssistantSurgeons,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.providerName,
    gridCols: 1,
  },
  {
    name: "anesthesiologistId",
    label: tr(t, "form.anesthesiologist", "Anesthesiologist"),
    type: "asyncSelect",
    loadOptions: loadAnesthesiologists,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.providerName,
    gridCols: 1,
  },
  {
    name: "scrubNurseId",
    label: tr(t, "form.scrubNurse", "Scrub Nurse"),
    type: "asyncSelect",
    loadOptions: loadScrubNurses,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.providerName,
    gridCols: 1,
  },
  {
    name: "circulatingNurseId",
    label: tr(t, "form.circulatingNurse", "Circulating Nurse"),
    type: "asyncSelect",
    loadOptions: loadCirculatingNurses,
    getOptionValue: (p) => p.id,
    getOptionLabel: (p) => p.providerName,
    gridCols: 1,
  },
  {
    name: "notes",
    label: tr(t, "form.notes", "Notes"),
    type: "textarea",
    gridCols: 2,
  },
];
