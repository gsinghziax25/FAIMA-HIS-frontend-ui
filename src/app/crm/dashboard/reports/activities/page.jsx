"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
    Activity,
    CheckCircle,
    Clock,
    AlertCircle,
    BarChart2,
} from "lucide-react";
import {
    RadialBarChart,
    RadialBar,
    ResponsiveContainer,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Cell,
    Legend,
} from "recharts";
import { useAuth } from "@/hooks/useAuth";
import { useActivitiesReportMutation } from "@/features/api/reportApi";
import StatCard from "../../components/StatCard";
import ReportFilterDrawer from "../components/ReportFilterDrawer";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

/* ── Constants ── */
const TYPE_COLORS = ["#2563EB", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6"];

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
                        {p.name}: <span className="font-bold">{p.value}</span>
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



/* ── Activity Report Page ── */
const ActivityReport = () => {
    const { user } = useAuth();
    const t = useT("crm");
        const typeLabel = (v) => t(`reports.enums.activityType.${keySlug(v)}`, { defaultValue: v });

    const tenantId = user?.userData?.user?.tenantId;
    const entityId = user?.userData?.user?.selectedEntityId;

    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    // fixedCacheKey stores the result in Redux — survives tab unmount/remount
    const [GetActivitiesReport, { isLoading, data: cachedResult }] = useActivitiesReportMutation({
        fixedCacheKey: 'report-activities',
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
        GetActivitiesReport(buildPayload(DEFAULT_FILTERS));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleApplyFilters = () => {
        GetActivitiesReport(buildPayload());
    };

    const handleClearFilters = () => {
        setFilters(DEFAULT_FILTERS);
        GetActivitiesReport(buildPayload(DEFAULT_FILTERS));
    };

    const activeCount = [
        filters.dateFrom,
        filters.dateTo,
        filters.groupBy,
        filters.leadStatusId,
        filters.leadSourceId,
        filters.pipelineId,
    ].filter(Boolean).length;

    /* ── Completion Rate Radial ── */
    function CompletionRateCard({ rate = 0 }) {
        const data = [{ name: t("reports.activities.completionRate"), value: rate, fill: "#22C55E" }];
        return (
            <div className="border border-gray-200 rounded-xl">
                <div className="p-5 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-700">{t("reports.activities.completionRate")}</h3>
                </div>
                <div className="flex flex-col items-center justify-center p-5 h-[260px]">
                    <div className="relative w-48 h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadialBarChart
                                cx="50%"
                                cy="50%"
                                innerRadius="60%"
                                outerRadius="85%"
                                barSize={12}
                                data={data}
                                startAngle={90}
                                endAngle={-270}
                            >
                                <RadialBar
                                    background={{ fill: "#E5E7EB" }}
                                    dataKey="value"
                                    cornerRadius={8}
                                    max={100}
                                />
                                <Tooltip formatter={(v) => [`${v}%`, t("reports.activities.rate")]} />
                            </RadialBarChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                            <span className="text-2xl font-bold text-gray-800"><bdi>{rate}%</bdi></span>
                            <span className="text-xs text-gray-500">{t("reports.activities.completedLabel")}</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    /* ── By-Type Bar Chart ── */
    function ByTypeChart({ data = [] }) {
        const chartData = data.map((d) => ({
            label: typeLabel(d.label),
            total: d.total,
            completed: d.completed,
        }));

        return (
            <div className="border border-gray-200 rounded-xl">
                <div className="p-5 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-700">{t("reports.activities.activitiesByType")}</h3>
                </div>
                <div className="p-5 h-[280px]">
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData} barCategoryGap="35%">
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                <Tooltip content={<CustomBarTooltip />} />
                                <Legend
                                    formatter={(v) => <span className="text-xs text-gray-500 capitalize">{v}</span>}
                                    wrapperStyle={{ paddingTop: 8 }}
                                />
                                <Bar dataKey="total" name={t("reports.activities.total")} fill="#2563EB" radius={[4, 4, 0, 0]} barSize={20} />
                                <Bar dataKey="completed" name={t("reports.activities.completed")} fill="#22C55E" radius={[4, 4, 0, 0]} barSize={20} />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-sm text-gray-400">{t("reports.activities.noTypeData")}</p>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    /* ── By-Type Detail Table ── */
    function ByTypeTable({ data = [] }) {
        return (
            <div className="border border-gray-200 rounded-xl">
                <div className="p-5 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-700">{t("reports.activities.typeBreakdown")}</h3>
                </div>
                <div className="p-5">
                    {data.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100">
                                        <th className="text-start pb-3 text-gray-500 font-medium">{t("reports.activities.type")}</th>
                                        <th className="text-end pb-3 text-gray-500 font-medium">{t("reports.activities.total")}</th>
                                        <th className="text-end pb-3 text-gray-500 font-medium">{t("reports.activities.completed")}</th>
                                        <th className="text-end pb-3 text-gray-500 font-medium">{t("reports.activities.rate")}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.map((row, i) => (
                                        <tr key={row.label} className="border-b border-gray-50 last:border-0">
                                            <td className="py-3 flex items-center gap-2">
                                                <span
                                                    className="w-2.5 h-2.5 rounded-full shrink-0"
                                                    style={{ backgroundColor: TYPE_COLORS[i % TYPE_COLORS.length] }}
                                                />
                                                <span className="text-gray-700">{typeLabel(row.label)}</span>
                                            </td>
                                            <td className="py-3 text-end font-semibold text-gray-800"><bdi>{row.total}</bdi></td>
                                            <td className="py-3 text-end text-gray-700"><bdi>{row.completed}</bdi></td>
                                            <td className="py-3 text-end">
                                                <span
                                                    className="inline-block px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                                                    style={{ backgroundColor: TYPE_COLORS[i % TYPE_COLORS.length] }}
                                                >
                                                    <bdi>{row.completionRate}%</bdi>
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <p className="text-sm text-gray-400">{t("reports.activities.noData")}</p>
                    )}
                </div>
            </div>
        );
    }

    /* ── Graphs Section ── */
    function GraphsSection({ reportData }) {
        if (!reportData) return null;

        const { byType = [], byAssignee = [], completionRate = 0 } = reportData;

        return (
            <div className="px-6 pb-8 pt-4 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <CompletionRateCard rate={completionRate} />
                    <div className="lg:col-span-2">
                        <ByTypeChart data={byType} />
                    </div>
                </div>

                <ByTypeTable data={byType} />

                {/* By Assignee */}
                {byAssignee.length > 0 && (
                    <div className="border border-gray-200 rounded-xl">
                        <div className="p-5 border-b border-gray-200">
                            <h3 className="text-base font-semibold text-gray-700">{t("reports.activities.activitiesByAssignee")}</h3>
                        </div>
                        <div className="p-5 h-[280px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={byAssignee} barCategoryGap="40%">
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                    <YAxis tick={{ fontSize: 11, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                    <Tooltip content={<CustomBarTooltip />} />
                                    <Bar dataKey="total" name={t("reports.activities.total")} fill="#2563EB" radius={[6, 6, 0, 0]} barSize={28}>
                                        {byAssignee.map((_, i) => (
                                            <Cell key={i} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="bg-white shadow-sm rounded-xl h-full min-h-96">
            <ReportFilterDrawer
                title={t("reports.activities.title")}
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
                    <StatCard icon={Activity} iconBg="bg-blue-500" borderColor="bg-blue-500"
                        label={t("reports.activities.totalActivities")}
                        value={isLoading ? "—" : <bdi>{reportData?.totalActivities ?? 0}</bdi>} />
                    <StatCard icon={CheckCircle} iconBg="bg-green-500" borderColor="bg-green-500"
                        label={t("reports.activities.completed")}
                        value={isLoading ? "—" : <bdi>{reportData?.completedActivities ?? 0}</bdi>} />
                    <StatCard icon={AlertCircle} iconBg="bg-red-500" borderColor="bg-red-500"
                        label={t("reports.activities.overdue")}
                        value={isLoading ? "—" : <bdi>{reportData?.overdueActivities ?? 0}</bdi>} />
                    <StatCard icon={Clock} iconBg="bg-amber-500" borderColor="bg-amber-500"
                        label={t("reports.activities.pending")}
                        value={isLoading ? "—" : <bdi>{reportData?.pendingActivities ?? 0}</bdi>} />
                </div>
            </div>

            {/* Graphs */}
            {isLoading ? <LoadingSkeleton /> : <GraphsSection reportData={reportData} />}
        </div>
    );
};

export default ActivityReport;