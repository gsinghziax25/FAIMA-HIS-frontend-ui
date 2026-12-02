"use client";

import { useT } from "@/lib/i18n/useT";

const CALL_STATUS_CONFIG = {
  initiated: { label: "Initiated", classes: "bg-blue-50 text-blue-700" },
  in_progress: {
    label: "In Progress",
    classes: "bg-cyan-50 text-cyan-700",
  },
  completed: { label: "Completed", classes: "bg-green-100 text-green-700" },
  busy: { label: "Busy", classes: "bg-orange-50 text-orange-700" },
  failed: { label: "Failed", classes: "bg-red-50 text-red-600" },
  no_answer: { label: "No Answer", classes: "bg-red-50 text-red-600" },
  cancelled: { label: "Cancelled", classes: "bg-slate-100 text-slate-600" },
  rescheduled: {
    label: "Rescheduled",
    classes: "bg-purple-50 text-purple-700",
  },
  reached_voicemail: {
    label: "Voicemail",
    classes: "bg-violet-50 text-violet-700",
  },
  pending: { label: "Pending", classes: "bg-amber-50 text-amber-700" },
  answered: { label: "Answered", classes: "bg-green-100 text-green-700" },
  success: { label: "Success", classes: "bg-green-100 text-green-700" },
  missed: { label: "Missed", classes: "bg-red-50 text-red-600" },
};

export const normalizeCallStatus = (status) =>
  String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

const formatFallbackLabel = (status) => {
  const normalizedStatus = normalizeCallStatus(status);
  if (!normalizedStatus) return "Unknown";

  return normalizedStatus
    .split("_")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

// `t` (optional) = useT("crm"): translates the label via hisAIB.callStatus.<status>;
// without it the English label is returned, as before.
export const getCallStatusDisplay = (status, t) => {
  const normalizedStatus = normalizeCallStatus(status);
  const config = CALL_STATUS_CONFIG[normalizedStatus] || {
    label: formatFallbackLabel(status),
    classes: "bg-gray-100 text-gray-600",
  };
  if (!t || !normalizedStatus) return config;
  return {
    ...config,
    label: t(`hisAIB.callStatus.${normalizedStatus}`, { defaultValue: config.label }),
  };
};

const CallStatusBadge = ({ status, className = "" }) => {
  const t = useT("crm");
  const config = getCallStatusDisplay(status, t);

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded px-2 py-0.5 text-xs font-medium ${config.classes} ${className}`}
    >
      {config.label}
    </span>
  );
};

export default CallStatusBadge;
