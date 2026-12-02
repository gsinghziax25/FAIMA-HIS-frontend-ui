"use client";

import * as React from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Clock3,
  ShieldAlert,
  X,
} from "lucide-react";

// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
//   DialogDescription,
//   DialogClose,
// } from "@/components/ui/dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,  DialogClose } from "../ui/Dialog";

import { cn } from "@/lib/utils";
import { useGetPatientAlertsQuery } from "@/features/api/opdWorkflowApi";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

/**
 * Shared data hook. Call this in the parent to render your own trigger
 * button (badge count, critical styling, etc). RTK Query caches by
 * {patientId, visitId}, so calling it here AND inside <SafetyAlertDialog>
 * does not trigger a duplicate network request.
 */
export function useSafetyAlerts({ patientId, visitId, excludeTypes = [] }) {
  const {
    data: alertsResponse,
    isLoading,
    isFetching,
  } = useGetPatientAlertsQuery({ patientId, visitId }, { skip: !patientId });

  const alerts = React.useMemo(() => {
    const apiAlerts = alertsResponse?.data?.alerts ?? [];
    const filtered = excludeTypes?.length
      ? apiAlerts.filter((a) => !new Set(excludeTypes).has(a.alertType))
      : apiAlerts;

    return [...filtered].sort(
      (a, b) =>
        getSeverityConfig(a.severity).rank - getSeverityConfig(b.severity).rank
    );
  }, [alertsResponse, excludeTypes]);

  const alertCount = alerts.length;
  const hasCriticalAlerts =
    alertsResponse?.data?.hasCriticalAlerts ||
    alerts.some((a) => ["Critical", "LifeThreatening"].includes(a.severity));

  return { alerts, alertCount, hasCriticalAlerts, isLoading, isFetching };
}

const SEVERITY_CONFIG = {
  LifeThreatening: {
    label: "Life Threatening",
    rank: 0,
    className:
      "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
    badgeClassName: "bg-red-600 text-white",
    iconClassName: "text-red-600",
  },
  Critical: {
    label: "Critical",
    rank: 1,
    className:
      "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300",
    badgeClassName: "bg-red-600 text-white",
    iconClassName: "text-red-600",
  },
  Severe: {
    label: "Severe",
    rank: 2,
    className:
      "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-300",
    badgeClassName: "bg-orange-500 text-white",
    iconClassName: "text-orange-500",
  },
  High: {
    label: "High",
    rank: 3,
    className:
      "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950/40 dark:text-orange-300",
    badgeClassName: "bg-orange-500 text-white",
    iconClassName: "text-orange-500",
  },
  Moderate: {
    label: "Moderate",
    rank: 4,
    className:
      "border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-900 dark:bg-yellow-950/40 dark:text-yellow-300",
    badgeClassName: "bg-yellow-500 text-white",
    iconClassName: "text-yellow-600",
  },
  Mild: {
    label: "Mild",
    rank: 5,
    className:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300",
    badgeClassName: "bg-blue-500 text-white",
    iconClassName: "text-blue-600",
  },
};

const DEFAULT_SEVERITY_CONFIG = {
  label: "Warning",
  rank: 99,
  className:
    "border-yellow-200 bg-yellow-50 text-yellow-800 dark:border-yellow-900 dark:bg-yellow-950/40 dark:text-yellow-300",
  badgeClassName: "bg-yellow-500 text-white",
  iconClassName: "text-yellow-600",
};

function getSeverityConfig(severity) {
  return SEVERITY_CONFIG[severity] || DEFAULT_SEVERITY_CONFIG;
}

function formatAlertDate(date, lang = "en") {
  if (!date) return "";
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "ar" ? dateLocale("ar") : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(parsedDate);
}

function AlertItem({ alert }) {
  const t = useT("patient");
  const { lang } = useLocaleFormat();
  const [expanded, setExpanded] = React.useState(false);
  const severityConfig = getSeverityConfig(alert.severity);
  const hasMore = Boolean(alert.recommendedAction || alert.alertedAt);

  return (
    <div
      className={cn(
        "rounded-lg border p-3 transition-colors",
        severityConfig.className
      )}
    >
      <div className="flex items-start gap-3">
        <AlertTriangle
          className={cn(
            "mt-0.5 h-4 w-4 shrink-0",
            severityConfig.iconClassName
          )}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide",
                severityConfig.badgeClassName
              )}
            >
              {t(`safety.severity.${alert.severity}`, {
                defaultValue: severityConfig.label,
              })}
            </span>
            {alert.alertType && (
              <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-medium text-current dark:bg-black/20">
                {t(`safety.alertType.${keySlug(alert.alertType)}`, {
                  defaultValue: alert.alertType,
                })}
              </span>
            )}
          </div>

          <h4 className="mt-2 text-sm font-semibold leading-5">
            {alert.title}
          </h4>

          <p
            className={cn(
              "mt-1 text-xs leading-5 opacity-80",
              !expanded && "line-clamp-2"
            )}
          >
            {alert.description}
          </p>

          {expanded && alert.recommendedAction && (
            <div className="mt-3 rounded-md bg-white/60 p-2.5 text-xs dark:bg-black/20">
              <span className="font-semibold">{t("safety.recommendedAction")} </span>
              {alert.recommendedAction}
            </div>
          )}

          {expanded && alert.alertedAt && (
            <div className="mt-2 flex items-center gap-1 text-[11px] opacity-60">
              <Clock3 className="h-3 w-3" />
              <bdi>{formatAlertDate(alert.alertedAt, lang)}</bdi>
            </div>
          )}
        </div>

        {hasMore && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="shrink-0 rounded-md p-1 opacity-60 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10"
            aria-label={expanded ? t("safety.collapse") : t("safety.expand")}
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * SafetyAlertDialog
 *
 * Usage in parent:
 *   const [open, setOpen] = useState(false);
 *   const { alertCount, hasCriticalAlerts } = useSafetyAlerts({ patientId, visitId });
 *
 *   <button onClick={() => setOpen(true)}>Safety Alerts ({alertCount})</button>
 *   <SafetyAlertDialog
 *     patientId={patientId}
 *     visitId={visitId}
 *     open={open}
 *     onOpenChange={setOpen}
 *   />
 */
function SafetyAlertDialog({
  patientId,
  visitId,
  excludeTypes = [],
  open,
  onOpenChange,
  contentClassName = '',
}) {
  const t = useT("patient");
  const { alerts, alertCount, isLoading, isFetching, hasCriticalAlerts } =
    useSafetyAlerts({
      patientId,
      visitId,
      excludeTypes,
    });

  if (!patientId) return null;

  return (
    <Dialog open={open && alertCount > 0} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className={cn(
          "flex max-h-[85vh] min-w-3xl flex-col gap-0 overflow-hidden p-0",
          contentClassName
        )}
      >
        <DialogHeader
          className={cn(
            "flex-row items-center gap-3 space-y-0 border-b px-5 py-4 text-start",
            hasCriticalAlerts
              ? "bg-red-50 dark:bg-red-950/30"
              : "bg-amber-50 dark:bg-amber-950/30"
          )}
        >
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full",
              hasCriticalAlerts
                ? "bg-red-100 text-red-600 dark:bg-red-900/50"
                : "bg-amber-100 text-amber-600 dark:bg-amber-900/50"
            )}
          >
            {hasCriticalAlerts ? (
              <ShieldAlert className="h-4.5 w-4.5" />
            ) : (
              <AlertTriangle className="h-4.5 w-4.5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <DialogTitle className="text-base font-semibold">
              {t("safety.title")}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {t("safety.activeWarnings", { count: alertCount })}
            </DialogDescription>
          </div>

          <DialogClose className="shrink-0 rounded-md p-1.5 opacity-60 transition hover:bg-black/5 hover:opacity-100 dark:hover:bg-white/10">
            <X className="h-4 w-4" />
            <span className="sr-only">{t("common.close")}</span>
          </DialogClose>
        </DialogHeader>

        {(isLoading || isFetching) && alertCount === 0 ? (
          <div className="flex items-center justify-center p-10">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-muted border-t-primary" />
          </div>
        ) : (
          <div className="space-y-2 overflow-y-auto p-4">
            {alerts.map((alert, index) => (
              <AlertItem
                key={`${alert.alertType}-${alert.alertedAt}-${index}`}
                alert={alert}
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default SafetyAlertDialog;
