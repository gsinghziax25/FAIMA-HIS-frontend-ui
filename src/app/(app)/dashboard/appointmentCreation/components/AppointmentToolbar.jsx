"use client";

import { useMemo } from "react";
import { FiSearch } from "react-icons/fi";
import { RotateCcw, X } from "lucide-react";
import Select from "@/components/ui/Select"; // adjust to your Select path
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getStatusOptions,
  DUMMY_LOCATIONS,
  DUMMY_PROVIDERS,
} from "../constants/appointmentFilters";

export default function AppointmentToolbar({
  t,
  search,
  onSearchChange,
  filters,
  onFilterChange,
  onReset,
  showStatus,
}) {
  // "" option = "All" — Select treats "" as empty, so the placeholder shows
  const withAll = (options, label) => [{ value: "", label }, ...options];

  const fields = useMemo(
    () =>
      [
        showStatus && {
          key: "status",
          placeholder: t("list.filters.allStatuses"),
          options: withAll(getStatusOptions(t), t("list.filters.allStatuses")),
          searchable: false,
        },
        {
          key: "location",
          placeholder: t("list.filters.allLocations"),
          options: withAll(DUMMY_LOCATIONS, t("list.filters.allLocations")),
        },
        {
          key: "provider",
          placeholder: t("list.filters.allProviders"),
          options: withAll(DUMMY_PROVIDERS, t("list.filters.allProviders")),
        },
      ].filter(Boolean),
    [showStatus, t]
  );

  const activeCount =
    (search ? 1 : 0) +
    fields.filter((f) => filters[f.key] != null).length;

  return (
    <div className="mb-4 flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-3 shadow-[0_1px_2px_rgba(16,24,40,0.04)] lg:flex-row lg:items-center">
      {/* Search */}
      <div className="relative w-full lg:max-w-md lg:flex-1">
        <FiSearch className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value.replace(/^\s+/, ""))}
          placeholder={t("list.searchPlaceholder")}
          className="h-10 ps-9 pe-9 border-gray-300 focus:border-red-500 focus:ring-1 focus:ring-red-200"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            aria-label={t("list.filters.clearSearch")}
            className="absolute end-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 lg:ms-auto">
        {fields.map((f) => (
          <div key={f.key} className="w-full sm:w-48">
            <Select
              value={filters[f.key] ?? ""}
              onChange={(v) => onFilterChange(f.key, v)}
              options={f.options}
              placeholder={f.placeholder}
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
          {t("list.filters.reset")}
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