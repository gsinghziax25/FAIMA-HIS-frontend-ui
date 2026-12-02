"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";

const CriticalAlertModal = ({
  open,
  alerts = [],
  onClose,
  onAcknowledge,
}) => {
  const t = useT("opd");

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/60">
      <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full mx-4 overflow-hidden">
        <div className="bg-red-600 text-white px-6 py-4">
          <h2 className="text-xl font-bold">
            🚨 {t("triage.critical.title")}
          </h2>
        </div>

        <div className="p-6 space-y-3 min-h-60 max-h-96 overflow-y-auto">
          {alerts.map((alert) => (
            <div
              key={alert.id ?? alert.vitalType}
              className="flex items-start justify-between gap-4 border border-red-200 rounded-lg p-3 bg-red-50"
            >
              <div>
                <p className="font-semibold text-red-800">
                  {alert.vitalType}
                </p>

                <p className="text-sm text-red-700">
                  {alert.message}
                </p>

                <span className="inline-block mt-1 text-xs bg-red-600 text-white px-2 py-0.5 rounded-full">
                  {alert.alertSeverity ?? t("triage.critical.defaultSeverity")}
                </span>
              </div>

              {alert.id && (
                <button
                  onClick={() => onAcknowledge(alert.id)}
                  className="shrink-0 text-sm font-medium text-red-700 border border-red-400 rounded px-3 py-1 hover:bg-red-100"
                >
                  {t("triage.critical.acknowledge")}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="px-6 pb-5 flex justify-end">
          <Button variant="danger" onClick={onClose}>
            {t("triage.critical.closeContinue")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CriticalAlertModal;