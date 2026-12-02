"use client";
import React, {
  useState,
  useMemo,
  useRef,
  useEffect,
  useCallback,
} from "react";
import { FaSort, FaSortUp, FaSortDown, FaEllipsisV } from "react-icons/fa";
import { useDirection } from "@/context/DirectionContext";
import { Button } from "../ui/button";
import CustomSelect from "../formbuilder/CustomSelect";
import { RxCross1, RxCross2 } from "react-icons/rx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Input } from "../ui/input";
import { CiFilter } from "react-icons/ci";
import DataTablePagination from "../../components/reuseableComponents/DataTablePagination";
import { Inbox, SearchX } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

export default function DataTable({
  columns,
  data = [], // full dataset — always pass full data here
  height = undefined,
  notfound = undefined,
  cardShow = undefined,
  variant = undefined,
  pageName = "",
  showSearchAndFilter = true,
  showGlobalSearch = true,
  onFilteredDataChange = undefined, // callback(filteredArray) — fires when search/filter/sort changes
  paginatedData = undefined, // sliced page data from parent — if provided, this is what renders in rows
  onSearchChange = undefined,
  extraProps = {},
  rowClassName = undefined,
  pagination = false,
  loading = false,
  headerClassName = "",
  searchPlaceholder= undefined,
}) {
  const { direction } = useDirection();
  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar") ?? false;
  const isRtl = direction === "rtl";
  const t = useT("shell");

  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });

  const handleSort = (accessor) => {
    if (!accessor) return;
    setSortConfig((prev) => ({
      key: accessor,
      direction:
        prev.key === accessor && prev.direction === "asc" ? "desc" : "asc",
    }));
  };

  const [globalSearch, setGlobalSearch] = useState("");
  const [showAdvancedFilter, setShowAdvancedFilter] = useState(false);
  const [columnFilters, setColumnFilters] = useState({});
  const [pendingFilters, setPendingFilters] = useState({});
  const [pendingSortKey, setPendingSortKey] = useState(null);
  const [pendingSortDir, setPendingSortDir] = useState("asc");

  const filterPanelRef = useRef(null);
  const filterBtnRef = useRef(null);

  const filterableColumns = columns?.filter((c) => {
    if (c.allowFilter === false) return false;

    return (
      c.accessor &&
      c.accessor !== "actions" &&
      c.accessor !== "action" &&
      c.accessor !== "select" &&
      c.accessor !== "isActive" &&
      c.accessor !== "srNo" &&
      c.type !== "checkbox" &&
      c.isCheckbox !== true &&
      c.isAction !== true &&
      typeof c.header === "string" &&
      c.header.trim() !== ""
    );
  });

  const [filterPanelPos, setFilterPanelPos] = useState({ top: 0, right: 0 });

  const recalcPos = useCallback(() => {
    if (filterBtnRef.current) {
      const rect = filterBtnRef.current.getBoundingClientRect();
      setFilterPanelPos({
        top: rect.bottom + 6,
        right: window.innerWidth - rect.right,
      });
    }
  }, []);

  const openAdvancedFilter = () => {
    if (showAdvancedFilter) {
      setShowAdvancedFilter(false);
      return;
    }
    recalcPos();
    setPendingFilters({ ...columnFilters });
    setPendingSortKey(sortConfig.key);
    setPendingSortDir(sortConfig.direction);
    setShowAdvancedFilter(true);
  };

  useEffect(() => {
    if (!showAdvancedFilter) return;
    window.addEventListener("scroll", recalcPos, true);
    return () => window.removeEventListener("scroll", recalcPos, true);
  }, [showAdvancedFilter, recalcPos]);

  const applyAdvancedFilter = () => {
    setColumnFilters({ ...pendingFilters });
    if (pendingSortKey) {
      setSortConfig({ key: pendingSortKey, direction: pendingSortDir });
    }
    setShowAdvancedFilter(false);
  };

  const clearAdvancedFilter = () => {
    setPendingFilters({});
    setColumnFilters({});
    setPendingSortKey(null);
    setPendingSortDir("asc");
    setSortConfig({ key: null, direction: "asc" });
    setShowAdvancedFilter(false);
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (
        filterPanelRef.current &&
        !filterPanelRef.current.contains(e.target) &&
        filterBtnRef.current &&
        !filterBtnRef.current.contains(e.target)
      ) {
        setShowAdvancedFilter(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const [filterPopup, setFilterPopup] = useState({
    show: false,
    x: 0,
    y: 0,
    width: 0,
  });
  const [filterDropdown, setFilterDropdown] = useState(null);
  const [filterColumn, setFilterColumn] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [showFilter, setShowFilter] = useState(false);

  const searchableColumns = filterableColumns;
  const tableContainerRef = useRef();

  const getColumn = useCallback(
    (accessor) => columns?.find((col) => col.accessor === accessor),
    [columns]
  );

  const matchesSearchValue = useCallback((rawValue, query, col) => {
    const normalizedValue = (rawValue ?? "").toString().toLowerCase();

    if (col?.exactSearch) {
      return normalizedValue.split(/\s+/).includes(query);
    }

    return normalizedValue.includes(query);
  }, []);

  // This always runs on the FULL data prop — never on the sliced paginatedData
  const sortedData = useMemo(() => {
    let filtered = data || [];

    if (globalSearch.trim()) {
      const q = globalSearch.trim().toLowerCase();
      filtered = filtered.filter((row) =>
        columns.some((col) => {
          if (!col.accessor) return false;
          return matchesSearchValue(row[col.accessor], q, col);
        })
      );
    }

    Object.entries(columnFilters).forEach(([col, val]) => {
      if (col && val) {
        const q = val.trim().toLowerCase();
        const column = getColumn(col);
        filtered = filtered.filter((r) =>
          matchesSearchValue(r[col], q, column)
        );
      }
    });

    if (filterColumn && filterValue) {
      const q = filterValue.trim().toLowerCase();
      const column = getColumn(filterColumn);
      filtered = filtered.filter((r) =>
        matchesSearchValue(r[filterColumn], q, column)
      );
    }

    if (!sortConfig.key) return filtered;

    return [...filtered].sort((a, b) => {
      let valA = a[sortConfig.key] ?? "";
      let valB = b[sortConfig.key] ?? "";
      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();
      return valA < valB
        ? sortConfig.direction === "asc"
          ? -1
          : 1
        : valA > valB
          ? sortConfig.direction === "asc"
            ? 1
            : -1
          : 0;
    });
  }, [
    data,
    globalSearch,
    sortConfig,
    columnFilters,
    filterColumn,
    filterValue,
    columns,
    getColumn,
    matchesSearchValue,
  ]);

  // Fire callback to parent whenever filtered/sorted result changes
  // Parent uses this to update pagination
  useEffect(() => {
    if (onFilteredDataChange) {
      onFilteredDataChange(sortedData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    sortedData.length,
    globalSearch,
    columnFilters,
    sortConfig,
    filterColumn,
    filterValue,
  ]);

  const [internalPageNumber, setInternalPageNumber] = useState(1);
  const [internalPageSize, setInternalPageSize] = useState(10);

  const isPaginationControlled = typeof pagination === "object";
  const paginationPageNumber = isPaginationControlled
    ? pagination.pageNumber
    : internalPageNumber;
  const paginationPageSize = isPaginationControlled
    ? Number(pagination.pageSize || 10)
    : internalPageSize;
  const paginationTotalRecords = isPaginationControlled
    ? Number(
      pagination.totalRecords !== undefined
        ? pagination.totalRecords
        : sortedData.length
    )
    : sortedData.length;
  const paginationTotalPages = isPaginationControlled
    ? Number(
      pagination.totalPages !== undefined
        ? pagination.totalPages
        : Math.ceil(paginationTotalRecords / paginationPageSize)
    )
    : Math.ceil(sortedData.length / internalPageSize);
  const showPagination = Boolean(pagination);

  // What actually renders in the table rows:
  // - If parent passes paginatedData, render that (parent controls pagination)
  // - Otherwise fall back to sortedData (sliced if client-side pagination is active)
  const rowsToRender = useMemo(() => {
    if (paginatedData) return paginatedData;
    if (pagination) {
      const pageNum = isPaginationControlled
        ? paginationPageNumber
        : internalPageNumber;
      const pageSize = isPaginationControlled
        ? paginationPageSize
        : internalPageSize;
      if (sortedData.length > pageSize) {
        const start = (pageNum - 1) * pageSize;
        return sortedData.slice(start, start + pageSize);
      }
    }
    return sortedData;
  }, [
    paginatedData,
    sortedData,
    pagination,
    isPaginationControlled,
    paginationPageNumber,
    paginationPageSize,
    internalPageNumber,
    internalPageSize,
  ]);

  const handlePaginationPageChange = (pageNumber) => {
    if (pagination?.onPageChange) {
      pagination.onPageChange(pageNumber);
      return;
    }

    pagination?.setPagination?.((prev) => ({
      ...prev,
      pageNumber,
    }));
  };

  const handlePaginationPageSizeChange = (pageSize) => {
    if (pagination?.onPageSizeChange) {
      pagination.onPageSizeChange(pageSize);
      return;
    }

    pagination?.setPagination?.((prev) => ({
      ...prev,
      pageSize,
      pageNumber: 1,
    }));
  };

  const openFilterPopup = (col) => {
    setFilterColumn(col.accessor);
    setShowFilter(true);
  };

  const applyFilter = () => {
    setShowFilter(false);
    setFilterPopup({ ...filterPopup, show: false });
  };

  const clearFilter = () => {
    setFilterColumn("");
    setFilterValue("");
    setShowFilter(false);
    setFilterPopup({ ...filterPopup, show: false });
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!tableContainerRef.current?.contains(e.target)) {
        setFilterDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const lastColIndex = (columns?.length ?? 1) - 1;

  const getThRounding = (index) => {
    if (cardShow) return "";
    const isFirst = index === 0;
    const isLast = index === lastColIndex;
    if (isRtl) {
      if (isFirst) return "rounded-tr-lg";
      if (isLast) return "rounded-tl-lg";
    } else {
      if (isFirst) return "rounded-tl-lg";
      if (isLast) return "rounded-tr-lg";
    }
    return "";
  };

  const activeFilterCount =
    Object.values(columnFilters).filter(Boolean).length +
    (sortConfig.key ? 1 : 0);

  const skeletonRows = Array.from({ length: 5 });

  const DefaultEmptyState = () => (
    <div className="flex flex-col items-center justify-center py-14 px-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
        <Inbox className="h-8 w-8 text-slate-500" />
      </div>

      <h3 className="mt-5 text-lg font-semibold text-slate-800">
        {t("table.noData")}
      </h3>

      <p className="mt-2 max-w-md text-center text-sm text-slate-500">
        {t("table.noDataHint")}
      </p>

      {(globalSearch ||
        Object.values(columnFilters).some(Boolean) ||
        filterValue) && (
          <div className="mt-4 flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-sm text-amber-700">
            <SearchX className="h-4 w-4" />
            {t("table.noResults")}
          </div>
        )}
    </div>
  );

  const TableSkeletonCell = () => (
    <div className="h-4 w-full max-w-35 animate-pulse rounded bg-gray-200" />
  );

  const showToolbar = showGlobalSearch || showSearchAndFilter;

  return (
    <div
      ref={tableContainerRef}
      className={`relative w-full overflow-visible shadow-md ${!cardShow ? "rounded-b-lg" : ""
        } ${isRtl ? "text-right" : "text-left"}`}
      dir={direction}
    >
      {showToolbar && (
        <div
          className={`flex items-center gap-2 mb-2 me-2.5 ${isRtl ? "flex-row-reverse" : "flex-row"
            }`}
        >
          {showGlobalSearch && (
            <>
              <div className="relative p-4">
                <Input
                  value={globalSearch}
                  // onChange={(e) => setGlobalSearch(e.target.value)}
                  // for searching from parent component in all data not only paginated data
                  onChange={(e) => {
                    const value = e.target.value;
                    setGlobalSearch(value);
                    onSearchChange?.(value);
                  }}
                  // placeholder={t("table.search", { name: pageName })}
                  placeholder={
                    searchPlaceholder || t("table.search", { name: pageName })
                  }
                />
              </div>
              <div className="flex-1" />
            </>
          )}

          {showSearchAndFilter && (
            <div className="relative">
              <Button
                ref={filterBtnRef}
                onClick={openAdvancedFilter}
                title={t("table.filter")}
                variant="outline"
              >
                <CiFilter className="w-5 h-5" />
                {activeFilterCount > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 bg-red-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
            </div>
          )}
        </div>
      )}

      {showAdvancedFilter && (
        <div
          ref={filterPanelRef}
          className="fixed z-[9999] bg-white border border-gray-200 rounded-xl shadow-2xl w-72 flex flex-col"
          style={{
            top: filterPanelPos.top,
            right: filterPanelPos.right,
            minWidth: "260px",
            maxHeight: `calc(100vh - ${filterPanelPos.top}px - 16px)`,
          }}
        >
          <div className="flex items-center justify-between px-4 pt-4 pb-2 border-b border-gray-100 shrink-0">
            <span className="font-semibold text-gray-800 text-sm">
              {t("table.filterSort")}
            </span>
            <button
              onClick={() => setShowAdvancedFilter(false)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <RxCross2 className="w-4 h-4" />
            </button>
          </div>

          <div className="px-4 py-3 space-y-4 overflow-y-auto scrollbarstyle flex-1">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                {t("table.sortBy")}
              </p>
              <div className="space-y-2">
                <div className="flex flex-col items-start gap-2">
                  <select
                    value={pendingSortKey || ""}
                    onChange={(e) => setPendingSortKey(e.target.value || null)}
                    className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-400 bg-white text-gray-700"
                  >
                    <option value="">{t("table.selectColumn")}</option>
                    {filterableColumns
                      ?.filter((c) => c.sortable)
                      .map((col) => (
                        <option key={col.accessor} value={col.accessor}>
                          {col.header}
                        </option>
                      ))}
                  </select>
                  <div className="flex rounded-lg border border-gray-300 overflow-hidden shrink-0">
                    <button
                      onClick={() => setPendingSortDir("asc")}
                      className={`px-3 py-2 text-xs font-medium flex! items-end gap-1 transition-colors ${pendingSortDir === "asc"
                          ? "bg-red-600 text-white"
                          : "bg-white text-gray-600 hover:bg-gray-50"
                        }`}
                    >
                      <FaSortUp className="w-3 h-3" /> {t("table.asc")}
                    </button>
                    <button
                      onClick={() => setPendingSortDir("desc")}
                      className={`px-3 py-2 text-xs font-medium flex! gap-1 transition-colors border-s border-gray-300 ${pendingSortDir === "desc"
                          ? "bg-red-600 text-white"
                          : "bg-white text-gray-600 hover:bg-gray-50"
                        }`}
                    >
                      <FaSortDown className="w-3 h-3" /> {t("table.desc")}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100" />

            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                {t("table.filterColumns")}
              </p>
              <div className="space-y-3">
                {filterableColumns?.map((col) => (
                  <div key={col.accessor}>
                    <label className="block text-xs text-gray-600 font-medium mb-1">
                      {col.header}
                    </label>
                    {col.filterType === "select" ? (
                      <select
                        value={pendingFilters[col.accessor] || ""}
                        onChange={(e) =>
                          setPendingFilters((prev) => ({
                            ...prev,
                            [col.accessor]: e.target.value,
                          }))
                        }
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-400 bg-white text-gray-700"
                      >
                        <option value="">{t("table.all")}</option>
                        {(col.filterOptions || []).map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="relative">
                        <span className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400">
                          <svg
                            className="w-3.5 h-3.5"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z"
                            />
                          </svg>
                        </span>
                        <input
                          value={pendingFilters[col.accessor] || ""}
                          onChange={(e) =>
                            setPendingFilters((prev) => ({
                              ...prev,
                              [col.accessor]: e.target.value,
                            }))
                          }
                          placeholder={col.header}
                          className="w-full border border-gray-300 rounded-lg ps-8 pe-3 py-2 text-sm outline-none focus:ring-2 focus:ring-red-400 bg-white text-gray-700 placeholder-gray-400"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2 px-4 py-3 border-t border-gray-100 shrink-0">
            <button
              onClick={clearAdvancedFilter}
              className="flex-1 py-2 rounded-lg border border-gray-300 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              {t("table.clearAll")}
            </button>
            <button
              onClick={applyAdvancedFilter}
              className="flex-1 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 transition-colors"
            >
              {t("table.searchBtn")}
            </button>
          </div>
        </div>
      )}

      {showFilter && (
        <div className="absolute top-2 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-180 bg-white shadow-xl border border-gray-300 rounded-md p-4">
          <h4 className="text-sm font-semibold mb-3 lg:block hidden">
            {t("table.filterDataColumns")}
          </h4>
          <div className="flex justify-between gap-2 items-center lg:hidden">
            <h4 className="text-sm font-semibold mb-3">
              {t("table.filterDataColumns")}
            </h4>
            <Button variant="outline" onClick={clearFilter}>
              <RxCross2 className="w-8 h-8" />
            </Button>
          </div>

          <div className="lg:hidden">
            <div className="flex mt-5 gap-3 flex-col">
              <div>
                <CustomSelect
                  name="filterColumn"
                  options={[
                    { label: t("table.selectColumn"), value: "" },
                    ...searchableColumns.map((col) => ({
                      label: col.header,
                      value: col.accessor,
                    })),
                  ]}
                  value={filterColumn}
                  onChange={(val) => setFilterColumn(val)}
                />
              </div>
              {getColumn(filterColumn)?.filterType === "select" ? (
                <select
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                  className="border rounded-md px-3 py-2 mb-4 text-sm outline-none focus:ring-2 focus:ring-primary bg-white"
                >
                  <option value="">{t("table.all")}</option>
                  {(getColumn(filterColumn)?.filterOptions || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                  placeholder={t("table.enterSearchTerm")}
                  className="border rounded-md px-3 py-2 mb-4 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button onClick={applyFilter}>{t("table.apply")}</Button>
            </div>
          </div>

          <div className="lg:block hidden">
            <div className="flex gap-3 w-full">
              <Button
                variant="dangerOutline"
                onClick={clearFilter}
                className="hidden lg:flex h-10 w-10 items-center justify-center p-0"
              >
                <RxCross1 className="h-4 w-4" />
              </Button>
              <div className="mb-3">
                <CustomSelect
                  name="filterColumn"
                  options={[
                    { label: t("table.selectColumn"), value: "" },
                    ...searchableColumns.map((col) => ({
                      label: col.header,
                      value: col.accessor,
                    })),
                  ]}
                  value={filterColumn}
                  onChange={(val) => setFilterColumn(val)}
                />
              </div>
              {getColumn(filterColumn)?.filterType === "select" ? (
                <select
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                  className="border rounded-md px-3 py-2.5 mb-4 text-sm outline-none focus:ring-1 focus:ring-primary bg-white"
                >
                  <option value="">{t("table.all")}</option>
                  {(getColumn(filterColumn)?.filterOptions || []).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  value={filterValue}
                  onChange={(e) => setFilterValue(e.target.value)}
                  placeholder={t("table.enterSearchTerm")}
                  className="border rounded-md px-3 py-2.5 mb-4 text-sm outline-none focus:ring-1 focus:ring-primary"
                />
              )}
              <div className="flex justify-end gap-2">
                <Button onClick={applyFilter}>{t("table.apply")}</Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* i am removing scrollbarstyle from table so that scrollbar is visible */}
      <div
        className="overflow-auto relative w-full bg-white min-h-24"
        style={height ? { maxHeight: height } : undefined}
      >
        <table className="min-w-full table-auto text-sm border-collapse">
          <thead
            className={cn(
              "bg-primary text-white uppercase text-xs sticky top-0 z-10",
              headerClassName
            )}
          >
            <tr>
              {columns?.map((col, index) => (
                <th
                  key={index}
                  className={`group py-5 px-5.75 text-[14px] font-medium border-b border-gray-400 whitespace-nowrap
                    ${getThRounding(index)}
                    ${col.sortable ? "cursor-pointer select-none" : ""}`}
                  onClick={() => col.sortable && handleSort(col.accessor)}
                >
                  <div
                    dir={isArabic ? "rtl" : "ltr"}
                    className="flex w-full items-center justify-start gap-2"
                  >
                    {col.header}
                    {col.sortable &&
                      (sortConfig.key !== col.accessor ? (
                        <FaSort />
                      ) : sortConfig.direction === "asc" ? (
                        <FaSortUp />
                      ) : (
                        <FaSortDown />
                      ))}
                    {col.columnSearchable && (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          asChild
                          onClick={(e) => e.stopPropagation()}
                        >
                          <FaEllipsisV className="cursor-pointer text-md rotate-90 text-gray-300 hover:text-red-600" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          side="bottom"
                          align="center"
                          className="border border-gray-300 w-44"
                        >
                          <DropdownMenuLabel>{col.header}</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => openFilterPopup(col)}
                            className="cursor-pointer"
                          >
                            {t("table.filter")}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              skeletonRows.map((_, rowIndex) => (
                <tr
                  key={`skeleton-${rowIndex}`}
                  className="border-b border-gray-300"
                >
                  {columns.map((_, colIndex) => (
                    <td
                      key={colIndex}
                      className={`px-4 md:px-6 py-4 ${isRtl ? "text-right pr-6" : "text-left pl-6"
                        }`}
                    >
                      <TableSkeletonCell />
                    </td>
                  ))}
                </tr>
              ))
            ) : rowsToRender.length > 0 ? (
              rowsToRender.map((row, rIndex) => {
                const isLastRow = rIndex === rowsToRender.length - 1;

                return (
                  <tr
                    key={rIndex}
                    className={`transition-all duration-200 ${variant === "summary" && row.isTotal
                        ? "bg-red-600 text-white font-semibold hover:bg-red-600"
                        : "hover:bg-gray-100"
                      } ${isLastRow
                        ? "border-b border-gray-300"
                        : "border-b border-gray-400"
                      } ${typeof rowClassName === "function"
                        ? rowClassName(row)
                        : rowClassName || ""
                      }`}
                  >
                    {columns.map((col, cIndex) => (
                      <td
                        key={cIndex}
                        className={`px-4 md:px-6 py-2 font-medium whitespace-nowrap overflow-hidden
                ${!isLastRow ? "border-b border-gray-300" : ""}
                ${isRtl ? "text-right pr-6" : "text-left pl-6"}`}
                      >
                        {col.render
                          ? col.render(row, extraProps)
                          : row[col.accessor]}
                      </td>
                    ))}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={columns.length} className="p-0">
                  {React.isValidElement(notfound) ? (
                    notfound
                  ) : typeof notfound === "string" && notfound ? (
                    <div className="flex items-center justify-center gap-2 p-10 text-sm text-gray-500">
                      <SearchX className="h-4 w-4" />
                      {notfound}
                    </div>
                  ) : (
                    <DefaultEmptyState />
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {showPagination && (
        <div className="mt-4">
          <DataTablePagination
            pageNumber={paginationPageNumber}
            pageSize={paginationPageSize}
            totalRecords={paginationTotalRecords}
            totalPages={paginationTotalPages}
            hasPreviousPage={
              isPaginationControlled
                ? pagination.hasPreviousPage
                : internalPageNumber > 1
            }
            hasNextPage={
              isPaginationControlled
                ? pagination.hasNextPage
                : internalPageNumber <
                Math.ceil(sortedData.length / internalPageSize)
            }
            onPageChange={
              isPaginationControlled
                ? handlePaginationPageChange
                : setInternalPageNumber
            }
            onPageSizeChange={
              isPaginationControlled
                ? handlePaginationPageSizeChange
                : (size) => {
                  setInternalPageSize(size);
                  setInternalPageNumber(1);
                }
            }
          />
        </div>
      )}
    </div>
  );
}
