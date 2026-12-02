"use client"

import { TrendingUp } from "lucide-react"
import { useT } from "@/lib/i18n/useT"
import { useDirection } from "@/context/DirectionContext"
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from "recharts"

// The API sends month buckets pre-formatted in English ("Oct 2026"); in Arabic they are
// re-rendered with Arabic month names (Gregorian, Western digits). Anything that does not
// match that shape is shown untouched.
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

function localizeMonth(label, lang) {
  if (lang !== "ar") return label
  const m = /^([A-Za-z]{3})\s+(\d{4})$/.exec(String(label ?? "").trim())
  if (!m) return label
  const idx = MONTHS.indexOf(m[1].toLowerCase())
  if (idx < 0) return label
  return new Date(Date.UTC(Number(m[2]), idx, 1)).toLocaleDateString(dateLocale(lang), {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}

// ─── Custom Tooltip ─

const CustomTooltip = ({ active, payload, label, formatLabel }) => {
  if (!active || !payload?.length) return null

  return (
    <div className="bg-white border border-gray-100 rounded-lg shadow-sm px-3 py-2.5 text-[12px]">
      <p className="text-gray-400 mb-1.5 font-medium">{formatLabel ? formatLabel(label) : label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2 leading-5">
          <span
            className="w-2 h-2 rounded-full shrink-0"
            style={{ background: entry.color }}
          />
          <span className="text-gray-500">{entry.name}</span>
          <span className="ms-auto font-medium text-gray-800 ps-4">{entry.value}</span>
        </div>
      ))}
    </div>
  )
}

// ─── Empty State ──

const EmptyState = () => {
  const t = useT("crm")
  return (
  <div className="flex flex-col items-center justify-center gap-2 py-12">
    <div className="w-12 h-12 rounded-xl bg-gray-50 flex items-center justify-center mb-1">
      <TrendingUp className="w-5 h-5 text-gray-300" />
    </div>
    <p className="text-[14px] font-medium text-gray-700">{t("components.monthlyTrend.empty.title")}</p>
    <p className="text-[13px] text-gray-400 text-center max-w-65 leading-relaxed">
      {t("components.monthlyTrend.empty.description")}
    </p>
  </div>
  )
}

// ─── Legend ──

const ChartLegend = () => {
  const t = useT("crm")
  return (
  <div className="flex items-center gap-4">
    <div className="flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-blue-500" />
      <span className="text-[12px] text-gray-500">{t("components.monthlyTrend.series.newLeads")}</span>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full bg-emerald-500" />
      <span className="text-[12px] text-gray-500">{t("components.monthlyTrend.series.converted")}</span>
    </div>
  </div>
  )
}

// ─── Main Component ───

const MonthlyTrendChart = ({ data = [] }) => {
  const t = useT("crm")
  const { direction } = useDirection()
  const { lang } = useLocaleFormat()
  const isRtl = direction === "rtl"
  const isEmpty = !data || data.length === 0

  return (
    <div className="w-full bg-white border border-gray-100 rounded-xl p-5 mt-8">

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 leading-none mb-1">
            {t("components.monthlyTrend.title")}
          </h2>
          <p className="text-[12px] text-gray-400">
            {t("components.monthlyTrend.subtitle")}
          </p>
        </div>
        {!isEmpty && <ChartLegend />}
      </div>

      {/* Chart or Empty */}
      {isEmpty ? (
        <EmptyState />
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart
          data={data}
          margin={isRtl ? { top: 4, right: -20, left: 4, bottom: 0 } : { top: 4, right: 4, left: -20, bottom: 0 }}
        >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(0,0,0,0.06)"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              reversed={isRtl}
              tickFormatter={(v) => localizeMonth(v, lang)}
              tick={{ fontSize: 12, fill: "rgba(0,0,0,0.35)" }}
              axisLine={false}
              tickLine={false}
              dy={8}
            />

            <YAxis
              orientation={isRtl ? "right" : "left"}
              tick={{ fontSize: 12, fill: "rgba(0,0,0,0.35)" }}
              axisLine={false}
              tickLine={false}
              dx={-4}
            />

            <Tooltip
              content={<CustomTooltip formatLabel={(v) => localizeMonth(v, lang)} />}
              cursor={{ stroke: "rgba(0,0,0,0.06)", strokeWidth: 1 }}
            />

            <Line
              name={t("components.monthlyTrend.series.newLeads")}
              type="monotone"
              dataKey="newLeads"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ r: 3.5, fill: "#3b82f6", strokeWidth: 2, stroke: "#fff" }}
              activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
            />

            <Line
              name={t("components.monthlyTrend.series.converted")}
              type="monotone"
              dataKey="convertedLeads"
              stroke="#10b981"
              strokeWidth={2}
              strokeDasharray="5 3"
              dot={{ r: 3.5, fill: "#10b981", strokeWidth: 2, stroke: "#fff" }}
              activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
            />

          </LineChart>
        </ResponsiveContainer>
      )}

    </div>
  )
}

export default MonthlyTrendChart