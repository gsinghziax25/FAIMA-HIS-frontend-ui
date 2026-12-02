"use client";

import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FiSearch, FiCheckCircle } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { Filter } from "lucide-react";
import DataTable from "@/components/reuseableComponents/DataTable";
import FilterDialog from "@/components/customFilter/FilterDialog";
import useDebounce from "@/hooks/useDebounce";
import { handleApiError } from "@/utils/alertServices";
import { usePatientsQuery } from "@/features/api/patientApi";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { BLOOD_GROUP_OPTIONS } from "@/utils/helpers";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { usePatientOptions } from "@/components/patient/usePatientOptions";

const DEFAULT_PAGE_SIZE = 10;

const searchInputClass = "ps-9";

const patientFullName = (row) =>
  [row?.title, row?.patientName, row?.patientMiddleName, row?.patientLastName]
    .filter(Boolean)
    .join(" ")
    .trim() || "-";

const PatientSearchPicker = ({
  onSelect,
  title,
  description,
  // exitHref = "/dashboard/patientMaster",
  exitHref = "/dashboard/patientCreation",
}) => {
  const t = useT("chart");
  const fmt = useLocaleFormat();
  const options = usePatientOptions();
  const router = useRouter();
  const resolvedTitle = title === undefined ? t("chartPicker.title") : title;
  const resolvedDescription =
    description === undefined ? t("chartPicker.description") : description;
  const filterRef = useRef(null);
  const triggerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [queryParams, setQueryParams] = useState({});
  const [pagination, setPagination] = useState({
    PageNumber: 1,
    PageSize: DEFAULT_PAGE_SIZE,
  });

  const debouncedSearch = useDebounce(searchInput, 300);

  // reset to page 1 whenever search or filters change
  useEffect(() => {
    setPagination((prev) => ({ ...prev, PageNumber: 1 }));
  }, [debouncedSearch, queryParams]);

  const filters = useMemo(
    () => ({
      PageNumber: pagination.PageNumber,
      PageSize: pagination.PageSize,
      SearchTerm: debouncedSearch?.trim() || "",
      ...queryParams,
    }),
    [pagination, debouncedSearch, queryParams]
  );

  const { data: patientsResp, isFetching, isError } = usePatientsQuery(filters);

  useEffect(() => {
    if (isError) handleApiError(t("chartPicker.loadError"));
  }, [isError, t]);

  const patients = useMemo(
    () =>
      (patientsResp?.data ?? []).map((row) => ({
        ...row,
        patientFullName: patientFullName(row),
        genderText: options.genderText(row.gender),
        maritalStatusText: options.maritalStatusText(row.maritalStatus),
        activeText: row.isActive
          ? t("chartPicker.active")
          : t("chartPicker.inactive"),
        registerationDate: UtcToLocal(row?.createdOn, { showTime: false }),
      })),
    [patientsResp, options, t]
  );

  const paginationConfig = {
    pageNumber: pagination.PageNumber,
    pageSize: pagination.PageSize,
    totalRecords: patientsResp?.totalRecords,
    totalPages: patientsResp?.totalPages,
    hasPreviousPage: patientsResp?.hasPreviousPage,
    hasNextPage: patientsResp?.hasNextPage,
    onPageChange: (page) =>
      setPagination((prev) => ({ ...prev, PageNumber: page })),
    onPageSizeChange: (size) =>
      setPagination({ PageNumber: 1, PageSize: size }),
  };

  const filterFields = [
    {
      type: "select",
      name: "Gender",
      label: t("chartPicker.filters.gender"),
      placeholder: t("chartPicker.filters.genderPlaceholder"),
      options: options.genderFilterOptions,
    },
    {
      type: "select",
      name: "MaritalStatus",
      label: t("chartPicker.filters.maritalStatus"),
      placeholder: t("chartPicker.filters.maritalStatusPlaceholder"),
      options: options.maritalFilterOptions,
    },
    {
      type: "select",
      name: "BloodGroup",
      label: t("chartPicker.filters.bloodGroup"),
      placeholder: t("chartPicker.filters.bloodGroupPlaceholder"),
      options: BLOOD_GROUP_OPTIONS,
    },
  ];

  const handleApply = useCallback((values) => setQueryParams(values), []);
  const handleReset = useCallback(
    (emptyValues) => setQueryParams(emptyValues),
    []
  );

  const columns = [
    {
      header: t("chartPicker.columns.patient"),
      accessor: "patientFullName",
      render: (row) => (
        <div className="text-sm leading-5">
          <div className="font-medium capitalize">{row.patientFullName}</div>
          {row?.mrnNumber && (
            <div className="text-xs text-gray-500">
              <bdi>{row.mrnNumber}</bdi>
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("chartPicker.columns.dobAge"),
      accessor: "dob",
      render: (row) => (
        <div className="text-sm leading-5">
          {row?.dob ? <bdi>{fmt.date(row.dob)}</bdi> : "-"}
          {row?.age != null && (
            <div className="text-xs text-gray-500">
              {t("chartPicker.ageYears", { count: row.age })}
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("chartPicker.columns.gender"),
      accessor: "genderText",
      render: (row) => <div className="text-sm">{row.genderText}</div>,
    },
    {
      header: t("chartPicker.columns.contact"),
      accessor: "contactNumber",
      render: (row) => (
        <div className="text-sm">
          <bdi>{row?.contactNumber || "-"}</bdi>
        </div>
      ),
    },
    {
      header: t("chartPicker.columns.email"),
      accessor: "emailId",
      render: (row) => <div className="text-sm">
          <bdi>{row?.emailId || "-"}</bdi>
        </div>,
    },
    {
      header: t("chartPicker.columns.registeredOn"),
      accessor: "registerationDate",
      render: (row) => <div className="text-sm">
          <bdi>{row.registerationDate}</bdi>
        </div>,
    },
    {
      header: t("chartPicker.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "active" : "inActive"}>
          ● {row.activeText}
        </Button>
      ),
    },
    {
      header: t("chartPicker.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="danger" onClick={() => onSelect?.(row)}>
          <FiCheckCircle className="w-4 h-4" /> {t("common.select")}
        </Button>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div className="mb-6">
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiSearch className="w-5 h-5" /> {resolvedTitle}
          </h1>
          {resolvedDescription && (
            <p className="text-sm text-gray-500 mt-1">{resolvedDescription}</p>
          )}
        </div>
        <Button variant="outline" onClick={() => router.push(exitHref)}>
          <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
          {t("chartPicker.backToPatientMaster")}
        </Button>
      </div>

      <div className="flex flex-col bg-white gap-3 rounded-lg overflow-hidden border">
        <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4 px-4">
          <div className="relative w-full md:w-72">
            <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              value={searchInput}
              onChange={(e) =>
                setSearchInput(e.target.value.replace(/^\s+/, ""))
              }
              placeholder={t("chartPicker.searchPlaceholder")}
              className={searchInputClass}
              autoFocus
            />
          </div>

          <Button
            ref={triggerRef}
            onClick={() => setOpen(true)}
            variant="outline"
            className="relative px-4 py-2.5 rounded-md flex items-center justify-center hover:translate-y-0"
            aria-label={t("chartPicker.openFilters")}
          >
            <Filter className="w-4 h-4" />
            {filterRef.current?.activeFilterCount > 0 && (
              <span className="absolute -top-1 -end-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                {filterRef.current.activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        <div className="grid grid-cols-1">
          <DataTable
            columns={columns}
            data={patients}
            cardShow
            pageName={t("chartPicker.tableName")}
            showSearchAndFilter={false}
            showGlobalSearch={false}
            pagination={paginationConfig}
            notfound={
              <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
                <p className="text-sm font-semibold text-gray-700">
                  {debouncedSearch
                    ? t("chartPicker.emptySearch")
                    : t("chartPicker.empty")}
                </p>
                <p className="text-xs text-gray-400 mt-1 max-w-sm">
                  {debouncedSearch
                    ? t("chartPicker.emptySearchHint")
                    : t("chartPicker.emptyHint")}
                </p>
              </div>
            }
            loading={isFetching}
          />
        </div>

        <FilterDialog
          ref={filterRef}
          fields={filterFields}
          open={open}
          onOpenChange={setOpen}
          onApply={handleApply}
          onReset={handleReset}
          anchorRef={triggerRef}
          side="bottom"
          align="end"
        />
      </div>
    </div>
  );
};

export default PatientSearchPicker;
