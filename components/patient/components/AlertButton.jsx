import { forwardRef } from "react";
import { ShieldAlert, AlertTriangle } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

export const AlertButton = forwardRef(
  ({ alertCount, hasCriticalAlerts = false, onClick, className = "" }, ref) => {
    const t = useT("patient");
    return (
      <>
        <style>{`
          @keyframes alert-pulse {
            0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.5); }
            70% { box-shadow: 0 0 0 8px rgba(220, 38, 38, 0); }
            100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
          }
          .alert-pulse-ring {
            animation: alert-pulse 1.8s ease-out infinite;
          }
          @media (prefers-reduced-motion: reduce) {
            .alert-pulse-ring { animation: none; }
          }
        `}</style>

        <button
          ref={ref}
          onClick={onClick}
          type="button"
          aria-label={t("safety.alertAria", { count: alertCount })}
          className={`relative flex items-center gap-2 rounded-md border px-4 py-1.5 shadow-md
          transition-all duration-200 focus:outline-none focus:ring-2 cursor-pointer
          ${
            hasCriticalAlerts
              ? "border-red-300 bg-red-500 text-white focus:ring-red-600 alert-pulse-ring"
              : "border-amber-300 bg-amber-500 text-white focus:ring-amber-400"
          } ${className}`}
        >
          <span className="relative z-10">
            {hasCriticalAlerts ? (
              <ShieldAlert className="h-5 w-5" />
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </span>

          <span className="relative z-10 text-sm font-semibold whitespace-nowrap">
            {t("safety.alerts")}
          </span>

          <span
            className={`relative z-10 flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-xs font-bold ${
              hasCriticalAlerts ? "bg-white text-red-600" : "bg-white text-amber-600"
            }`}
          >
            {alertCount}
          </span>
        </button>
      </>
    );
  }
);

AlertButton.displayName = "AlertButton";