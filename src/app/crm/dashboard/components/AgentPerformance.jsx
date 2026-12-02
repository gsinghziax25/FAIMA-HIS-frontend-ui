"use client"

import React, { useState, useMemo } from "react"
import { Users } from "lucide-react"
import { useT } from "@/lib/i18n/useT"

// ─── Constants ────────────────────────────────────────────────────────────────

const AVATAR_PALETTE = [
  { bg: "bg-blue-50",   text: "text-blue-800"  },
  { bg: "bg-green-50",  text: "text-green-800" },
  { bg: "bg-purple-50", text: "text-purple-800"},
  { bg: "bg-amber-50",  text: "text-amber-800" },
  { bg: "bg-teal-50",   text: "text-teal-800"  },
]

// Column labels are translated at render time: components.agentPerformance.columns.<key>
const COLUMNS = [
  { key: "ownerName",      align: "left"  },
  { key: "totalLeads",     align: "left"  },
  { key: "convertedLeads", align: "left"  },
  { key: "conversionRate", align: "left"  },
  { key: "averageScore",   align: "right" },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getInitials(name = "") {
  return name.trim().split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()
}

function getScoreStyle(score) {
  if (score >= 8.5) return "bg-green-50 text-green-800"
  if (score >= 7.0) return "bg-amber-50 text-amber-800"
  return "bg-red-50 text-red-800"
}

function getBarColor(rate) {
  if (rate >= 40) return "bg-emerald-400"
  if (rate >= 25) return "bg-amber-400"
  return "bg-red-400"
}

// ─── Sub-components ───────────────────────────────────────────────────────────

const SortIcon = ({ columnKey, sortKey, sortDir }) => {
  if (sortKey !== columnKey) {
    return <span className="ms-1 text-gray-300 text-[10px]">↕</span>
  }
  return (
    <span className="ms-1 text-gray-700 text-[10px]">
      {sortDir === "asc" ? "↑" : "↓"}
    </span>
  )
}

const Avatar = ({ name, index }) => {
  const palette = AVATAR_PALETTE[index % AVATAR_PALETTE.length]
  return (
    <div
      className={`
        w-[30px] h-[30px] rounded-full flex-shrink-0
        flex items-center justify-center
        text-[11px] font-medium
        ${palette.bg} ${palette.text}
      `}
    >
      {getInitials(name)}
    </div>
  )
}

const ConversionBar = ({ rate, maxRate }) => {
  const pct = maxRate > 0 ? Math.round((rate / maxRate) * 100) : 0
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${getBarColor(rate)}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-[12px] text-gray-500 flex-shrink-0 w-9 text-end">
        <bdi>{rate.toFixed(1)}%</bdi>
      </span>
    </div>
  )
}

const EmptyState = () => {
  const t = useT("crm")
  return (
  <div className="flex flex-col items-center justify-center gap-2 py-10">
    <div className="w-11 h-11 rounded-xl bg-gray-50 flex items-center justify-center mb-1">
      <Users className="w-5 h-5 text-gray-300" />
    </div>
    <p className="text-[14px] font-medium text-gray-700">{t("components.agentPerformance.empty.title")}</p>
    <p className="text-[12px] text-gray-400 text-center max-w-[220px] leading-relaxed">
      {t("components.agentPerformance.empty.description")}
    </p>
  </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const AgentPerformance = ({ data = [] }) => {
  const t = useT("crm")
  const [sortKey, setSortKey] = useState("totalLeads")
  const [sortDir, setSortDir] = useState("desc")

  const formatted = useMemo(
    () => data.map((item, i) => ({
      ...item,
      ownerName: item.ownerName?.trim() || t("components.agentPerformance.agentFallback", { n: i + 1 }),
    })),
    [data, t]
  )

  const maxRate = useMemo(
    () => Math.max(...formatted.map((a) => a.conversionRate ?? 0), 0),
    [formatted]
  )

  const sorted = useMemo(() => {
    return [...formatted].sort((a, b) => {
      const va = a[sortKey]
      const vb = b[sortKey]
      if (sortKey === "ownerName") {
        return sortDir === "asc" ? va.localeCompare(vb) : vb.localeCompare(va)
      }
      return sortDir === "asc" ? va - vb : vb - va
    })
  }, [formatted, sortKey, sortDir])

  const handleSort = (key) => {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"))
    } else {
      setSortKey(key)
      setSortDir("desc")
    }
  }

  return (
    <div className="w-full bg-white border border-gray-100 rounded-xl p-5">

      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 leading-none mb-1">
            {t("components.agentPerformance.title")}
          </h2>
          <p className="text-[12px] text-gray-400">
            {t("components.agentPerformance.subtitle")}
          </p>
        </div>
        {sorted.length > 0 && (
          <span className="text-[12px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-3 py-1">
            {t("components.agentPerformance.agentCount", { count: sorted.length })}
          </span>
        )}
      </div>

      {sorted.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse" style={{ tableLayout: "fixed" }}>
            <colgroup>
              <col style={{ width: "36%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "24%" }} />
              <col style={{ width: "14%" }} />
            </colgroup>

            <thead>
              <tr>
                {COLUMNS.map((col) => (
                  <th
                    key={col.key}
                    onClick={() => handleSort(col.key)}
                    className={`
                      pb-3 text-[11px] font-medium text-gray-400 uppercase tracking-[0.4px]
                      border-b border-gray-100 cursor-pointer select-none
                      hover:text-gray-600 transition-colors
                      ${col.align === "right" ? "text-end" : "text-start"}
                    `}
                  >
                    {t(`components.agentPerformance.columns.${col.key}`)}
                    <SortIcon columnKey={col.key} sortKey={sortKey} sortDir={sortDir} />
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {sorted.map((agent, index) => (
                <tr
                  key={agent.ownerId || index}
                  className="group border-b border-gray-50 last:border-none hover:bg-gray-50/60 transition-colors"
                >
                  {/* Agent name + avatar */}
                  <td className="py-3 pe-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={agent.ownerName} index={index} />
                      <span className="text-[13px] font-medium text-gray-800 truncate">
                        {agent.ownerName}
                      </span>
                    </div>
                  </td>

                  {/* Total leads */}
                  <td className="py-3 pe-3">
                    <span className="inline-flex text-[12px] font-medium text-blue-800 bg-blue-50 rounded-full px-2 py-0.5">
                      {agent.totalLeads}
                    </span>
                  </td>

                  {/* Converted leads */}
                  <td className="py-3 pe-3">
                    <span className="inline-flex text-[12px] font-medium text-green-800 bg-green-50 rounded-full px-2 py-0.5">
                      {agent.convertedLeads}
                    </span>
                  </td>

                  {/* Conversion rate with mini bar */}
                  <td className="py-3 pe-3">
                    <ConversionBar rate={agent.conversionRate} maxRate={maxRate} />
                  </td>

                  {/* Average score pill */}
                  <td className="py-3 text-end">
                    <span className={`inline-flex text-[12px] font-medium rounded-full px-2 py-0.5 ${getScoreStyle(agent.averageScore)}`}>
                      {agent.averageScore?.toFixed(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  )
}

export default AgentPerformance