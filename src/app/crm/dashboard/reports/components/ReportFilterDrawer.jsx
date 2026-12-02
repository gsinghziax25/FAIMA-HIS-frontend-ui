"use client";

import React from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { FiDownload } from "react-icons/fi";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { Button } from "@/components/ui/button";
import {
    Drawer,
    DrawerTrigger,
    DrawerContent,
    DrawerHeader,
    DrawerBody,
    DrawerFooter,
} from "@/components/ui/drawer";
import { useLeadSourcesQuery, useLeadStatusQuery } from "@/features/api/leadApi";
import { usePipelinesQuery } from "@/features/api/pipelineApi";
import { useT } from "@/lib/i18n/useT";

/**
 * Shared filter values shape:
 * {
 *   dateFrom: string | null,
 *   dateTo: string | null,
 *   groupBy: string | null,
 *   leadStatusId: string | null,
 *   leadSourceId: string | null,
 *   pipelineId: string | null,
 * }
 */

// Values are sent to the API; labels are translated at render (see groupByOptions below).
const GROUP_BY_VALUES = ["Status", "Source", "Owner", "Month"];

function FilterField({ label, children }) {
    return (
        <div className="mb-5">
            <label className="block text-sm font-medium text-gray-600 mb-1.5">{label}</label>
            {children}
        </div>
    );
}

/**
 * ReportFilterDrawer
 *
 * Props:
 *  - title          : string – report title shown in page header
 *  - filters        : object – current filter state
 *  - onChange       : (key, value) => void – update a single filter key
 *  - onApply        : () => void
 *  - onClear        : () => void
 *  - onExport       : () => void | undefined
 *  - isLoading      : bool
 *  - isExporting    : bool
 *  - activeCount    : number – number of active filters (badge)
 *  - drawerSize     : string – drawer width preset (default "md")
 */
export default function ReportFilterDrawer({
    title,
    filters,
    onChange,
    onApply,
    onClear,
    onExport,
    isLoading = false,
    isExporting = false,
    activeCount = 0,
    drawerSize = "md",
}) {
    const t = useT("crm");
    const { data: leadSourceData } = useLeadSourcesQuery();
    const { data: leadStatusData } = useLeadStatusQuery();
    const { data: pipelineData } = usePipelinesQuery();

    const sourceList = leadSourceData?.data || [];
    const statusList = leadStatusData?.data || [];
    const pipelineList = pipelineData?.data || [];

    const leadSourceOptions = sourceList.map((i) => ({ label: i.sourceName, value: i.id }));
    const leadStatusOptions = statusList.map((i) => ({ label: i.statusName, value: i.id }));
    const pipelineOptions = pipelineList.map((i) => ({ label: i.pipelineName, value: i.id }));
    const groupByLabels = {
        Status: t("reports.filters.groupByStatus"),
        Source: t("reports.filters.groupBySource"),
        Owner: t("reports.filters.groupByOwner"),
        Month: t("reports.filters.groupByMonth"),
    };
    const groupByOptions = GROUP_BY_VALUES.map((v) => ({ label: groupByLabels[v], value: v }));

    return (
        <div className="py-4 px-6 border-b border-gray-200 flex items-center justify-between">
            {/* Title */}
            <p className="text-gray-700 text-lg font-semibold">{title}</p>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
                {/* Filter drawer trigger */}
                <Drawer side="right" size={drawerSize}>
                    <DrawerTrigger>
                        <button className="relative inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer">
                            <SlidersHorizontal size={16} />
                            {t("reports.filters.filters")}
                            {activeCount > 0 && (
                                <span className="absolute -top-1.5 -end-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white">
                                    {activeCount}
                                </span>
                            )}
                        </button>
                    </DrawerTrigger>

                    <DrawerContent>
                        <DrawerHeader>{t("reports.filters.drawerTitle")}</DrawerHeader>

                        <DrawerBody>
                            {/* Date Range */}
                            <div className="mb-6">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{t("reports.filters.dateRange")}</p>
                                <FilterField label={t("reports.filters.from")}>
                                    <input
                                        type="date"
                                        value={filters.dateFrom || ""}
                                        onChange={(e) => onChange("dateFrom", e.target.value || null)}
                                        className="border border-gray-300 rounded-lg w-full px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                    />
                                </FilterField>
                                <FilterField label={t("reports.filters.to")}>
                                    <input
                                        type="date"
                                        value={filters.dateTo || ""}
                                        onChange={(e) => onChange("dateTo", e.target.value || null)}
                                        className="border border-gray-300 rounded-lg w-full px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                    />
                                </FilterField>
                            </div>

                            <div className="border-t border-gray-100 mb-6" />

                            {/* Group & Filters */}
                            <div className="mb-6">
                                <p className="text-xs font-semibold uppercase tracking-wider text-gray-400 mb-3">{t("reports.filters.groupAndFilter")}</p>
                                <FilterField label={t("reports.filters.groupBy")}>
                                    <CustomSelect
                                        options={groupByOptions}
                                        value={filters.groupBy ?? ""}
                                        onChange={(val) => onChange("groupBy", val ?? null)}
                                        placeholder={t("reports.filters.selectGroup")}
                                    />
                                </FilterField>
                                <FilterField label={t("reports.filters.leadStatus")}>
                                    <CustomSelect
                                        options={leadStatusOptions}
                                        value={filters.leadStatusId ?? ""}
                                        onChange={(val) => onChange("leadStatusId", val ?? null)}
                                        placeholder={t("reports.filters.allStatuses")}
                                    />
                                </FilterField>
                                <FilterField label={t("reports.filters.leadSource")}>
                                    <CustomSelect
                                        options={leadSourceOptions}
                                        value={filters.leadSourceId ?? ""}
                                        onChange={(val) => onChange("leadSourceId", val ?? null)}
                                        placeholder={t("reports.filters.allSources")}
                                    />
                                </FilterField>
                                <FilterField label={t("reports.filters.pipeline")}>
                                    <CustomSelect
                                        options={pipelineOptions}
                                        value={filters.pipelineId ?? ""}
                                        onChange={(val) => onChange("pipelineId", val ?? null)}
                                        placeholder={t("reports.filters.allPipelines")}
                                    />
                                </FilterField>
                            </div>
                        </DrawerBody>

                        <DrawerFooter>
                            {activeCount > 0 && (
                                <Button onClick={onClear} variant="outline" className="border-gray-300">
                                    <X size={14} className="me-1" />
                                    {t("reports.filters.clear")}
                                </Button>
                            )}
                            <Button onClick={onApply} disabled={isLoading} variant="danger">
                                {isLoading ? t("reports.filters.applying") : t("reports.filters.apply")}
                            </Button>
                        </DrawerFooter>
                    </DrawerContent>
                </Drawer>

                {/* Export button */}
                {onExport && (
                    <Button
                        onClick={onExport}
                        disabled={isExporting}
                        variant="outline"
                        title={t("reports.filters.export")}
                        aria-label={t("reports.filters.export")}
                        className="border-gray-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
                    >
                        <FiDownload className="w-4 h-4" />
                        {isExporting && <span className="ms-1 text-sm">…</span>}
                    </Button>
                )}
            </div>
        </div>
    );
}
