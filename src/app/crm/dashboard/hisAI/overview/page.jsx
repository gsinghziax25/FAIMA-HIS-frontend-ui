"use client";

import { Bot } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import AppointmentsChartCard from "./components/AppointmentsChartCard";
import CallOutcomesCard from "./components/CallOutcomesCard";
import AgentsPerformanceTable from "./components/AgentsPerformanceTable";
import {
  cards,
  KPI_TONES,
  formatNumber,
  formatPercent,
  formatCompactDuration,
} from "./constants";
import {
  useGetAllAssistantListQuery,
  useGetCallMetricsQuery,
  useGetSummaryCardsDataQuery,
} from "@/features/api/aiApi";
import { useState } from "react";
import { startOfToday, subMonths, format } from "date-fns";

export default function Overview() {
  const t = useT("crm");
  const {
    currentData: summaryCardData,
    isFetching: summaryCardsLoading,
    isError: summaryCardsError,
  } = useGetSummaryCardsDataQuery();
  const summary = summaryCardData?.data ?? summaryCardData;
  const summaryCards = cards.map((card) => {
    const value = summary?.[card.key] ?? summary?.[card.legacyKey];
    return {
      ...card,
      value:
        value == null
          ? "—"
          : card.format === "duration"
          ? formatCompactDuration(value, t)
          : card.format === "percent"
          ? typeof value === "string" && value.endsWith("%")
            ? value
            : formatPercent(value)
          : formatNumber(value),
    };
  });

  const [dateRange, setDateRange] = useState(() => ({
    from: subMonths(startOfToday(), 3),
    to: startOfToday(),
  }));
  const [assistantId, setAssistantId] = useState("");
  const {
    data: assistants = [],
    isFetching: assistantsLoading,
    isError: assistantsError,
  } = useGetAllAssistantListQuery();
  const selectedAssistant = assistants.find(
    (assistant) => assistant.assistant_id === assistantId
  );
  const selectedAssistantId = selectedAssistant?.assistant_id ?? "";
  const fromDate = dateRange?.from ? format(dateRange.from, "yyyy-M-d") : "";
  const toDate = dateRange?.to ? format(dateRange.to, "yyyy-M-d") : "";
  const validRange =
    (!fromDate && !toDate) ||
    Boolean(fromDate && toDate && dateRange.from <= dateRange.to);
  const {
    currentData: metrics,
    isFetching: metricsLoading,
    isError: metricsError,
  } = useGetCallMetricsQuery(
    {
      ...(fromDate && toDate ? { from_date: fromDate, to_date: toDate } : {}),
      ...(selectedAssistantId ? { assistant_ids: selectedAssistantId } : {}),
    },
    { skip: !validRange }
  );

  return (
    <div className="mx-auto grid w-full min-w-0 max-w-[1800px] grid-cols-1 gap-6 px-3 py-6 sm:px-5 lg:px-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Bot className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-semibold text-gray-700">
              {t("hisAIC.overview.title")}
            </h1>
            <p className="text-sm text-gray-500">
              {t("hisAIC.overview.subtitle")}
            </p>
          </div>
        </div>
      </div>

      {/* cards */}
      {summaryCardsError && (
        <p role="alert" className="text-sm text-red-600">
          Unable to load summary cards.
        </p>
      )}
      <div
        aria-busy={summaryCardsLoading}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6"
      >
        {summaryCards?.map((card, index) => (
          <div
            key={`${card?.key || "summary-card"}-${index}`}
            className="flex items-start gap-3 rounded-xl border border-gray-100 bg-white p-4 shadow-sm"
          >
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${
                KPI_TONES[card?.tone] || KPI_TONES.blue
              }`}
            >
              {card?.icon && <card.icon className="h-5 w-5" />}
            </div>

            <div className="min-w-0">
              <p className="truncate text-[13px] text-gray-500">
                {card?.label}
              </p>
              <p className="mt-0.5 text-2xl font-semibold leading-tight text-gray-800">
                {summaryCardsLoading ? (
                  <span
                    aria-label="Loading"
                    className="block h-7 w-20 animate-pulse rounded bg-gray-100"
                  />
                ) : (
                  <bdi>{card.value}</bdi>
                )}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Appointments trend + call outcomes */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-5">
        <div className="xl:col-span-3">
          <AppointmentsChartCard />
        </div>
        <div className="min-w-0 xl:col-span-2">
          <CallOutcomesCard
            metrics={validRange ? metrics : undefined}
            loading={assistantsLoading || metricsLoading}
            error={assistantsError || metricsError}
            filters={{ dateRange, assistantId }}
            assistants={assistants}
            assistantsLoading={assistantsLoading}
            onDateRangeChange={setDateRange}
            onAssistantChange={setAssistantId}
          />
        </div>
      </div>

      {/* Agents table */}
      <AgentsPerformanceTable />
    </div>
  );
}
