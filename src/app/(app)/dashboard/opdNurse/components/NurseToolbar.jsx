"use client";

import { useMemo } from "react";
import { FiSearch } from "react-icons/fi";
import { RotateCcw, X } from "lucide-react";
import Select from "@/components/ui/Select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import DateTimeRangePicker from "@/components/DateTimeRangePicker";

const withAll = (options, label) => [{ value: "", label }, ...options];

export default function NurseToolbar({
  t,
  search,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  filters,
  onFilterChange,
  onReset,
  activeCount,
  statusOptions,
  providerOptions,
  appointmentTypeOptions,
}) {
  const fields = useMemo(
    () => [
      { key: "Statuses",          label: t("nurseList.filters.statusPlaceholder"),          options: statusOptions, searchable: false },
      { key: "ProviderId",        label: t("nurseList.filters.providerPlaceholder"),        options: providerOptions },
      { key: "AppointmentTypeId", label: t("nurseList.filters.appointmentTypePlaceholder"), options: appointmentTypeOptions },
    ],
    [t, statusOptions, providerOptions, appointmentTypeOptions]
  );

  return (
    <div className="mt-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] xl:flex-row xl:items-center">
      {/* Search */}
      <div className="relative w-full xl:max-w-sm xl:flex-1">
        <FiSearch className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value.replace(/^\s+/, ""))}
          placeholder={t("nurseList.searchPlaceholder")}
          className="h-10 ps-9 pe-9 border-gray-300 focus:border-red-500 focus:ring-1 focus:ring-red-200"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label={t("nurseList.filters.clearSearch")}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Date + filters */}
      <div className="flex flex-wrap items-center gap-2 xl:ms-auto">
        <div className="w-full sm:w-64">
          <DateTimeRangePicker
            value={dateRange}
            onChange={onDateRangeChange}
            showTime={false}
            showPresets
            placeholder={t("nurseList.dateRangePlaceholder")}
            maxDate={new Date()}
          />
        </div>

        {fields.map((f) => (
          <div key={f.key} className="w-full sm:w-44">
            <Select
              value={filters[f.key] ?? ""}
              onChange={(v) => onFilterChange(f.key, v)}
              options={withAll(f.options, f.label)}
              placeholder={f.label}
              searchable={f.searchable ?? true}
              className="h-10"
            />
          </div>
        ))}

        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          disabled={activeCount === 0}
          className="h-10 gap-1.5 border-gray-300"
        >
          <RotateCcw className="h-4 w-4" />
          {t("common.reset")}
          {activeCount > 0 && (
            <span className="ms-1 rounded-full bg-red-600 px-1.5 text-[10px] font-semibold text-white">
              {activeCount}
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}