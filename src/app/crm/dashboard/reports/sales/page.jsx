"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    DollarSign,
    TrendingUp,
    TrendingDown,
    BarChart2,
    Target,
    Award,
    Clock,
} from "lucide-react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Cell,
} from "recharts";
import { useAuth } from "@/hooks/useAuth";
import { useSalesReportMutation } from "@/features/api/reportApi";
import StatCard from "../../components/StatCard";
import ReportFilterDrawer from "../components/ReportFilterDrawer";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

/* ── Constants ── */
const BAR_COLORS = ["#2563EB", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899", "#06B6D4"];

const DEFAULT_FILTERS = {
    dateFrom: null,
    dateTo: null,
    groupBy: null,
    leadStatusId: null,
    leadSourceId: null,
    pipelineId: null,
};

/* ── Custom Tooltip ── */
const CustomBarTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-3 text-sm">
                <p className="font-semibold text-gray-700 mb-1">{label}</p>
                {payload.map((p, i) => (
                    <p key={i} style={{ color: p.fill ?? p.color }}>
                        {p.name}: <span className="font-bold">{p.value?.toLocaleString("en-US")}</span>
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

/* ── Loading Skeleton ── */
function LoadingSkeleton() {
    return (
        <div className="px-6 pb-8 pt-2 animate-pulse space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[1, 2].map((i) => (
                    <div key={i} className="border border-gray-200 rounded-xl h-72 bg-gray-100" />
                ))}
            </div>
        </div>
    );
}




/* ── Sales Report Page ── */
const SalesReport = () => {
    const { user } = useAuth();
    const t = useT("crm");
    const { lang } = useLocaleFormat();
    // Western digits in Arabic too (an Arabic browser locale would otherwise give Arabic-Indic digits)
    const numLocale = lang === "ar" ? "en-US" : undefined;
    const stageLabel = (v) => t(`reports.enums.stage.${keySlug(v)}`, { defaultValue: v });

    const tenantId = user?.userData?.user?.tenantId;
    const entityId = user?.userData?.user?.selectedEntityId;

    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    // fixedCacheKey stores the result in Redux — survives tab unmount/remount
    const [GetSalesReport, { isLoading, data: cachedResult }] = useSalesReportMutation({
        fixedCacheKey: 'report-sales',
    });

    // Derive reportData from the Redux-cached mutation result
    const reportData = cachedResult?.success ? cachedResult.data : null;

    const handleFilterChange = (key, value) => {
        setFilters((prev) => ({ ...prev, [key]: value }));
    };

    const buildPayload = useCallback((overrideFilters) => {
        const f = overrideFilters ?? filters;
        return {
            dateFrom: f.dateFrom ? new Date(f.dateFrom).toISOString() : null,
            dateTo: f.dateTo ? new Date(f.dateTo).toISOString() : null,
            tenantId,
            entityId,
            ownerId: null,
            leadStatusId: f.leadStatusId || null,
            leadSourceId: f.leadSourceId || null,
            pipelineId: f.pipelineId || null,
            groupBy: f.groupBy || null,
        };
    }, [filters, tenantId, entityId]);

    /* Only fetch on first mount — cachedResult from Redux prevents re-fetch on tab switch */
    useEffect(() => {
        if (cachedResult) return; // Already have data in Redux cache
        GetSalesReport(buildPayload(DEFAULT_FILTERS));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleApplyFilters = () => {
        GetSalesReport(buildPayload());
    };

    const handleClearFilters = () => {
        setFilters(DEFAULT_FILTERS);
        GetSalesReport(buildPayload(DEFAULT_FILTERS));
    };

    const activeCount = [
        filters.dateFrom,
        filters.dateTo,
        filters.groupBy,
        filters.leadStatusId,
        filters.leadSourceId,
        filters.pipelineId,
    ].filter(Boolean).length;

    const fmt = (v) =>
        v?.toLocaleString(numLocale, { minimumFractionDigits: 0, maximumFractionDigits: 0 }) ?? 0;

    /* ── Graphs Section ── */
    function GraphsSection({ reportData }) {
        if (!reportData) return null;

        const { byStage = [], byOwner = [], monthlyWonTrend = [] } = reportData;

        return (
            <div className="px-6 pb-8 pt-4 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ByStageChart data={byStage} />
                    <ByStageTable data={byStage} />
                </div>

                {/* By Owner */}
                {byOwner.length > 0 && (
                    <div className="border border-gray-200 rounded-xl">
                        <div className="p-5 border-b border-gray-200">
                            <h3 className="text-base font-semibold text-gray-700">{t("reports.sales.dealsByOwner")}</h3>
                        </div>
                        <div className="p-5 h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={byOwner} barCategoryGap="40%">
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomBarTooltip />} />
                                    <Bar dataKey="count" name={t("reports.sales.deals")} fill="#2563EB" radius={[6, 6, 0, 0]} barSize={28} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}

                {/* Monthly Won Trend */}
                {monthlyWonTrend.length > 0 && (
                    <div className="border border-gray-200 rounded-xl">
                        <div className="p-5 border-b border-gray-200">
                            <h3 className="text-base font-semibold text-gray-700">{t("reports.sales.monthlyWonTrend")}</h3>
                        </div>
                        <div className="p-5 h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={monthlyWonTrend} barCategoryGap="40%">
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomBarTooltip />} />
                                    <Bar dataKey="wonValue" name={t("reports.sales.wonValue")} fill="#22C55E" radius={[6, 6, 0, 0]} barSize={28} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    /* ── By-Stage Bar Chart ── */
    function ByStageChart({ data = [] }) {
        const chartData = data.map((d) => ({
            label: stageLabel(d.label),
            count: d.count,
            totalValue: d.totalValue,
        }));

        return (
            <div className="border border-gray-200 rounded-xl">
                <div className="p-5 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-700">{t("reports.sales.dealsByStage")}</h3>
                </div>
                <div className="p-5 h-[300px]">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} barCategoryGap="35%">
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomBarTooltip />} />
                                <Bar dataKey="count" name={t("reports.sales.deals")} radius={[6, 6, 0, 0]} barSize={32}>
                                    {chartData.map((_, i) => (
                                        <Cell key={i} fill={BAR_COLORS[i % BAR_COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-sm text-gray-400">{t("reports.sales.noStageData")}</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    /* ── By-Stage Value Table ── */
    function ByStageTable({ data = [] }) {
        return (
            <div className="border border-gray-200 rounded-xl">
                <div className="p-5 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-700">{t("reports.sales.stageBreakdown")}</h3>
                </div>
                <div className="p-5">
                    {data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-start pb-3 text-gray-500 font-medium">{t("reports.sales.stage")}</th>
                                        <th className="text-end pb-3 text-gray-500 font-medium">{t("reports.sales.deals")}</th>
                                        <th className="text-end pb-3 text-gray-500 font-medium">{t("reports.sales.value")}</th>
                                        <th className="text-end pb-3 text-gray-500 font-medium">{t("reports.sales.share")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.map((row, i) => (
                                        <tr key={row.label} className="border-b border-gray-50 last:border-0">
                                            <td className="py-3 flex items-center gap-2">
                                                <span
                                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                                    style={{ backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                                                />
                                                <span className="text-gray-700">{stageLabel(row.label)}</span>
                                            </td>
                                            <td className="py-3 text-end font-semibold text-gray-800"><bdi>{row.count}</bdi></td>
                                            <td className="py-3 text-end text-gray-700">
                                                <bdi>{row.totalValue?.toLocaleString(numLocale, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</bdi>
                                            </td>
                                            <td className="py-3 text-end">
                                                <span
                                                    className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                                                    style={{ backgroundColor: BAR_COLORS[i % BAR_COLORS.length] }}
                                                >
                                                    <bdi>{row.percentage}%</bdi>
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400">{t("reports.sales.noData")}</p>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white shadow-sm rounded-xl h-full min-h-96">
            <ReportFilterDrawer
                title={t("reports.sales.title")}
                filters={filters}
                onChange={handleFilterChange}
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
                isLoading={isLoading}
                activeCount={activeCount}
            />

            {/* Stat Cards */}
            <div className="py-4 px-6 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard icon={BarChart2} iconBg="bg-blue-500" borderColor="bg-blue-500"
                        label={t("reports.sales.totalDeals")}
                        value={isLoading ? "—" : <bdi>{reportData?.totalDeals ?? 0}</bdi>} />
                    <StatCard icon={Award} iconBg="bg-green-500" borderColor="bg-green-500"
                        label={t("reports.sales.wonDeals")}
                        value={isLoading ? "—" : <bdi>{reportData?.wonDeals ?? 0}</bdi>} />
                    <StatCard icon={TrendingDown} iconBg="bg-red-500" borderColor="bg-red-500"
                        label={t("reports.sales.lostDeals")}
                        value={isLoading ? "—" : <bdi>{reportData?.lostDeals ?? 0}</bdi>} />
                    <StatCard icon={Target} iconBg="bg-purple-500" borderColor="bg-purple-500"
                        label={t("reports.sales.winRate")}
                        value={isLoading ? "—" : <bdi>{`${reportData?.winRate ?? 0}%`}</bdi>} />
                </div>
            </div>

            {/* Second Row */}
            <div className="pb-2 px-6 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <StatCard icon={DollarSign} iconBg="bg-teal-500" borderColor="bg-teal-500"
                        label={t("reports.sales.pipelineValue")}
                        value={isLoading ? "—" : <bdi>{fmt(reportData?.totalPipelineValue)}</bdi>} />
                    <StatCard icon={TrendingUp} iconBg="bg-amber-500" borderColor="bg-amber-500"
                        label={t("reports.sales.avgDealSize")}
                        value={isLoading ? "—" : <bdi>{fmt(reportData?.averageDealSize)}</bdi>} />
                    <StatCard icon={Clock} iconBg="bg-indigo-500" borderColor="bg-indigo-500"
                        label={t("reports.sales.avgSalesCycle")}
                        value={isLoading ? "—" : <bdi>{reportData?.averageSalesCycle ?? 0}</bdi>} />
                </div>
            </div>

            {/* Graphs */}
            {isLoading ? <LoadingSkeleton /> : <GraphsSection reportData={reportData} />}
        </div>
    );
};

export default SalesReport;