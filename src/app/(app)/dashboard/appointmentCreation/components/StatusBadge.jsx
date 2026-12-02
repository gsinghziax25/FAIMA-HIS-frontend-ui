import React from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const statusClasses = {
  Confirmed: "bg-green-100 text-green-700 border border-green-700",
  Scheduled: "bg-blue-100 text-blue-700 border border-blue-700",
  "Checked In": "bg-teal-100 text-teal-700 border border-teal-700",
  "In Progress": "bg-purple-100 text-purple-700 border border-purple-700",
  Completed: "bg-green-700 text-gray-100",
  Rescheduled: "bg-orange-100 text-orange-700 border border-orange-700",
  Cancelled: "bg-red-100 text-red-700 border border-red-700",
  "No Show": "bg-gray-400 text-gray-50 ",

  // OPD_OPVisit / OPD_Queue statuses (Patient Visit Journey) — additive only,
  // does not affect any existing key above.
  "Vitals Recorded": "bg-teal-100 text-teal-700 border border-teal-700",
  Triaged: "bg-cyan-100 text-cyan-700 border border-cyan-700",
  Roomed: "bg-indigo-100 text-indigo-700 border border-indigo-700",
  "On Hold": "bg-amber-100 text-amber-700 border border-amber-700",
  "In Consultation": "bg-purple-100 text-purple-700 border border-purple-700",
  "Consultation Completed": "bg-green-100 text-green-700 border border-green-700",
  "Left Without Being Seen": "bg-red-100 text-red-700 border border-red-700",
  "Left Before Completion": "bg-red-100 text-red-700 border border-red-700",

  //  Scheduled: "bg-blue-50 text-blue-700 border border-blue-200",
  // Confirmed: "bg-green-50 text-green-700 border border-green-200",
  // "Checked In": "bg-teal-50 text-teal-700 border border-teal-200",
  // "In Progress": "bg-amber-50 text-amber-700 border border-amber-200",
  // Completed: "bg-emerald-50 text-emerald-700 border border-emerald-200",
  // Cancelled: "bg-red-50 text-red-700 border border-red-200",
  // Rescheduled: "bg-purple-50 text-purple-700 border border-purple-200",
  // "No Show": "bg-gray-50 text-gray-700 border border-gray-300",
};

const StatusBadge = ({ status }) => {
  const t = useT("appointment");
  const className =
    statusClasses[status] ||
    "bg-yellow-100 text-yellow-700 border border-yellow-700";

  return (
    <span
      className={`px-3 py-1.5 text-xs font-medium rounded-full ${className}`}
    >
      {status ? t(`status.${keySlug(status)}`, { defaultValue: status }) : status}
    </span>
  );
};

export default StatusBadge;