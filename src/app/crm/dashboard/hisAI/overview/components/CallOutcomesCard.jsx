"use client";

import { PieChart as PieIcon, X } from "lucide-react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useT } from "@/lib/i18n/useT";
import { formatNumber, formatPercent } from "../constants";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";
import Select from "@/components/ui/Select";

export const OUTCOME_COLORS = {
  completed: "#10b981", // emerald-500
  interested: "#3b82f6", // blue-500
  notInterested: "#f59e0b", // amber-500
  noAnswer: "#f97316", // orange-500
  busy: "#8b5cf6", // violet-500
  failed: "#ef4444", // red-500
  other: "#9ca3af", // gray-400
};

const OutcomeTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-lg border border-gray-100 bg-white px-3 py-2 text-[12px] shadow-sm">
      <div className="flex items-center gap-2">
        <span
          className="h-2 w-2 rounded-full"
          style={{ background: OUTCOME_COLORS[item.key] }}
        />
        <span className="text-gray-500">{item.label}</span>
        <span className="ms-auto ps-4 font-medium text-gray-800">
          <bdi>{formatNumber(item.value)}</bdi>
        </span>
      </div>
    </div>
  );
};

export default function CallOutcomesCard({
  metrics,
  loading = false,
  error = false,
  filters,
  assistants = [],
  assistantsLoading = false,
  onDateRangeChange,
  onAssistantChange,
}) {
  const t = useT("crm");
  const { dateRange, assistantId } = filters;
  const selectedAssistant = assistants.find(
    (assistant) => assistant.assistant_id === assistantId
  );
  const pie = metrics?.pie;
  const totalCalls = Number(pie?.total_calls) || 0;
  const completed = Number(pie?.completed) || 0;
  const busy = Number(pie?.busy) || 0;
  const failed = Number(pie?.failed) || 0;
  const no_answer = Number(pie?.no_answer) || 0;

  const data = [
    { key: "completed", value: completed, label: "Completed" },
    { key: "busy", value: busy, label: t("hisAIC.overview.outcomes.busy") },
    { key: "failed", value: failed, label: "Failed" },
    { key: "noAnswer", value: no_answer, label: " No answer" },

    {
      key: "other",
      value: Math.max(0, totalCalls - completed - busy),
      label: t("hisAIC.overview.outcomes.other"),
    },
  ].map((o) => ({
    ...o,
    percent: totalCalls ? (o.value / totalCalls) * 100 : 0,
  }));
  const hasData = totalCalls > 0;

  return (
    <div className="h-full w-full rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="mb-5 flex flex-col gap-3">
        <h2 className="text-lg font-semibold leading-none text-gray-800">
          {t("hisAIC.overview.outcomes.title")}
        </h2>

        <div className="flex w-full flex-nowrap items-center gap-3 [&_label]:sr-only">
          <DateTimeRangePicker
            className="w-[200px] shrink-0 [&_.dtr-trigger]:!h-8 [&_.dtr-trigger]:!min-h-8 [&_.dtr-trigger]:!px-2 [&_.dtr-trigger]:!py-1 [&_.dtr-trigger]:!text-xs"
            value={dateRange}
            onChange={onDateRangeChange}
            showTime={false}
            showPresets={true}
            maxDate={new Date()}
          />

          <div className="flex min-w-0 flex-1 items-center gap-1 [&>div]:min-w-0">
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
              onChange={onAssistantChange}
            />
            {assistantId && (
              <button
                type="button"
                aria-label="Clear selected agent"
                title="Clear selected agent"
                onClick={() => onAssistantChange("")}
                className="flex h-8 w-6 shrink-0 items-center justify-center rounded text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="w-[95px] shrink-0">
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
      {error ? (
        <p role="alert" className="py-8 text-center text-sm text-red-600">
          Unable to load call outcomes.
        </p>
      ) : loading ? (
        <div className="flex items-center gap-6">
          <div className="h-[180px] w-[180px] shrink-0 animate-pulse rounded-full bg-gray-100" />
          <div className="flex-1 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-3 animate-pulse rounded bg-gray-100" />
            ))}
          </div>
        </div>
      ) : !hasData ? (
        <div className="flex h-[200px] flex-col items-center justify-center gap-2">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gray-50">
            <PieIcon className="h-5 w-5 text-gray-300" />
          </div>
          <p className="text-[13px] text-gray-400">
            {t("hisAIC.overview.outcomes.empty")}
          </p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-5 sm:flex-row">
          {/* Donut */}
          <div className="relative h-[190px] w-[190px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.filter((d) => d.value > 0)}
                  dataKey="value"
                  nameKey="label"
                  innerRadius={58}
                  outerRadius={90}
                  paddingAngle={1.5}
                  stroke="none"
                  startAngle={90}
                  endAngle={-270}
                >
                  {data
                    .filter((d) => d.value > 0)
                    .map((d) => (
                      <Cell key={d.key} fill={OUTCOME_COLORS[d.key]} />
                    ))}
                </Pie>
                <Tooltip content={<OutcomeTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-semibold text-gray-800">
                <bdi>{formatNumber(totalCalls)}</bdi>
              </span>
              <span className="text-[12px] text-gray-500">
                {t("hisAIC.overview.outcomes.totalCalls")}
              </span>
            </div>
          </div>

          {/* Legend */}
          <ul className="w-full flex-1 space-y-3">
            {data.map((d) => (
              <li key={d.key} className="flex items-center gap-2 text-[13px]">
                <span
                  className="h-3 w-3 shrink-0 rounded-sm"
                  style={{ background: OUTCOME_COLORS[d.key] }}
                />
                <span className="truncate text-gray-600">{d.label}</span>
                <span className="ms-auto whitespace-nowrap text-gray-700">
                  <bdi>
                    {formatNumber(d.value)}{" "}
                    <span className="text-gray-400">
                      ({formatPercent(d.percent)})
                    </span>
                  </bdi>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
