"use client";

import { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// ─── Color palette per funnel stage ──
const STAGE_COLORS = [
  {
    bar: "bg-violet-500",
    light: "bg-violet-50",
    text: "text-violet-700",
    dot: "bg-violet-400",
  },
  {
    bar: "bg-blue-500",
    light: "bg-blue-50",
    text: "text-blue-700",
    dot: "bg-blue-400",
  },
  {
    bar: "bg-cyan-500",
    light: "bg-cyan-50",
    text: "text-cyan-700",
    dot: "bg-cyan-400",
  },
  {
    bar: "bg-emerald-500",
    light: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-400",
  },
  {
    bar: "bg-amber-500",
    light: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-400",
  },
  {
    bar: "bg-rose-500",
    light: "bg-rose-50",
    text: "text-rose-700",
    dot: "bg-rose-400",
  },
];

// ─── Helpers ──
function getDropIcon(conversion) {
  if (conversion >= 75) return { icon: "↓", color: "text-emerald-500" };
  if (conversion >= 50) return { icon: "↓", color: "text-amber-500" };
  return { icon: "↓", color: "text-rose-500" };
}

// ─── Main Component ───
export default function LeadFunnelUI({ value = [] }) {
  const t = useT("crm");

  const data = useMemo(
    () => [...value].sort((a, b) => b.count - a.count),
    [value]
  );

  const formattedData = useMemo(
    () =>
      data.map((item, index) => {
        const prev = data[index - 1];
        const conversion =
          prev && prev.count
            ? Math.round((item.count / prev.count) * 100)
            : 100;
        return {
          name: item.stage,
          value: item.count,
          percentage: item.percentage,
          conversion,
          color: STAGE_COLORS[index % STAGE_COLORS.length],
        };
      }),
    [data]
  );

  const maxValue = formattedData[0]?.value || 1;

  return (
    <div className="flex w-full min-w-0 flex-col bg-white border border-gray-100 rounded-xl p-5">
      {/* ── Header — matches AgentPerformance style ── */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 leading-none mb-1">
            {t("components.leadFunnel.title")}
          </h2>
          <p className="text-[12px] text-gray-400">
            {t("components.leadFunnel.subtitle")}
          </p>
        </div>
        {formattedData.length > 0 && (
          <span className="text-[12px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-3 py-1">
            {t("components.leadFunnel.stageCount", {
              count: formattedData.length,
            })}
          </span>
        )}
      </div>

      {/* ── Empty state ── */}
      {formattedData.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10">
          <div className="w-11 h-11 rounded-xl bg-gray-50 flex items-center justify-center mb-1">
            <svg
              className="w-5 h-5 text-gray-300"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M3 4h18M5 8h14M7 12h10M9 16h6M11 20h2"
              />
            </svg>
          </div>
          <p className="text-[14px] font-medium text-gray-700">
            {t("components.leadFunnel.empty.title")}
          </p>
          <p className="text-[12px] text-gray-400 text-center max-w-[220px] leading-relaxed">
            {t("components.leadFunnel.empty.description")}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {formattedData.map((item, index) => {
            const barWidth = Math.max((item.value / maxValue) * 100, 4);
            const drop = index > 0 ? getDropIcon(item.conversion) : null;

            return (
              <div key={item.name}>
                {/* ── Drop-off connector ── */}
                {drop && (
                  <div
                    className={`flex items-center gap-1.5 text-[11px] font-medium py-0.5 ps-1 ${drop.color}`}
                  >
                    <span>{drop.icon}</span>
                    <span>
                      <bdi>{item.conversion}%</bdi>{" "}
                      {t("components.leadFunnel.carriedOver")}
                    </span>
                  </div>
                )}

                {/* ── Stage row ── */}
                <div className="flex items-center gap-3 group">
                  {/* Stage label */}
                  <div className="w-[110px] shrink-0 flex items-center gap-1.5">
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.color.dot}`}
                    />
                    <span className="text-[12px] font-medium text-gray-600 truncate">
                      {t(`components.leadFunnel.stages.${keySlug(item.name)}`, {
                        defaultValue: item.name,
                      })}
                    </span>
                  </div>

                  {/* Bar track */}
                  <div className="flex-1 h-7 bg-gray-50 rounded-lg overflow-hidden relative">
                    <div
                      className={`h-full rounded-lg ${item.color.bar} transition-all duration-500`}
                      style={{ width: `${barWidth}%` }}
                    />
                    {/* Value label inside bar */}
                    <span
                      className="absolute inset-y-0 flex items-center text-[11px] font-semibold text-white"
                      style={{
                        insetInlineStart:
                          barWidth > 20 ? "10px" : `calc(${barWidth}% + 6px)`,
                        color: barWidth > 20 ? "white" : "#374151",
                      }}
                    >
                      {item.value}
                    </span>
                  </div>

                  {/* Percentage pill */}
                  <div className={`w-[46px] shrink-0 text-end`}>
                    <span
                      className={`inline-flex text-[11px] font-medium rounded-full px-2 py-0.5 ${item.color.light} ${item.color.text}`}
                    >
                      <bdi>{item.percentage}%</bdi>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Footer summary ── */}
      {formattedData.length > 1 && (
        <>
          <div className="border-t border-gray-100 mt-5 pt-4 flex items-center justify-between">
            <span className="text-[11px] text-gray-400 uppercase tracking-wide font-medium">
              {t("components.leadFunnel.overall")}
            </span>
            <span className="text-[13px] font-semibold text-gray-700">
              <bdi>
                {formattedData[0]?.value > 0
                  ? Math.round(
                      (formattedData[formattedData.length - 1].value /
                        formattedData[0].value) *
                        100
                    )
                  : 0}
                %
              </bdi>
              <span className="text-[11px] text-gray-400 font-normal ms-1">
                (<bdi>{formattedData[0].value}</bdi>{" "}
                <span className="inline-block rtl:rotate-180">→</span>{" "}
                <bdi>{formattedData[formattedData.length - 1].value}</bdi>)
              </span>
            </span>
          </div>
        </>
      )}
    </div>
  );
}
