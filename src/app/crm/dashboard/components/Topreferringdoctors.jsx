"use client"

import React, { useMemo } from "react"
import { Users } from "lucide-react"
import { useT } from "@/lib/i18n/useT"

// ─── Constants ──

const AVATAR_PALETTE = [
  { bg: "bg-purple-50", text: "text-purple-800", bar: "#534AB7" },
  { bg: "bg-teal-50",   text: "text-teal-800",   bar: "#0F6E56" },
  { bg: "bg-blue-50",   text: "text-blue-800",   bar: "#185FA5" },
  { bg: "bg-amber-50",  text: "text-amber-800",  bar: "#854F0B" },
  { bg: "bg-pink-50",   text: "text-pink-800",   bar: "#993556" },
]

const RANK_MEDALS = ["🥇", "🥈", "🥉"]

// ─── Helpers ────

function getInitials(name) {
  return String(name || "")
    .replace(/^Dr\.\s*/i, "")
    .trim()
    .split(" ")
    .map((w) => w?.[0] || "")
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

// ─── Empty State ────

const EmptyState = () => {
  const t = useT("crm")
  return (
  <div className="flex flex-col items-center justify-center gap-2 py-10">
    <div className="w-11 h-11 rounded-xl bg-gray-50 flex items-center justify-center mb-1">
      <Users className="w-5 h-5 text-gray-300" />
    </div>
    <p className="text-[14px] font-medium text-gray-700">{t("components.topDoctors.empty.title")}</p>
    <p className="text-[12px] text-gray-400 text-center max-w-55 leading-relaxed">
      {t("components.topDoctors.empty.description")}
    </p>
  </div>
  )
}

// ─── Doctor Row ────

const DoctorRow = ({ doctor, rank, maxCount, palette }) => {
  const barPct = maxCount > 0 ? Math.round((doctor.leadCount / maxCount) * 100) : 0

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-gray-50 last:border-none group">

      {/* Rank */}
      <div className="w-5 shrink-0 flex items-center justify-center">
        {rank < 3 ? (
          <span className="text-[15px] leading-none">{RANK_MEDALS[rank]}</span>
        ) : (
          <span className="text-[11px] font-medium text-gray-400">{rank + 1}</span>
        )}
      </div>

      {/* Avatar */}
      <div className={`
        w-[30px] h-[30px] rounded-full shrink-0
        flex items-center justify-center
        text-[11px] font-medium
        ${palette.bg} ${palette.text}
      `}>
        {getInitials(doctor.doctorName)}
      </div>

      {/* Name */}
      <span className="text-[13px] font-medium text-gray-800 flex-1 min-w-0 truncate">
        {doctor.doctorName}
      </span>

      {/* Bar + count */}
      <div className="flex items-center gap-2 w-[40%] shrink-0">
        <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${barPct}%`, backgroundColor: palette.bar }}
          />
        </div>
        <span className={`
          text-[12px] font-medium rounded-full px-2 py-0.5
          shrink-0 min-w-8 text-center
          ${palette.bg} ${palette.text}
        `}>
          {doctor.leadCount}
        </span>
      </div>

    </div>
  )
}

// ─── Main Component ───────────────────────────────────────────────────────────

const TopReferringDoctors = ({ data = [], limit = 5 }) => {
  const t = useT("crm")

  const sorted = useMemo(
    () => [...data]
      .sort((a, b) => b.leadCount - a.leadCount)
      .slice(0, limit),
    [data, limit]
  )

  const maxCount = sorted[0]?.leadCount ?? 0
  const hasData  = sorted.length > 0

  return (
    <div className="w-full bg-white border border-gray-100 rounded-xl p-5">

      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 leading-none mb-1">
            {t("components.topDoctors.title")}
          </h2>
          <p className="text-[12px] text-gray-400">
            {t("components.topDoctors.subtitle")}
          </p>
        </div>
        {hasData && (
          <span className="text-[12px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-3 py-1 flex-shrink-0">
            {t("components.topDoctors.doctorCount", { count: sorted.length })}
          </span>
        )}
      </div>

      {!hasData ? (
        <EmptyState />
      ) : (
        <div>
          {sorted.map((doctor, index) => (
            <DoctorRow
              key={doctor.doctorName}
              doctor={doctor}
              rank={index}
              maxCount={maxCount}
              palette={AVATAR_PALETTE[index % AVATAR_PALETTE.length]}
            />
          ))}
        </div>
      )}

    </div>
  )
}

export default TopReferringDoctors