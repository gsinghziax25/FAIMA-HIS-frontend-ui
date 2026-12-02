"use client";

import { generatePagination } from "@/utils/paginationUtils";
import { ArrowLeft, ArrowRight } from "lucide-react";
import React, { useMemo } from "react";
import CustomSelect from "../formbuilder/CustomSelect";
import { useT } from "@/lib/i18n/useT";
// import { generatePagination } from "./utils/paginationUtils";

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];
const pageSizeOptions = [
  { label: "10", value: 10 },
  { label: "25", value: 25 },
  { label: "50", value: 50 },
  { label: "100", value: 100 },
];

function DataTablePagination({
  pageNumber = 1,
  pageSize = 10,
  totalRecords = 0,
  totalPages = 0,
  hasPreviousPage = false,
  hasNextPage = false,
  onPageChange,
  onPageSizeChange,
}) {
  const t = useT("shell");
  /*
  |--------------------------------------------------------------------------
  | Record Summary
  |--------------------------------------------------------------------------
  */

  const { startRecord, endRecord } = useMemo(() => {
    if (!totalRecords) {
      return {
        startRecord: 0,
        endRecord: 0,
      };
    }

    const start = (pageNumber - 1) * pageSize + 1;

    const end = Math.min(pageNumber * pageSize, totalRecords);

    return {
      startRecord: start,
      endRecord: end,
    };
  }, [pageNumber, pageSize, totalRecords]);

  /*
  |--------------------------------------------------------------------------
  | Smart Pagination
  |--------------------------------------------------------------------------
  */

  const pages = useMemo(() => {
    return generatePagination(pageNumber, totalPages);
  }, [pageNumber, totalPages]);

  const handlePageSizeChange = (e) => {
    onPageSizeChange?.(Number(e.target.value));
  };

  return (
    <div className="mt-4  border-neutral-200 bg-white px-4 py-3">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Records Summary */}

        <div className="text-sm text-neutral-600">
          {totalRecords === 0 ? (
            <span>{t("pagination.showingNone")}</span>
          ) : (
            <span>
              {t("pagination.showing", {
                from: startRecord,
                to: endRecord,
                total: totalRecords,
              })}
            </span>
          )}
        </div>

        {/* Controls */}

        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Page Size */}
          <div className="flex items-center gap-2">
            <label className="text-sm text-neutral-600 whitespace-nowrap">
              {t("pagination.rowsPerPage")}
            </label>

            <div className="w-24">
              <CustomSelect
                name="rowsPerPage"
                value={pageSize}
                options={pageSizeOptions}
                placeholder={t("pagination.rows")}
                onChange={(value) => {
                  onPageSizeChange?.(Number(value));
                }}
              />
            </div>
          </div>

          {/* Navigation */}

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={t("pagination.previousPage")}
              disabled={!hasPreviousPage}
              onClick={() => onPageChange?.(pageNumber - 1)}
              className="
                inline-flex
                h-9
                items-center
                rounded-lg
                border
                border-neutral-300
                px-3
                text-sm
                font-medium
                text-neutral-700
                transition
                hover:bg-neutral-50
                disabled:cursor-not-allowed
                disabled:opacity-50
                focus-visible:ring-2
                focus-visible:ring-neutral-400 cursor-pointer
              "
            >
              <ArrowLeft className="w-4 h-4 me-1 rtl:rotate-180" /> {t("pagination.previous")}
            </button>

            {/* Page Numbers */}

            <nav
              aria-label={t("pagination.label")}
              className="hidden md:flex items-center gap-1"
            >
              {pages.map((page, index) => {
                if (page === "...") {
                  return (
                    <span
                      key={`ellipsis-${index}`}
                      className="px-2 text-neutral-400"
                    >
                      ...
                    </span>
                  );
                }

                const isActive = page === pageNumber;

                return (
                  <button
                    key={page}
                    type="button"
                    aria-current={isActive ? "page" : undefined}
                    onClick={() => onPageChange?.(page)}
                    className={`
                      h-9
                      min-w-9
                      rounded-lg
                      text-sm
                      transition
                      focus-visible:ring-2
                      focus-visible:ring-neutral-400 cursor-pointer
                      ${
                        isActive
                          ? "bg-red-600 text-white"
                          : "border border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50"
                      }
                    `}
                  >
                    {page}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              aria-label={t("pagination.nextPage")}
              disabled={!hasNextPage}
              onClick={() => onPageChange?.(pageNumber + 1)}
              className="
                inline-flex
                h-9
                items-center
                rounded-lg
                border
                border-neutral-300
                px-3
                text-sm
                font-medium
                text-neutral-700
                transition
                hover:bg-neutral-50
                disabled:cursor-not-allowed
                disabled:opacity-50
                focus-visible:ring-2
                focus-visible:ring-neutral-400 cursor-pointer
              "
            >
              {t("pagination.next")} <ArrowRight className="w-4 h-4 ms-1 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DataTablePagination;
