"use client";

import { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";

// ─── Helpers ───
function formatAmount(amount) {
  if (amount >= 1_000_000) return `SAR ${(amount / 1_000_000).toFixed(1)}M`;
  if (amount >= 1_000) return `SAR ${(amount / 1_000).toFixed(1)}K`;
  return `SAR ${amount}`;
}

// ─── Main Component ──
export default function PipelineStage({ value = [] }) {
  const t = useT("crm");

  const total = useMemo(
    () => value.reduce((sum, item) => sum + item.totalValue, 0),
    [value]
  );

  const totalDeals = useMemo(
    () => value.reduce((sum, item) => sum + item.dealCount, 0),
    [value]
  );

  const chartData = useMemo(
    () =>
      [...value]
        .sort((a, b) => b.totalValue - a.totalValue)
        .map((item) => ({
          name: item.stageName,
          deals: item.dealCount,
          amount: item.totalValue,
          percentage: total ? Number(((item.totalValue / total) * 100).toFixed(1)) : 0,
          fill: item.colorCode || "#8884d8",
        })),
    [value, total]
  );

  const maxAmount = chartData[0]?.amount || 1;

  return (
    <div className="flex w-full min-w-0 flex-col bg-white border border-gray-100 rounded-xl p-5">

      {/* ── Header — matches AgentPerformance style ── */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-xl font-semibold text-gray-800 leading-none mb-1">
            {t("components.pipelineStage.title")}
          </h2>
          <p className="text-[12px] text-gray-400">
            {t("components.pipelineStage.subtitle")}
          </p>
        </div>
        {chartData.length > 0 && (
          <span className="text-[12px] text-gray-500 bg-gray-50 border border-gray-100 rounded-full px-3 py-1">
            {t("components.pipelineStage.dealCount", { count: totalDeals })}
          </span>
        )}
      </div>

      {/* ── Empty state ── */}
      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10">
          <div className="w-11 h-11 rounded-xl bg-gray-50 flex items-center justify-center mb-1">
            <svg className="w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <p className="text-[14px] font-medium text-gray-700">{t("components.pipelineStage.empty.title")}</p>
          <p className="text-[12px] text-gray-400 text-center max-w-55 leading-relaxed">
            {t("components.pipelineStage.empty.description")}
          </p>
        </div>
      ) : (
        <>
          {/* ── Stage rows ── */}
          <div className="flex flex-1 flex-col justify-between gap-3">
            {chartData.map((item, index) => {
              const barWidth = Math.max((item.amount / maxAmount) * 100, 3);

              return (
                <div key={index} className="flex items-center gap-3 group">

                  {/* Color dot + stage name */}
                  <div className="w-[110px] shrink-0 flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.fill }}
                    />
                    <span className="text-[12px] font-medium text-gray-600 truncate">
                      {item.name}
                    </span>
                  </div>

                  {/* Bar track */}
                  <div className="flex-1 h-7 bg-gray-50 rounded-lg overflow-hidden relative">
                    <div
                      className="h-full rounded-lg transition-all duration-500"
                      style={{
                        width: `${barWidth}%`,
                        backgroundColor: item.fill,
                        opacity: 0.85,
                      }}
                    />
                    {/* Amount label */}
                    <span
                      className="absolute inset-y-0 flex items-center text-[11px] font-semibold pointer-events-none"
                      style={{
                        insetInlineStart: barWidth > 28 ? "10px" : `calc(${barWidth}% + 6px)`,
                        color: barWidth > 28 ? "white" : "#374151",
                      }}
                    >
                      <bdi>{formatAmount(item.amount)}</bdi>
                    </span>
                  </div>

                  {/* Right meta: deals + percentage */}
                  <div className="shrink-0 flex items-center gap-2 min-w-20 justify-end">
                    <span className="text-[11px] text-gray-400" title={t("components.pipelineStage.dealCount", { count: item.deals })}>
                      {t("components.pipelineStage.dealsShort", { count: item.deals })}
                    </span>
                    <span
                      className="inline-flex text-[11px] font-medium rounded-full px-2 py-0.5"
                      style={{
                        backgroundColor: `${item.fill}18`,
                        color: item.fill,
                      }}
                    >
                      <bdi>{item.percentage}%</bdi>
                    </span>
                  </div>

                </div>
              );
            })}
          </div>

          {/* ── Footer summary ── */}
          <div className="border-t border-gray-100 mt-5 pt-4 flex items-center justify-between">
            <span className="text-[11px] text-gray-400 uppercase tracking-wide font-medium">
              {t("components.pipelineStage.totalValue")}
            </span>
            <span className="text-[13px] font-semibold text-gray-700">
              <bdi>{formatAmount(total)}</bdi>
              <span className="text-[11px] text-gray-400 font-normal ms-1">
                {t("components.pipelineStage.acrossStages", { count: chartData.length })}
              </span>
            </span>
          </div>
        </>
      )}

    </div>
  );
}