"use client";

/**
 * ConsentStatusBadge - compact patient-level consent status chip for the patient list and profile.
 *
 * Props
 *   status  "Complete" | "Pending" | "Withdrawn" | "Granted" | "Declined" | "NotGiven" | "EmergencyException"
 *           (the first three are the patient rollup; the rest are per-consent-type states). Unknown/empty -> "Pending".
 *   size?   "sm" (default) | "md"
 */

import { CheckCircle2, Clock, ShieldOff, XCircle, AlertTriangle } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

const STYLES = {
  Complete: { cls: "bg-green-50 text-green-700 border-green-200", Icon: CheckCircle2 },
  Granted: { cls: "bg-green-50 text-green-700 border-green-200", Icon: CheckCircle2 },
  Pending: { cls: "bg-amber-50 text-amber-700 border-amber-200", Icon: Clock },
  NotGiven: { cls: "bg-gray-50 text-gray-600 border-gray-200", Icon: Clock },
  Declined: { cls: "bg-gray-100 text-gray-700 border-gray-300", Icon: XCircle },
  EmergencyException: { cls: "bg-orange-50 text-orange-700 border-orange-200", Icon: AlertTriangle },
  Withdrawn: { cls: "bg-red-50 text-red-700 border-red-200", Icon: ShieldOff },
};

export default function ConsentStatusBadge({ status, size = "sm" }) {
  const t = useT("patient");
  const key = STYLES[status] ? status : "Pending";
  const { cls, Icon } = STYLES[key];
  const pad = size === "md" ? "px-3 py-1 text-sm" : "px-2 py-0.5 text-xs";
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border font-medium ${pad} ${cls}`}>
      <Icon size={size === "md" ? 14 : 12} aria-hidden="true" />
      {t(`registration.consent.status.${key}`)}
    </span>
  );
}
