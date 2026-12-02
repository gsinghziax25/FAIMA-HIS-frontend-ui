"use client";
import React, { useMemo } from "react";
import { useWatch } from "react-hook-form";
import DataTable from "@/components/reuseableComponents/DataTable";
import { buildAdditionalColumns } from "./additionalColumns";
import { useT } from "@/lib/i18n/useT";

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders the Additional (Optional) Vitals section.
 *
 * Props:
 *   fields            - useFieldArray fields array
 *   control           - RHF control
 *   errors            - RHF formState.errors
 *   setValue          - RHF setValue
 *   onAppend          - () => void  — adds a new empty row
 *   onRemove          - (index) => void — removes a row
 *   loadOptions       - async (search, page, isRequired) => { options, hasMore }
 *   occupiedVitalIds  - Set of already-selected vitalType IDs (mandatory + other additional rows)
 */
const AdditionalVitalTable = ({
    fields,
    control,
    errors,
    setValue,
    onAppend,
    onRemove,
    loadOptions,
    occupiedVitalIds,
}) => {
    const t = useT("opd");
    // ── Reactive row values ───────────────────────────────────────────────────
    // Watch the entire additionalVitals array so we can embed live values into
    // each row object that DataTable passes to render(row).
    // DataTable only passes (row, extraProps) — no rowIndex — so the RHF index
    // must be carried inside the row itself.
    const liveRows = useWatch({ control, name: "additionalVitals" }) ?? [];

    // ── Stable row objects passed to DataTable ────────────────────────────────
    // Each row has:
    //   _rhfIndex       – the actual position in the RHF field array
    //   _unit           – current unit value (for read-only Unit cell)
    //   _referenceRange – formatted range string (for Reference Range cell)
    //   id              – RHF field UUID (React key for DataTable rows)
    const rowsWithMeta = useMemo(
        () =>
            fields.map((field, index) => {
                const live = liveRows[index] ?? {};
                const min = live.referenceRangeMin;
                const max = live.referenceRangeMax;
                const unit = live.unit ?? "";
                const referenceRange =
                    min != null && max != null
                        ? `${min} – ${max}${unit ? ` ${unit}` : ""}`
                        : "—";

                return {
                    ...field,          // includes RHF's `id` UUID (used as React key by DataTable)
                    _rhfIndex: index,
                    _unit: unit,
                    _referenceRange: referenceRange,
                };
            }),
        // Rebuild when field count, live values, or the RHF field objects change
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [fields, liveRows]
    );

    // ── Columns ───────────────────────────────────────────────────────────────
    const columns = useMemo(
        () =>
            buildAdditionalColumns({
                control,
                errors,
                setValue,
                onRemove,
                loadOptions,
                occupiedVitalIds,
                t,
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [control, errors, setValue, onRemove, loadOptions, occupiedVitalIds, t]
    );

    return (
        <div className="border border-gray-200 rounded-xl bg-white">
            {/* Section header row */}
            <div className="px-5 pt-5 pb-3 border-b border-gray-100 flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-semibold text-[#446986]">
                        {t("vitals.additional.title")}{" "}
                        <span className="text-gray-400 font-normal">({t("common.optional")})</span>
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {t("vitals.additional.subtitle")}
                    </p>
                </div>

                {/* Add More Vital button */}
                <button
                    type="button"
                    onClick={onAppend}
                    className="shrink-0 inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors shadow-sm"
                >
                    <svg
                        className="w-4 h-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2.5}
                        aria-hidden="true"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    {t("vitals.additional.addMore")}
                </button>
            </div>

            {/* Table (only rendered when rows exist) */}
            {rowsWithMeta.length > 0 ? (
                <DataTable
                    columns={columns}
                    data={rowsWithMeta}
                    height="auto"
                    cardShow="true"
                    showSearchAndFilter={false}
                    showGlobalSearch={false}
                />
            ) : (
                <p className="text-sm text-gray-400 px-5 py-5 text-center italic">
                    {t("vitals.additional.empty")}
                </p>
            )}

            {/* Footer note */}
            <div className="px-5 py-3 border-t border-gray-100 flex items-center gap-2">
                <svg
                    className="w-4 h-4 text-amber-500 shrink-0"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                >
                    <path
                        fillRule="evenodd"
                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                        clipRule="evenodd"
                    />
                </svg>
                <span className="text-xs text-gray-500">
                    {t("vitals.additional.footerNote")}
                </span>
            </div>
        </div>
    );
};

export default AdditionalVitalTable;
