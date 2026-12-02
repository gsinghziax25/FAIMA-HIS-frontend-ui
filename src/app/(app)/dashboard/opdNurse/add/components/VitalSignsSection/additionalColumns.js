"use client";
import React from "react";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";

// ─────────────────────────────────────────────────────────────────────────────
// Delete icon
// ─────────────────────────────────────────────────────────────────────────────

const TrashIcon = () => (
    <svg
        className="w-4 h-4"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
        aria-hidden="true"
    >
        <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        />
    </svg>
);

// ─────────────────────────────────────────────────────────────────────────────
// Column builder
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Builds DataTable column definitions for the Additional (Optional) Vitals section.
 *
 * IMPORTANT: DataTable calls render(row, extraProps) — it does NOT pass rowIndex.
 * The RHF array index is therefore embedded in each row as `row._rhfIndex` by
 * AdditionalVitalTable before passing data to DataTable.
 *
 * @param {object}   params
 * @param {object}   params.control          - RHF control
 * @param {object}   params.errors           - RHF formState.errors
 * @param {function} params.setValue         - RHF setValue
 * @param {function} params.onRemove         - remove(index) callback
 * @param {function} params.loadOptions      - async (search, page) => { options, hasMore }
 * @param {Set}      params.occupiedVitalIds - Set of vitalType IDs already in use
 * @param {function} params.t                - useT("opd") translator
 */
export const buildAdditionalColumns = ({
    control,
    errors,
    setValue,
    onRemove,
    loadOptions,
    occupiedVitalIds,
    t,
}) => [
    {
        header: t("vitals.columns.index"),
        accessor: "_rhfIndex",
        render: (row) => (
            <span className="text-gray-500 font-medium">{row._rhfIndex + 1}</span>
        ),
    },
    {
        header: (
            <span>
                {t("vitals.columns.vitalType")} <span className="text-red-500">*</span>
            </span>
        ),
        accessor: "vitalTypeId",
        render: (row) => {
            const idx = row._rhfIndex;
            const fieldName = `additionalVitals.${idx}.vitalTypeId`;
            const fieldError = errors?.additionalVitals?.[idx]?.vitalTypeId;

            return (
                <div className="min-w-[180px]">
                    <Controller
                        name={fieldName}
                        control={control}
                        rules={{ required: t("vitals.additional.vitalTypeRequired") }}
                        render={({ field }) => (
                            <Select
                                value={field.value}
                                onChange={(value, rawOption) => {
                                    field.onChange(value);
                                    // Auto-populate dependent fields from the raw option
                                    setValue(
                                        `additionalVitals.${idx}.vitalTypeName`,
                                        rawOption?.name ?? rawOption?.label ?? ""
                                    );
                                    setValue(
                                        `additionalVitals.${idx}.unit`,
                                        rawOption?.unit ?? ""
                                    );
                                    // Store range so AdditionalVitalTable can build _referenceRange
                                    setValue(
                                        `additionalVitals.${idx}.referenceRangeMin`,
                                        rawOption?.referenceRangeMin ?? null
                                    );
                                    setValue(
                                        `additionalVitals.${idx}.referenceRangeMax`,
                                        rawOption?.referenceRangeMax ?? null
                                    );
                                }}
                                loadOptions={buildFilteredLoadOptions(
                                    loadOptions,
                                    occupiedVitalIds,
                                    field.value
                                )}
                                getOptionLabel={(opt) => opt?.name ?? opt?.label ?? ""}
                                getOptionValue={(opt) => opt?.id ?? opt?.value}
                                placeholder={t("vitals.additional.selectVitalType")}
                                searchPlaceholder={t("vitals.additional.searchVitals")}
                                debounceMs={300}
                                className={fieldError ? "border-red-400" : ""}
                            />
                        )}
                    />
                    {fieldError && (
                        <p className="text-red-500 text-xs mt-1">
                            {fieldError.message}
                        </p>
                    )}
                </div>
            );
        },
    },
    {
        header: (
            <span>
                {t("vitals.columns.value")} <span className="text-red-500">*</span>
            </span>
        ),
        accessor: "value",
        render: (row) => {
            const idx = row._rhfIndex;
            const fieldName = `additionalVitals.${idx}.value`;
            const fieldError = errors?.additionalVitals?.[idx]?.value;

            return (
                <div className="min-w-[140px]">
                    <Controller
                        name={fieldName}
                        control={control}
                        rules={{ required: t("vitals.additional.valueRequired") }}
                        render={({ field }) => (
                            <Input
                                {...field}
                                type="text"
                                placeholder={t("vitals.mandatory.placeholderEnter")}
                                className={
                                    fieldError ? "border-red-400 focus:ring-red-400" : ""
                                }
                                aria-invalid={!!fieldError}
                            />
                        )}
                    />
                    {fieldError && (
                        <p className="text-red-500 text-xs mt-1">
                            {fieldError.message}
                        </p>
                    )}
                </div>
            );
        },
    },
    {
        header: t("vitals.columns.unit"),
        accessor: "_unit",
        render: (row) => (
            <div className="min-w-[80px]">
                <Input
                    value={row._unit ?? ""}
                    readOnly
                    tabIndex={-1}
                    placeholder="—"
                    className="bg-gray-50 text-gray-600 cursor-default"
                />
            </div>
        ),
    },
    {
        header: t("vitals.columns.referenceRange"),
        accessor: "_referenceRange",
        render: (row) => (
            <span className="text-gray-600 text-sm whitespace-nowrap">
                <bdi>{row._referenceRange ?? "—"}</bdi>
            </span>
        ),
    },
    {
        header: t("vitals.columns.action"),
        accessor: "action",
        render: (row) => (
            <button
                type="button"
                onClick={() => onRemove(row._rhfIndex)}
                title={t("vitals.additional.removeRow")}
                aria-label={t("vitals.additional.removeRow")}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors"
            >
                <TrashIcon />
            </button>
        ),
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Internal: wrap loadOptions to disable already-occupied vitals
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Wraps the raw loadOptions function so that any vital whose id is in
 * `occupiedVitalIds` — except the one currently selected in this row —
 * gets `disabled: true`, preventing duplicate selection.
 */
function buildFilteredLoadOptions(loadOptions, occupiedVitalIds, currentRowVitalId) {
    if (typeof loadOptions !== "function") return undefined;

    return async (search, page) => {
        // Fetch non-mandatory vitals only (isRequired: false is applied in index.jsx)
        const result = await loadOptions(search, page);
        const options = Array.isArray(result) ? result : (result?.options ?? []);
        const hasMore = Array.isArray(result) ? false : Boolean(result?.hasMore);

        const filteredOptions = options.map((opt) => {
            const id = opt?.id ?? opt?.value;
            const isOccupied = occupiedVitalIds.has(id) && id !== currentRowVitalId;
            return isOccupied ? { ...opt, disabled: true } : opt;
        });

        return { options: filteredOptions, hasMore };
    };
}
