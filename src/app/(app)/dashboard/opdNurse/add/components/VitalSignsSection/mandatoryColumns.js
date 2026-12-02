"use client";
import React from "react";
import { Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";

const StatusCell = ({ value, t }) => {
    const filled = String(value ?? "").trim() !== "";
    if (filled) {
        return (
            <span
                title={t("vitals.mandatory.valueEntered")}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-green-100"
            >
                <svg
                    className="w-4 h-4 text-green-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2.5}
                    aria-hidden="true"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
            </span>
        );
    }
    return (
        <span
            title={t("vitals.mandatory.awaitingValue")}
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-gray-100"
        >
            <span className="w-3 h-3 rounded-full bg-gray-300" />
        </span>
    );
};

// ─────────────────────────────────────────────────────────────────────────────
// Column builder
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Builds DataTable column definitions for the Mandatory Vitals section.
 *
 * @param {object}  params
 * @param {object}  params.control  - RHF control object
 * @param {object}  params.errors   - RHF formState.errors
 * @param {function} params.watch   - RHF watch function
 * @param {Array}   params.vitals   - mandatory vitals array from API
 * @param {function} params.t       - useT("opd") translator
 */
export const buildMandatoryColumns = ({ control, errors, watch, vitals = [], t }) => [
    // {
    //     header: "#",
    //     accessor: "index",
    //     render: (_row, _col, rowIndex) => (
    //         <span className="text-gray-500 font-medium">{rowIndex + 1}</span>
    //     ),
    // },
    {
        header: (
            <span>
                {t("vitals.columns.vitalType")} <span className="text-red-500">*</span>
            </span>
        ),
        accessor: "name",
        render: (row) => (
            <span className="font-medium text-gray-800">{row.name}</span>
        ),
    },
    {
        header: (
            <span>
                {t("vitals.columns.value")} <span className="text-red-500">*</span>
            </span>
        ),
        accessor: "value",
        render: (row) => {
            const fieldName = `mandatory.${row.id}`;
            const fieldError = errors?.mandatory?.[row.id];
            const placeholder = buildPlaceholder(row, t);

            return (
                <div className="min-w-[160px]">
                    <Controller
                        name={fieldName}
                        control={control}
                        rules={{
                            required: t("vitals.mandatory.valueRequired", { name: row.name }),
                        }}
                        render={({ field }) => (
                            <Input
                                {...field}
                                type="number"
                                placeholder={placeholder}
                                className={
                                    fieldError
                                        ? "border-red-400 focus:ring-red-400"
                                        : ""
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
        header: t("vitals.columns.referenceRange"),
        accessor: "referenceRange",
        render: (row) =>
            row.referenceRangeMin != null && row.referenceRangeMax != null ? (
                <span className="text-gray-600 text-sm">
                    <bdi>{row.referenceRangeMin} – {row.referenceRangeMax}</bdi>
                     {/* <span className="text-gray-600 text-sm ml-1">{row.unit ?? "—"}</span> */}
                </span>
                
            ) : (
                <span className="text-gray-400 text-sm">—</span>
            ),
    },
    {
        header: t("vitals.columns.unit"),
        accessor: "unit",
        render: (row) => (
            <span className="text-gray-600 text-sm"><bdi>{row.unit ?? "—"}</bdi></span>
        ),
    },
    {
        header: t("vitals.columns.status"),
        accessor: "status",
        render: (row) => {
            // eslint-disable-next-line react-hooks/rules-of-hooks
            const value = watch(`mandatory.${row.id}`);
            return <StatusCell value={value} t={t} />;
        },
    },
];

// ─────────────────────────────────────────────────────────────────────────────
// Internal helpers
// ─────────────────────────────────────────────────────────────────────────────

function buildPlaceholder(vital, t) {
    if (vital.referenceRangeMin != null && vital.referenceRangeMax != null) {
        return t("vitals.mandatory.placeholderExample", {
            value: vital.referenceRangeMin,
        });
    }
    return t("vitals.mandatory.placeholderEnter");
}
