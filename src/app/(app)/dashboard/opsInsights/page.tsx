"use client";

import {
  useGetSlaBreachesQuery,
  useGetProviderDelayAlertsQuery,
  useGetDueImmunizationsQuery,
} from "@/features/api/opdWorkflowApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const asList = (response: any) => (Array.isArray(response) ? response : (response?.data ?? []));
const asObj = (response: any) => (response?.data ?? response ?? null);

export default function OpsInsightsPage() {
  const t: any = useT("dashboard");
  const { lang } = useLocaleFormat();
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;

  const { data: slaResponse } = useGetSlaBreachesQuery({ entityId }, { skip: !entityId });
  const { data: alertsResponse } = useGetProviderDelayAlertsQuery({ entityId }, { skip: !entityId });
  const { data: dueResponse } = useGetDueImmunizationsQuery({ entityId, withinDays: 30 }, { skip: !entityId });

  const sla = asObj(slaResponse);
  const breaches = sla?.breaches ?? [];
  const providerAlerts = asList(alertsResponse);
  const dueImmunizations = asList(dueResponse);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full space-y-6">
      <h1 className="text-xl md:text-2xl text-primary font-bold">{t("opsInsights.title")}</h1>

      {/* SLA Wait-Time Breaches */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("opsInsights.sla.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("opsInsights.sla.targetLabel")}{" "}
          {sla
            ? t("opsInsights.sla.target", {
                wait: sla.waitTargetMinutes,
                consultation: sla.consultationTargetMinutes,
              })
            : "—"}
          {sla
            ? ` — ${t("opsInsights.sla.breachedSummary", {
                breaches: sla.totalBreaches,
                visits: sla.totalVisits,
              })}`
            : ""}
        </p>
        {breaches.length === 0 ? (
          <p className="text-sm text-slate-400">{t("opsInsights.sla.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.sla.columns.visit")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.columns.patient")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.columns.provider")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.columns.status")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.sla.columns.wait")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.sla.columns.consultation")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {breaches.map((b: any) => (
                  <tr key={b.visitId} className="border-t border-slate-50">
                    <td className="p-3 font-medium text-slate-700">{b.visitNumber}</td>
                    <td className="p-3 text-slate-600">{b.patientName || "—"}</td>
                    <td className="p-3 text-slate-600">{b.providerName || "—"}</td>
                    <td className="p-3 text-slate-500 text-xs">{b.currentStatus}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          b.isWaitBreached
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-slate-50 text-slate-600 border-slate-200"
                        }`}
                      >
                        <bdi>{t("opsInsights.minutes", { value: b.waitMinutes })}</bdi>
                      </span>
                    </td>
                    <td className="p-3">
                      {b.consultationMinutes == null ? (
                        <span className="text-slate-400 text-xs">
                          {t("opsInsights.sla.notStarted")}
                        </span>
                      ) : (
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                            b.isConsultationBreached
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-slate-50 text-slate-600 border-slate-200"
                          }`}
                        >
                          <bdi>
                            {t("opsInsights.minutes", {
                              value: b.consultationMinutes,
                            })}
                          </bdi>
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

      {/* Provider Delay Alerts */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("opsInsights.alerts.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("opsInsights.alerts.subtitle")}
        </p>
        {providerAlerts.length === 0 ? (
          <p className="text-sm text-slate-400">{t("opsInsights.alerts.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.columns.provider")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.alerts.columns.patientsToday")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.alerts.columns.breached")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.alerts.columns.breachRate")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.alerts.columns.avgWait")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.alerts.columns.alert")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {providerAlerts.map((p: any) => (
                  <tr key={p.providerId} className="border-t border-slate-50">
                    <td className="p-3 font-medium text-slate-700">{p.providerName || "—"}</td>
                    <td className="p-3 text-slate-600">{p.totalPatientsToday}</td>
                    <td className="p-3 text-slate-600">{p.breachedCount}</td>
                    <td className="p-3 text-slate-600">
                      <bdi>{p.breachRatePercent}%</bdi>
                    </td>
                    <td className="p-3 text-slate-600">
                      <bdi>
                        {t("opsInsights.minutes", { value: p.averageWaitMinutes })}
                      </bdi>
                    </td>
                    <td className="p-3">
                      {p.isAlerting ? (
                        <span className="rounded-full border px-2.5 py-1 text-xs font-medium bg-red-50 text-red-700 border-red-200">
                          {t("opsInsights.alerts.delayed")}
                        </span>
                      ) : (
                        <span className="rounded-full border px-2.5 py-1 text-xs font-medium bg-green-50 text-green-700 border-green-200">
                          {t("opsInsights.alerts.onTrack")}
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

      {/* Screening / Vaccination Due Reminders */}
      <div className="bg-white border border-gray-200 rounded-md p-5">
        <h2 className="font-semibold text-slate-800 mb-1">
          {t("opsInsights.due.title")}
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          {t("opsInsights.due.subtitle")}
        </p>
        {dueImmunizations.length === 0 ? (
          <p className="text-sm text-slate-400">{t("opsInsights.due.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.columns.patient")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.due.columns.phone")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.due.columns.vaccine")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.due.columns.dose")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.due.columns.dueDate")}
                  </th>
                  <th className="p-3 text-start font-medium">
                    {t("opsInsights.columns.status")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {dueImmunizations.map((d: any) => (
                  <tr key={d.immunizationId} className="border-t border-slate-50">
                    <td className="p-3 font-medium text-slate-700">{d.patientName || "—"}</td>
                    <td className="p-3 text-slate-600">
                      {d.patientPhone ? <bdi>{d.patientPhone}</bdi> : "—"}
                    </td>
                    <td className="p-3 text-slate-600">{d.vaccineName || "—"}</td>
                    <td className="p-3 text-slate-600">{d.doseNumber ?? "—"}</td>
                    <td className="p-3 text-slate-600">
                      {d.nextDueDate
                        ? new Date(d.nextDueDate).toLocaleDateString(dateLocale(lang))
                        : "—"}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          d.isOverdue
                            ? "bg-red-50 text-red-700 border-red-200"
                            : "bg-amber-50 text-amber-700 border-amber-200"
                        }`}
                      >
                        {d.isOverdue
                          ? t("opsInsights.due.overdue")
                          : t("opsInsights.due.dueIn", { days: d.daysUntilDue })}
                      </span>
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
