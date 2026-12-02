"use client";

import { useGetManagementDashboardQuery } from "@/features/api/opdWorkflowApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const asObj = (response: any) => (response?.data ?? response ?? null);

const STATUS_STYLES: Record<string, string> = {
  COMPLETED: "bg-green-50 text-green-700 border-green-200",
  CONSULTATION_COMPLETED: "bg-green-50 text-green-700 border-green-200",
  IN_CONSULTATION: "bg-blue-50 text-blue-700 border-blue-200",
  WAITING: "bg-amber-50 text-amber-700 border-amber-200",
  CHECKED_IN: "bg-amber-50 text-amber-700 border-amber-200",
  TRIAGED: "bg-amber-50 text-amber-700 border-amber-200",
  VITALS_RECORDED: "bg-amber-50 text-amber-700 border-amber-200",
  ROOMED: "bg-indigo-50 text-indigo-700 border-indigo-200",
  ON_HOLD: "bg-orange-50 text-orange-700 border-orange-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
  LWBS: "bg-red-50 text-red-700 border-red-200",
  LEFT_BEFORE_COMPLETION: "bg-red-50 text-red-700 border-red-200",
};

function StatCard({ label, value, tone }: { label: string; value: number | string; tone?: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-md p-5">
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className={`text-2xl font-bold ${tone || "text-slate-800"}`}>
        <bdi>{value}</bdi>
      </p>
    </div>
  );
}

export default function ManagementDashboardPage() {
  const t: any = useT("dashboard");
  const { lang } = useLocaleFormat();
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;

  const { data: dashboardResponse } = useGetManagementDashboardQuery({ entityId }, { skip: !entityId });
  const dashboard = asObj(dashboardResponse);

  const statusBreakdown = dashboard?.statusBreakdown ?? [];
  const providerBreakdown = dashboard?.providerBreakdown ?? [];
  const sla = dashboard?.slaSummary;

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold">
          {t("managementDashboard.title")}
        </h1>
        {dashboard?.date && (
          <span className="text-xs text-slate-500">
            {new Date(dashboard.date).toLocaleDateString(dateLocale(lang), { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </span>
        )}
      </div>

      {/* Top-level stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard label={t("managementDashboard.stats.scheduledToday")} value={dashboard?.totalScheduledAppointments ?? "—"} />
        <StatCard label={t("managementDashboard.stats.checkedIn")} value={dashboard?.totalCheckedIn ?? "—"} />
        <StatCard label={t("managementDashboard.stats.noShows")} value={dashboard?.noShowCount ?? "—"} tone="text-red-600" />
        <StatCard label={t("managementDashboard.stats.cancelled")} value={dashboard?.cancelledCount ?? "—"} tone="text-red-600" />
        <StatCard
          label={t("managementDashboard.stats.slaBreaches")}
          value={sla ? `${sla.totalBreaches} / ${sla.totalVisits}` : "—"}
          tone={sla?.totalBreaches ? "text-red-600" : "text-green-600"}
        />
      </div>

      {/* Whole-OPD status breakdown — every stage of the visit lifecycle, all providers */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("managementDashboard.status.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("managementDashboard.status.subtitle")}
        </p>
        {statusBreakdown.length === 0 ? (
          <p className="text-sm text-slate-400">{t("managementDashboard.status.empty")}</p>
        ) : (
          <div className="flex flex-wrap gap-3">
            {statusBreakdown.map((s: any) => (
              <div
                key={s.statusCode}
                className={`rounded-lg border px-4 py-3 min-w-[140px] ${
                  STATUS_STYLES[s.statusCode] || "bg-slate-50 text-slate-600 border-slate-200"
                }`}
              >
                <p className="text-2xl font-bold">{s.count}</p>
                <p className="text-xs font-medium">{s.statusName}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Per-provider rollup */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("managementDashboard.providers.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("managementDashboard.providers.subtitle")}
        </p>
        {providerBreakdown.length === 0 ? (
          <p className="text-sm text-slate-400">{t("managementDashboard.providers.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3 text-start font-medium">
                    {t("managementDashboard.providers.columns.provider")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("managementDashboard.providers.columns.patientsToday")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("managementDashboard.providers.columns.breachRate")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("managementDashboard.providers.columns.avgWait")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("managementDashboard.providers.columns.status")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {providerBreakdown.map((p: any) => (
                  <tr key={p.providerId} className="border-t border-slate-50">
                    <td className="p-3 font-medium text-slate-700">{p.providerName || "—"}</td>
                    <td className="p-3 text-slate-600">{p.totalPatientsToday}</td>
                    <td className="p-3 text-slate-600">
                      <bdi>{p.breachRatePercent}%</bdi>
                    </td>
                    <td className="p-3 text-slate-600">
                      <bdi>
                        {t("managementDashboard.minutes", {
                          value: p.averageWaitMinutes,
                        })}
                      </bdi>
                    </td>
                    <td className="p-3">
                      {p.isAlerting ? (
                        <span className="rounded-full border px-2.5 py-1 text-xs font-medium bg-red-50 text-red-700 border-red-200">
                          {t("managementDashboard.providers.delayed")}
                        </span>
                      ) : (
                        <span className="rounded-full border px-2.5 py-1 text-xs font-medium bg-green-50 text-green-700 border-green-200">
                          {t("managementDashboard.providers.onTrack")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
