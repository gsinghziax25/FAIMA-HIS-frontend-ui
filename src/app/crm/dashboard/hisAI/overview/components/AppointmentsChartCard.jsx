"use client";

import { CalendarCheck, X } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import { startOfToday, subMonths } from "date-fns";
import { useState } from "react";
import { format } from "date-fns";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import Select from "@/components/ui/Select";
import {
  useGetAllAssistantListQuery,
  useGetTotalConversionRateQuery,
} from "@/features/api/aiApi";

const formatDay = (iso, lang, withYear = false) => {
  const date = new Date(`${iso}T00:00:00`);

  return date.toLocaleDateString(dateLocale(lang), {
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
};

const ChartTooltip = ({ active, payload, label, lang, seriesLabel }) => {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-gray-100 bg-white px-3 py-2.5 text-[12px] shadow-sm">
      <p className="mb-1.5 font-medium text-gray-400">
        {formatDay(label, lang, true)}
      </p>

      <div className="flex items-center gap-2 leading-5">
        <span className="h-2 w-2 shrink-0 rounded-full bg-[#2f7ba8]" />

        <span className="text-gray-500">{seriesLabel}</span>

        <span className="ms-auto ps-4 font-medium text-gray-800">
          {payload[0].value}
        </span>
      </div>
    </div>
  );
};

export default function AppointmentsChartCard() {
  const t = useT("crm");
  const { direction } = useDirection();
  const { lang } = useLocaleFormat();

  const isRtl = direction === "rtl";

  const [dateRange, setDateRange] = useState({
    from: subMonths(startOfToday(), 3),
    to: startOfToday(),
  });
  const [assistantId, setAssistantId] = useState("");
  const {
    data: assistants = [],
    isFetching: assistantsLoading,
    isError: assistantsError,
  } = useGetAllAssistantListQuery();
  const selectedAssistant = assistants.find(
    (assistant) => assistant.assistant_id === assistantId
  );
  const fromDate = dateRange?.from ? format(dateRange.from, "yyyy-M-d") : "";
  const toDate = dateRange?.to ? format(dateRange.to, "yyyy-M-d") : "";
  const validRange =
    (!fromDate && !toDate) ||
    Boolean(fromDate && toDate && dateRange.from <= dateRange.to);
  const {
    currentData: metrics,
    isFetching: metricsLoading,
    isError: metricsError,
  } = useGetTotalConversionRateQuery(
    {
      ...(fromDate && toDate ? { from_date: fromDate, to_date: toDate } : {}),
      ...(assistantId ? { assistant_ids: assistantId } : {}),
    },
    { skip: !validRange }
  );
  const data = validRange
    ? (metrics?.days ?? []).map((day) => ({
        date: day.date,
        count: Number(day.appointments_booked) || 0,
      }))
    : [];
  const loading = metricsLoading;
  const hasData = data.length > 0;

  return (
    <div className="h-full w-full rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="mb-1 text-xl font-semibold leading-none text-gray-800">
            {t("hisAIC.overview.appointments.title")}
          </h2>

          <p className="text-[12px] text-gray-400">
            {t("hisAIC.overview.appointments.subtitle")}
          </p>
        </div>
        <div className="flex min-w-0 flex-1 flex-wrap items-center justify-end gap-2 [&_label]:sr-only">
          <DateTimeRangePicker
            className="w-[200px] max-w-full [&_.dtr-trigger]:!h-8 [&_.dtr-trigger]:!min-h-8 [&_.dtr-trigger]:!px-2 [&_.dtr-trigger]:!py-1 [&_.dtr-trigger]:!text-xs"
            value={dateRange}
            onChange={setDateRange}
            showTime={false}
            showPresets={true}
            maxDate={new Date()}
          />
          <div className="flex w-[140px] min-w-0 items-center gap-1 [&>div]:min-w-0">
            <Select
              label="Agents List"
              className="!h-8 !min-h-8 !px-2 !py-1 !text-xs"
              name="assistantId"
              loading={assistantsLoading}
              options={assistants.map((assistant) => ({
                label: assistant.assistant_name,
                value: assistant.assistant_id,
              }))}
              value={assistantId}
              placeholder="Select agent"
              onChange={setAssistantId}
            />
            {assistantId && (
              <button
                type="button"
                aria-label="Clear selected agent"
                title="Clear selected agent"
                onClick={() => setAssistantId("")}
                className="flex h-8 w-6 shrink-0 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <X size={14} />
              </button>
            )}
          </div>
          <div className="w-[95px] min-w-0">
            <Select
              label="Agents Type"
              className="!h-8 !min-h-8 !px-2 !py-1 !text-xs"
              name="assistantType"
              options={
                selectedAssistant?.type
                  ? [
                      {
                        label: selectedAssistant.type,
                        value: selectedAssistant.type,
                      },
                    ]
                  : []
              }
              value={selectedAssistant?.type ?? ""}
              placeholder="Type"
              disabled
            />
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className="min-h-[220px] rounded-lg border border-gray-100 p-2">
        {assistantsError || metricsError ? (
          <p role="alert" className="py-8 text-center text-sm text-red-600">
            {assistantsError
              ? "Unable to load agents."
              : "Unable to load appointments."}
          </p>
        ) : loading ? (
          <div className="h-[220px] w-full animate-pulse rounded bg-gray-50" />
        ) : !hasData ? (
          <div className="flex h-[220px] flex-col items-center justify-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50">
              <CalendarCheck className="h-5 w-5 text-gray-300" />
            </div>

            <p className="text-[13px] text-gray-400">
              {t("hisAIC.overview.appointments.empty")}
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={data}
              margin={
                isRtl
                  ? { top: 8, right: -20, left: 4, bottom: 0 }
                  : { top: 8, right: 4, left: -20, bottom: 0 }
              }
            >
              <defs>
                <linearGradient
                  id="appointmentsFill"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#2f7ba8" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#2f7ba8" stopOpacity={0.02} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="rgba(0,0,0,0.06)"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                reversed={isRtl}
                tickFormatter={(v) => formatDay(v, lang)}
                tick={{
                  fontSize: 11,
                  fill: "rgba(0,0,0,0.4)",
                }}
                axisLine={false}
                tickLine={false}
                interval="preserveStartEnd"
                minTickGap={24}
                dy={6}
              />

              <YAxis
                orientation={isRtl ? "right" : "left"}
                allowDecimals={false}
                tick={{
                  fontSize: 11,
                  fill: "rgba(0,0,0,0.4)",
                }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                cursor={{
                  stroke: "rgba(47,123,168,0.2)",
                  strokeWidth: 1,
                }}
                content={
                  <ChartTooltip
                    lang={lang}
                    seriesLabel={t("hisAIC.overview.kpi.appointmentsBooked")}
                  />
                }
              />

              <Area
                type="linear"
                dataKey="count"
                stroke="#2f7ba8"
                strokeWidth={2}
                fill="url(#appointmentsFill)"
                dot={{
                  r: 3,
                  fill: "#2f7ba8",
                  stroke: "#2f7ba8",
                  strokeWidth: 0,
                }}
                activeDot={{
                  r: 5,
                  fill: "#2f7ba8",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
