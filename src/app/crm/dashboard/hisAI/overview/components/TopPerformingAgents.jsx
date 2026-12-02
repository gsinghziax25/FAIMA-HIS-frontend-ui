"use client";

import { Trophy } from "lucide-react";
import { useState } from "react";
import { startOfToday, subMonths, format } from "date-fns";
import { useT } from "@/lib/i18n/useT";
import { formatNumber } from "../constants";
import { useGetTopPerformingAssistantListQuery } from "@/features/api/aiApi";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";

const MEDAL_TONES = [
  "border-amber-300 bg-amber-100 text-amber-700",
  "border-slate-300 bg-slate-100 text-slate-600",
  "border-orange-300 bg-orange-100 text-orange-700",
];

const RING_RADIUS = 26;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS; // ~163.36

export default function TopPerformingAgents() {
  const t = useT("crm");

  const [dateRange, setDateRange] = useState(() => ({
    from: subMonths(startOfToday(), 3),
    to: startOfToday(),
  }));

  const fromDate = dateRange?.from ? format(dateRange.from, "yyyy-M-d") : "";
  const toDate = dateRange?.to ? format(dateRange.to, "yyyy-M-d") : "";

  const validRange =
    (!fromDate && !toDate) ||
    Boolean(fromDate && toDate && dateRange.from <= dateRange.to);

  const {
    data: topPerformerData,
    isFetching: topPerformerLoading,
    isError: topPerformerError,
  } = useGetTopPerformingAssistantListQuery(
    {
      ...(fromDate && toDate ? { from_date: fromDate, to_date: toDate } : {}),
    },
    { skip: !validRange }
  );

  const assistants = (topPerformerData?.top_assistants ?? []).slice(0, 3);

  return (
    <aside className="flex h-full min-w-0 flex-col rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-3">
          <div className="shrink-0 rounded-lg bg-blue-50 p-2 text-blue-600">
            <Trophy className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-gray-800">
              {t("hisAIC.overview.topPerformers.title")}
            </h2>
            <p className="mt-0.5 text-[11px] leading-snug text-gray-400">
              {t("hisAIC.overview.topPerformers.subtitle")}
            </p>
          </div>
        </div>

        <div className="mt-2.5 ps-12 [&_label]:sr-only">
          <DateTimeRangePicker
            className="w-[210px] max-w-full [&_.dtr-trigger]:!h-7 [&_.dtr-trigger]:!min-h-7 [&_.dtr-trigger]:!px-2 [&_.dtr-trigger]:!py-0 [&_.dtr-trigger]:!text-[11px] [&_.dtr-trigger_svg]:!h-3.5 [&_.dtr-trigger_svg]:!w-3.5"
            value={dateRange}
            onChange={setDateRange}
            showTime={false}
            showPresets={true}
            maxDate={new Date()}
          />
        </div>
      </div>

      {/* List */}
      <div className="flex flex-1 flex-col justify-center gap-2.5">
        {topPerformerLoading
          ? Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-[82px] animate-pulse rounded-xl border border-gray-100 bg-gray-50"
              />
            ))
          : assistants.map((agent, index) => {
              const rate = Math.min(
                100,
                Math.max(0, Number(agent?.conversion_rate) || 0)
              );

              return (
                <div
                  key={agent?.id ?? index}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/50 p-2.5 transition-colors hover:bg-slate-50"
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                      MEDAL_TONES[index] || MEDAL_TONES[2]
                    }`}
                  >
                    {index + 1}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-xs font-semibold text-gray-800">
                      {agent?.assistant_name ||
                        t("hisAIC.overview.agents.unnamed")}
                    </p>

                    <p className="mt-0.5 text-[11px] capitalize text-gray-400">
                      {agent?.type || "—"}
                    </p>

                    <div className="mt-1.5 grid grid-cols-2 gap-2 text-[10px] text-gray-400">
                      <div>
                        {t("hisAIC.overview.agents.columns.appointments")}
                        <bdi className="mt-1 block text-xs font-semibold text-gray-700">
                          {formatNumber(agent?.appointments_booked)}
                        </bdi>
                      </div>

                      <div>
                        {t("hisAIC.overview.agents.columns.conversionRate")}
                        <bdi className="mt-1 block text-xs font-semibold text-emerald-600">
                          {agent?.conversion_percentage} %
                        </bdi>
                      </div>
                    </div>
                  </div>

                  <div className="relative h-12 w-12 shrink-0">
                    <svg
                      viewBox="0 0 64 64"
                      className="h-full w-full -rotate-90"
                      aria-hidden="true"
                    >
                      <circle
                        cx="32"
                        cy="32"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#e5eaf1"
                        strokeWidth="6"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${
                          (rate / 100) * RING_LENGTH
                        } ${RING_LENGTH}`}
                      />
                    </svg>

                    <bdi className="absolute inset-0 flex items-center justify-center text-[10px] font-semibold text-gray-700">
                      {agent?.conversion_percentage} %
                    </bdi>
                  </div>
                </div>
              );
            })}

        {!topPerformerLoading && !topPerformerError && !assistants.length && (
          <p className="py-8 text-center text-sm text-gray-400">
            {t("hisAIC.overview.topPerformers.empty")}
          </p>
        )}

        {!topPerformerLoading && topPerformerError && (
          <p className="py-8 text-center text-sm text-red-400">
            Something went wrong. Please try again.
          </p>
        )}
      </div>
    </aside>
  );
}
