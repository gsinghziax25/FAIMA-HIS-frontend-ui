"use client";

import React, { useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { useT } from "@/lib/i18n/useT";

// ─── Constants ────────────────────────────────────────────────────────────────

const COLORS = [
  "#3b82f6", // blue
  "#10b981", // emerald
  "#f59e0b", // amber
  "#8b5cf6", // violet
  "#06b6d4", // cyan
  "#f97316", // orange
  "#ec4899", // pink
  "#14b8a6", // teal
];

// "Unknown" is a server-generated bucket for leads without a source; every other
// source name is master data and is shown as-is.
const sourceLabel = (t, source) =>
  source === "Unknown" ? t("components.leadSource.unknown") : source;

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

const CustomTooltip = ({ active, payload, total }) => {
  const t = useT("crm");
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="bg-white border border-gray-100 rounded-lg px-3 py-2 text-[12px] shadow-sm">
      <p className="font-medium text-gray-800 mb-0.5">{sourceLabel(t, name)}</p>
      <p className="text-gray-500">
        {t("components.leadSource.leadsCount", { count: value })}
        <span className="ms-1.5 text-gray-400">· <bdi>{pct}%</bdi></span>
      </p>
    </div>
  );
};

// ─── Center Label (rendered as absolute overlay) ──────────────────────────────

const CenterLabel = ({ total }) => {
  const t = useT("crm");
  return (
  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
    <span className="text-[22px] font-medium text-gray-900 leading-none">
      {total}
    </span>
    <span className="text-[11px] text-gray-400 mt-1">{t("components.leadSource.totalLeads")}</span>
  </div>
  );
};

// ─── Legend Row ───────────────────────────────────────────────────────────────

const LegendRow = ({ entry, color, total }) => {
  const t = useT("crm");
  const pct = total > 0 ? Math.round((entry.count / total) * 100) : 0;

  return (
    <div className="flex items-center gap-2 py-[5px] border-b border-gray-100 last:border-none">
      <span
        className="w-2 h-2 rounded-full flex-shrink-0"
        style={{ background: color }}
      />
      <span className="text-[12px] text-gray-500 flex-1 truncate min-w-0">
        {sourceLabel(t, entry.source)}
      </span>
      <span className="text-[12px] font-medium text-gray-800 flex-shrink-0">
        {entry.count}
      </span>
      <span className="text-[11px] text-gray-400 flex-shrink-0 w-8 text-end">
        <bdi>{pct}%</bdi>
      </span>
    </div>
  );
};

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = () => {
  const t = useT("crm");
  return (
  <div className="flex flex-col items-center justify-center gap-2 py-10">
    <div className="w-11 h-11 rounded-xl bg-gray-50 flex items-center justify-center mb-1">
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#d1d5db"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
        <path d="M22 12A10 10 0 0 0 12 2v10z" />
      </svg>
    </div>
    <p className="text-[14px] font-medium text-gray-700">{t("components.leadSource.empty.title")}</p>
    <p className="text-[12px] text-gray-400 text-center max-w-[220px] leading-relaxed">
      {t("components.leadSource.empty.description")}
    </p>
  </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

const LeadSource = ({ data = [] }) => {
  const t = useT("crm");
  const hasData = data.length > 0;

  const total = useMemo(
    () => data.reduce((sum, d) => sum + d.count, 0),
    [data]
  );

  // Recharts requires `value` key for PieChart
  const chartData = useMemo(
    () => data.map((d) => ({ ...d, value: d.count })),
    [data]
  );

  return (
    <div className="w-full bg-white border border-gray-100 rounded-xl p-5">
      {/* Header */}
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-gray-800 leading-none mb-1">
          {t("components.leadSource.title")}
        </h2>
        <p className="text-[12px] text-gray-400">
          {t("components.leadSource.subtitle")}
        </p>
      </div>

      {!hasData ? (
        <EmptyState />
      ) : (
        <div className="flex items-center gap-4">
          {/* Donut chart — fixed size so the legend doesn't shift */}
          <div className="relative w-38 h-38 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={72}
                  paddingAngle={2}
                  strokeWidth={0}
                >
                  {chartData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                      stroke="white"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={<CustomTooltip total={total} />}
                  wrapperStyle={{ outline: "none" }}
                />
              </PieChart>
            </ResponsiveContainer>
            <CenterLabel total={total} />
          </div>

          {/* Custom legend — scrollable if many items */}
          <div className="flex-1 min-w-0 max-h-65 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {data.map((entry, index) => (
              <LegendRow
                key={entry.source}
                entry={entry}
                color={COLORS[index % COLORS.length]}
                total={total}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadSource;
