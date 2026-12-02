import {
  CheckCircle,
  Clock3,
  FileSearch,
  ShieldAlert,
  Stethoscope,
  UserCheck,
  UserRoundX,
  Users,
  XCircle,
} from "lucide-react";

// `t` is the `dashboard` module translator. Without it (legacy callers) the English
// default is used, so the legacy `appointmentColumns` / `queueColumns` exports below keep
// working unchanged; translated callers use getAppointmentColumns(t) / getQueueColumns(t) /
// getDashboardCards(todayStats, t).
const L = (t, key, en) =>
  t ? t(`dashboardComponentsC.doctorConstants.${key}`) : en;

const renderPatientName = (row) => (
  <div>
    <div>{row?.patientName}</div>
    {row?.patientNameArabic && (
      <div dir="rtl" className="text-xs text-gray-500 text-start">
        {row.patientNameArabic}
      </div>
    )}
  </div>
);

export const getAppointmentColumns = (t) => [
  { header: L(t, "cols.appointmentNo", "Appointment No"), accessor: "appointmentNo" },
  { header: L(t, "cols.patientName", "Patient Name"), accessor: "patientName", render: renderPatientName },
  { header: L(t, "cols.scheduledTime", "Scheduled Time"), accessor: "scheduledTime" },
  { header: L(t, "cols.reason", "Reason"), accessor: "reason" },
  { header: L(t, "cols.status", "Status"), accessor: "status" },
  { header: L(t, "cols.firstVisit", "First Visit"), accessor: "isFirstVisit" },
];

export const getQueueColumns = (t) => [
  { header: L(t, "cols.tokenNo", "Token No"), accessor: "tokenNumber" },
  { header: L(t, "cols.patientName", "Patient Name"), accessor: "patientName", render: renderPatientName },
  { header: L(t, "cols.checkInTime", "Check In Time"), accessor: "checkInTime" },
  { header: L(t, "cols.status", "Status"), accessor: "status" },
  { header: L(t, "cols.priority", "Priority"), accessor: "priority" },
  { header: L(t, "cols.chiefComplaint", "Chief Complaint"), accessor: "chiefComplaint" },
  { header: L(t, "cols.waitTime", "Wait Time"), accessor: "waitTime" },
  {
    // `key` is a stable id: consumers must not match this column by its (translated) header.
    key: "call",
    header: L(t, "cols.call", "Call"),
    accessor: "tokenNumber",
    render: (row) => {
      console.log(row, "rowas");
      return (
        <button
          // eslint-disable-next-line no-undef
          onClick={() => handleCallClick(row)}
          className="px-3 py-1 bg-blue-600 text-white rounded-md text-sm hover:bg-blue-700"
        >
          {L(t, "cols.call", "Call")}
        </button>
      );
    },
  },
];

// Legacy English exports (unchanged shape) for callers that have not moved to the t-aware factories.
export const appointmentColumns = getAppointmentColumns();
export const queueColumns = getQueueColumns();

export const getDashboardCards = (todayStats, t) => [
  {
    title: L(t, "cards.totalAppointments", "Total Appointments"),
    value: todayStats.totalAppointments ?? 0,
    icon: Users,
    color: "bg-blue-500",
    border: "border-r-blue-500",
  },
  {
    title: L(t, "cards.inProgress", "In Progress"),
    value: todayStats.inProgress ?? 0,
    icon: Clock3,
    color: "bg-amber-400",
    border: "border-r-amber-400",
  },
  {
    title: L(t, "cards.waiting", "Waiting"),
    value: todayStats.waiting ?? 0,
    icon: Stethoscope,
    color: "bg-orange-500",
    border: "border-r-orange-500",
  },
  {
    title: L(t, "cards.completed", "Completed"),
    value: todayStats.completed ?? 0,
    icon: CheckCircle,
    color: "bg-green-600",
    border: "border-r-green-600",
  },
  {
    title: L(t, "cards.noShow", "No Show"),
    value: todayStats.noShow ?? 0,
    icon: UserRoundX,
    color: "bg-orange-600",
    border: "border-r-blue-500",
  },
  {
    title: L(t, "cards.cancelled", "Cancelled"),
    value: todayStats.cancelled ?? 0,
    icon: XCircle,
    color: "bg-red-600",
    border: "border-r-red-500",
  },
];

export const tasks = [
  {
    title: "Call Mr. Suresh Rao re: BP medication",
    meta: "Follow-Up - Today",
    icon: UserCheck,
  },
  {
    title: "Review LFT for Pooja Joshi",
    meta: "Investigation - Today",
    icon: FileSearch,
  },
  {
    title: "Abnormal Troponin - Rohan Verma",
    meta: "Critical - Now",
    icon: ShieldAlert,
  },
  {
    title: "Telehealth check-in: Ayesha Khan",
    meta: "Follow-Up - Tomorrow",
    icon: UserCheck,
  },
];
