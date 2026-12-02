"use client";
import React, { useMemo } from "react";
import DataTable from "@/components/reuseableComponents/DataTable";
import { buildMandatoryColumns } from "./mandatoryColumns";
import { useT } from "@/lib/i18n/useT";


const MandatoryTableSkeleton = () => (
    <div className="space-y-3 p-4">
        {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4 animate-pulse">
                <div className="h-9 w-8 rounded bg-gray-200" />
                <div className="h-9 flex-1 rounded bg-gray-200" />
                <div className="h-9 w-40 rounded bg-gray-200" />
                <div className="h-9 w-20 rounded bg-gray-200" />
                <div className="h-9 w-28 rounded bg-gray-200" />
                <div className="h-9 w-10 rounded bg-gray-200" />
            </div>
        ))}
    </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders the Mandatory Vitals section with a DataTable whose Value column
 * embeds an RHF Controller / Input per row.
 *
 * Props:
 *   mandatoryVitals     - { vitals: [...], totalVitals: number }
 *   isLoading           - boolean
 *   control             - RHF control
 *   errors              - RHF formState.errors
 *   watch               - RHF watch
 */
const MandatoryVitalTable = ({
    mandatoryVitals,
    isLoading,
    control,
    errors,
    watch,
}) => {
    const t = useT("opd");
    const vitals = mandatoryVitals?.vitals ?? [];

    // Rebuild columns only when vitals list or RHF references change
    const columns = useMemo(
        () => buildMandatoryColumns({ control, errors, watch, vitals, t }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [control, errors, watch, vitals.length, t]
    );

    return (
        <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
            {/* Section header */}
            <div className="px-5 pt-5 pb-3 border-b border-gray-100">
                <p className="text-sm font-semibold text-[#446986]">
                    {t("vitals.mandatory.title")}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                    {t("vitals.mandatory.subtitle")}
                </p>
            </div>

            {/* Table */}
            {isLoading ? (
                <MandatoryTableSkeleton />
            ) : vitals.length === 0 ? (
                <p className="text-sm text-gray-500 px-5 py-6">
                    {t("vitals.mandatory.empty")}
                </p>
            ) : (
                <DataTable
                    columns={columns}
                    data={vitals}
                    height="auto"
                    cardShow="true"
                    showSearchAndFilter={false}
                    showGlobalSearch={false}
                />
            )}
        </div>
    );
};

export default MandatoryVitalTable;
