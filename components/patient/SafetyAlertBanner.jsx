"use client";

import React from "react";
import { AlertOctagon, AlertTriangle, Info } from "lucide-react";
import { useGetPatientAlertsQuery } from "@/features/api/opdWorkflowApi";
import { useT } from "@/lib/i18n/useT";

const severityStyles = {
  Critical: {
    wrap: "border-red-300 bg-red-50",
    icon: "text-red-600",
    badge: "bg-red-100 text-red-700 border-red-300",
    Icon: AlertOctagon,
  },
  High: {
    wrap: "border-red-200 bg-red-50",
    icon: "text-red-600",
    badge: "bg-red-100 text-red-700 border-red-300",
    Icon: AlertOctagon,
  },
  Medium: {
    wrap: "border-amber-200 bg-amber-50",
    icon: "text-amber-600",
    badge: "bg-amber-100 text-amber-700 border-amber-300",
    Icon: AlertTriangle,
  },
  Low: {
    wrap: "border-blue-200 bg-blue-50",
    icon: "text-blue-600",
    badge: "bg-blue-100 text-blue-700 border-blue-300",
    Icon: Info,
  },
};


export default function SafetyAlertBanner({
  patientId,
  visitId,
  excludeTypes = [],
}) {
  const t = useT("patient");
  const { data: alertsResponse } = useGetPatientAlertsQuery(
    { patientId, visitId },
    { skip: !patientId }
  );

  console.log("SafetyAlertBanner alertsResponse", alertsResponse);

  const alerts = (alertsResponse?.data?.alerts || []).filter(
    (a) => !excludeTypes.includes(a.alertType)
  );

  if (!patientId || alerts.length === 0) return null;

  return (
    <div className="mb-4 space-y-2">
      {alerts.map((alert, idx) => {
        const style = severityStyles[alert.severity] || severityStyles.Medium;
        const AlertIcon = style.Icon;

        return (
          <div
            key={idx}
            className={`flex items-start gap-3 rounded-lg border p-3 ${style.wrap}`}
          >
            <AlertIcon className={`mt-0.5 h-5 w-5 shrink-0 ${style.icon}`} />

            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-gray-800">
                  {alert.title}
                </span>
                <span
                  className={`rounded-md border px-1.5 py-0.5 text-xs font-medium ${style.badge}`}
                >
                  {t(`safety.severity.${alert.severity}`, { defaultValue: alert.severity })}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-gray-600">
                {alert.description}
              </p>
              {alert.recommendedAction && (
                <p className="mt-0.5 text-xs text-gray-500">
                  {t("safety.recommended")} {alert.recommendedAction}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
