"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Users, TrendingUp } from "lucide-react";
import { LiaUserFriendsSolid } from "react-icons/lia";
import { FaTachometerAlt } from "react-icons/fa";
import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
    BarChart, Bar, XAxis, YAxis, CartesianGrid, RadialBarChart, RadialBar, Legend,
} from "recharts";
import { useAuth } from "@/hooks/useAuth";
import { useExportLeadsReportMutation, useLeadsReportMutation } from "@/features/api/reportApi";
import StatCard from "../../components/StatCard";
import ReportFilterDrawer from "../components/ReportFilterDrawer";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

/* ── Shared constants ── */
const DONUT_COLORS = ["#2563EB", "#22C55E", "#F59E0B", "#EF4444", "#8B5CF6", "#EC4899"];

/* ── Default filter state ── all null by default ── */
const DEFAULT_FILTERS = {
    dateFrom: null,
    dateTo: null,
    groupBy: null,
    leadStatusId: null,
    leadSourceId: null,
    pipelineId: null,
};

/* ── Donut Chart ── */
function DonutChart({ data, activeLabel, activeValue }) {
    return (
        <div className="relative flex items-center justify-center shrink-0" style={{ width: 240, height: 240 }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie
                        data={data}
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={80}
                        paddingAngle={3}
                        dataKey="value"
                        startAngle={90}
                        endAngle={-270}
                    >
                        {data.map((_, index) => (
                            <Cell key={index} fill={DONUT_COLORS[index % DONUT_COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(v, n) => [`${v}`, n]} />
                </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-[10px] text-gray-500 text-center leading-tight px-3">{activeLabel}</span>
                <span className="text-lg font-bold text-gray-800">{activeValue}</span>
            </div>
        </div>
    );
}

/* ── Loading Skeleton ── */
function LoadingSkeleton() {
    return (
        <div className="px-6 pb-8 pt-2 animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {[1, 2].map((i) => (
                    <div key={i} className="border border-gray-200 rounded-xl h-56 bg-gray-100" />
                ))}
            </div>
            <div className="border border-gray-200 rounded-xl h-72 bg-gray-100" />
        </div>
    );
}

/* ── Lead Report Page ── */
const LeadReport = () => {
    const { user } = useAuth();
    const t = useT("crm");
    const statusLabel = (v) => t(`reports.enums.status.${keySlug(v)}`, { defaultValue: v });
    const sourceLabel = (v) => t(`reports.enums.source.${keySlug(v)}`, { defaultValue: v });

    const tenantId = user?.userData?.user?.tenantId;
    const entityId = user?.userData?.user?.selectedEntityId;

    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    // fixedCacheKey stores the result in Redux — survives tab unmount/remount
    const [GetLeadReport, { isLoading, data: cachedResult }] = useLeadsReportMutation({
        fixedCacheKey: 'report-leads',
    });
    const [ExportLeadReport, { isLoading: isExporting }] = useExportLeadsReportMutation();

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
        GetLeadReport(buildPayload(DEFAULT_FILTERS));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleApplyFilters = () => {
        GetLeadReport(buildPayload());
    };

    const handleClearFilters = () => {
        setFilters(DEFAULT_FILTERS);
        GetLeadReport(buildPayload(DEFAULT_FILTERS));
    };

    const handleExport = async () => {
        try {
            const res = await ExportLeadReport(buildPayload()).unwrap();
            const csvContent = typeof res === "string" ? res : JSON.stringify(res);
            const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `lead_report_${new Date().toISOString().split("T")[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        } catch (_) { }
    };

    const activeCount = [
        filters.dateFrom,
        filters.dateTo,
        filters.groupBy,
        filters.leadStatusId,
        filters.leadSourceId,
        filters.pipelineId,
    ].filter(Boolean).length;

    function GraphsSection({ reportData }) {
        if (!reportData) return null;

        const { byStatus = [], bySource = [], monthlyTrend = [] } = reportData;

        const maxStatusCount = Math.max(...byStatus.map((s) => s.count), 1);
        const statusRows = byStatus.map((s, i) => ({
            label: statusLabel(s.label),
            value: s.count,
            max: maxStatusCount,
            percent: s.percentage,
            color: DONUT_COLORS[i % DONUT_COLORS.length],
        }));

        const sourceDonut = bySource.map((s) => ({ name: sourceLabel(s.label), value: s.count }));
        const topSource = bySource.length > 0 ? bySource[0] : null;

        const monthlyTrendData = monthlyTrend.map((m) => ({
            month: m.month,
            newLeads: m.newLeads,
            convertedLeads: m.convertedLeads,
        }));

        return (
            <div className="px-6 pb-8 pt-2">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    {/* By Status */}
                    <div className="border border-gray-200 rounded-xl">
                        <div className="p-5 border-b border-gray-200">
                            <h3 className="text-base font-semibold text-gray-700">{t("reports.leads.byStatus")}</h3>
                        </div>
                        <div className="p-5 h-80 flex items-center justify-between gap-6">
                            {statusRows.length > 0 ? (
                                <>
                                    {/* Chart */}
                                    <div className="w-[55%] h-full">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <RadialBarChart
                                                innerRadius="30%"
                                                outerRadius="100%"
                                                data={statusRows.map((s) => ({
                                                    name: s.label,
                                                    value: s.percent,
                                                    fill: s.color,
                                                    count: s.value,
                                                }))}
                                                startAngle={90}
                                                endAngle={-270}
                                            >
                                                <RadialBar
                                                    dataKey="value"
                                                    cornerRadius={14}
                                                />
                                                <Tooltip
                                                    formatter={(val, name, props) => [
                                                        `${val}%`,
                                                        props.payload.name,
                                                    ]}
                                                />
                                            </RadialBarChart>
                                        </ResponsiveContainer>
                                    </div>

                                    {/* Custom Legend */}
                                    <div className="w-[45%] space-y-3">
                                        {statusRows.map((item) => (
                                            <div
                                                key={item.label}
                                                className="flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="w-3 h-3 rounded-full"
                                                        style={{ backgroundColor: item.color }}
                                                    />

                                                    <span className="text-sm text-gray-700">
                                                        {item.label}
                                                    </span>
                                                </div>
                                                <span className="text-sm font-semibold text-gray-800">
                                                    <bdi>{item.value}</bdi>
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <p className="text-sm text-gray-400">{t("reports.leads.noDataAvailable")}</p>
                            )}

                        </div>
                    </div>

                    <div className="border border-gray-200 rounded-xl">

                        <div className="p-5 border-b border-gray-200">
                            <h3 className="text-base font-semibold text-gray-700">
                                {t("reports.leads.bySource")}
                            </h3>
                        </div>

                        <div className="p-5 flex items-center justify-between gap-6">
                            {sourceDonut.length > 0 ? (
                                <>
                                    {/* Donut Chart */}
                                    <div className="w-[55%] h-60 flex items-center justify-center">
                                        <DonutChart
                                            data={sourceDonut}
                                            activeLabel={topSource ? sourceLabel(topSource.label) : ""}
                                            activeValue={topSource?.count ?? 0}
                                        />
                                    </div>

                                    {/* Legend */}
                                    <div className="w-[45%] space-y-3">
                                        {sourceDonut.map((item, i) => (
                                            <div
                                                key={item.name}
                                                className="flex items-center justify-between"
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className="w-3 h-3 rounded-full"
                                                        style={{
                                                            backgroundColor:
                                                                DONUT_COLORS[i % DONUT_COLORS.length],
                                                        }}
                                                    />
                                                    <span className="text-sm text-gray-700">
                                                        {item.name}
                                                    </span>
                                                </div>
                                                <span className="text-sm font-semibold text-gray-800">

                                                    <bdi>{bySource[i]?.percentage ?? 0}%</bdi>

                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                </>
                            ) : (
                                <p className="text-sm text-gray-400 text-center w-full py-10">
                                    {t("reports.leads.noDataAvailable")}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Monthly Trend */}
                <div className="border border-gray-200 rounded-xl">
                    <div className="p-5 border-b border-gray-200">
                        <h3 className="text-base font-semibold text-gray-700">{t("reports.leads.monthlyTrend")}</h3>
                    </div>
                    <div className="p-6 h-80">
                        <div className="flex items-center gap-6 mb-4 text-sm">
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-blue-500" />
                                <span className="text-gray-600">{t("reports.leads.newLeads")}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-3 h-3 rounded-full bg-green-500" />
                                <span className="text-gray-600">{t("reports.leads.convertedLeads")}</span>
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyTrendData} barCategoryGap="40%">
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 12, fill: "#6B7280" }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: "#EFF6FF" }}
                                    formatter={(value, name) => [value, name === "newLeads" ? t("reports.leads.newLeads") : t("reports.leads.convertedLeads")]}
                                />
                                <Bar dataKey="newLeads" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={26} />
                                <Bar dataKey="convertedLeads" fill="#22C55E" radius={[6, 6, 0, 0]} barSize={26} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white shadow-sm rounded-xl h-full min-h-96">
            <ReportFilterDrawer
                title={t("reports.leads.title")}
                filters={filters}
                onChange={handleFilterChange}
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
                onExport={handleExport}
                isLoading={isLoading}
                isExporting={isExporting}
                activeCount={activeCount}
            />

            {/* Stat Cards */}
            <div className="py-4 px-6 w-full">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard icon={Users} iconBg="bg-blue-500" borderColor="bg-blue-500"
                        label={t("reports.leads.totalLeads")}
                        value={isLoading ? "—" : <bdi>{reportData?.totalLeads ?? 0}</bdi>} />
                    <StatCard icon={TrendingUp} iconBg="bg-green-500" borderColor="bg-green-500"
                        label={t("reports.leads.newThisMonth")}
                        value={isLoading ? "—" : <bdi>{reportData?.newLeads ?? 0}</bdi>} />
                    <StatCard icon={LiaUserFriendsSolid} iconBg="bg-orange-500" borderColor="bg-orange-500"
                        label={t("reports.leads.conversionRate")}
                        value={isLoading ? "—" : <bdi>{`${reportData?.conversionRate ?? 0}%`}</bdi>} />
                    <StatCard icon={FaTachometerAlt} iconBg="bg-red-600" borderColor="bg-red-600"
                        label={t("reports.leads.averageScore")}
                        value={isLoading ? "—" : <bdi>{reportData?.averageLeadScore ?? 0}</bdi>} />
                </div>
            </div>

            {/* Graphs */}
            {isLoading ? <LoadingSkeleton /> : <GraphsSection reportData={reportData} />}
        </div>
    );
};

export default LeadReport;