"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiSearch } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import {
  useLazyGetPatientsQuery,
  usePatientsQuery,
} from "@/features/api/patientApi";
import { getpatientTableColumns } from "./constants";
import { BLOOD_GROUP_OPTIONS } from "@/utils/helpers";
import { toActiveOptions } from "@/components/patient/constants";
import { useCoveragePayersQuery } from "@/features/api/patientCoverageApi";
import { ID_TYPES } from "@/components/patient/registration/registrationFields";
import { useCountryListAllQuery, useResidenceQuery } from "@/features/api/geoApi";
import { useT } from "@/lib/i18n/useT";
import { usePatientOptions } from "@/components/patient/usePatientOptions";
import RecognisePatient from "./recogniseFace";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { useRef } from "react";
import useDebounce from "@/hooks/useDebounce";
import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Filter } from "lucide-react";
import FilterDialog from "@/components/customFilter/FilterDialog";

const PatientCreationPage = () => {
  const t = useT("patient");

  // Under one year the server keeps the age as a fraction of a year (days / 365): show days or months, not "0".
  const ageLabel = (age) => {
    if (age === null || age === undefined || age === "") return "-";
    const n = Number(age);
    if (Number.isNaN(n)) return "-";
    if (n >= 1) return t("common.years", { count: n });
    const days = Math.round(n * 365);
    return days < 31
      ? t("registration.age.days", { count: days })
      : t("registration.age.months", { count: Math.round(n * 12) });
  };
  const options = usePatientOptions();
  const { data: payersResponse } = useCoveragePayersQuery();
  const { data: countries } = useCountryListAllQuery({});
  const { data: residencies } = useResidenceQuery({});
  const nationalityOptions = useMemo(
    () => toActiveOptions(countries?.data, ["countryDisplayName", "countryName"]),
    [countries]
  );
  const residencyOptions = useMemo(
    () =>
      toActiveOptions(residencies?.data, [
        "residencyDisplayName",
        "residencyName",
        "name",
      ]),
    [residencies]
  );
  const router = useRouter();
  const columns = useMemo(() => getpatientTableColumns(router, t), [router, t]);
  const filterRef = useRef(null);
  const triggerRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [queryParams, setQueryParams] = useState({});
  const [searchText, setSearchText] = useState("");
  const debouncedSearch = useDebounce(searchText, 500);

  const [searchPagination, setSearchPagination] = useState({
    PageNumber: 1,
    PageSize: 10,
    SearchTerm: debouncedSearch || "",
    FromDate: "",
    ToDate: "",
  });

  const AGE_BANDS = {
    infant: { AgeMin: 0, AgeMax: 0 },
    child: { AgeMin: 1, AgeMax: 12 },
    teen: { AgeMin: 13, AgeMax: 17 },
    adult: { AgeMin: 18, AgeMax: 64 },
    senior: { AgeMin: 65 },
  };

  const filters = useMemo(
    () => ({
      PageNumber: searchPagination.PageNumber,
      PageSize: searchPagination.PageSize,

      SearchTerm: debouncedSearch,

      ...queryParams,
    }),
    [searchPagination, debouncedSearch, queryParams]
  );

  const { data: patients, isLoading: isPatientLoading } =
    usePatientsQuery(filters);

  const patientTableData = useMemo(
    () =>
      (patients?.data || []).map((patient) => ({
        ...patient,
        patientFullName: [
          patient.title,
          patient.patientName,
          patient.patientMiddleName,
          patient.patientLastName,
        ]
          .filter(Boolean)
          .join(" "),
        genderText: options.genderText(patient.gender),
        age: ageLabel(patient.age),
        maritalStatusText: options.maritalStatusText(patient.maritalStatus),
        activeText: patient.isActive
          ? t("options.status.active")
          : t("options.status.inactive"),
        registerationDate: UtcToLocal(patient?.createdOn, { showTime: false }),
      })),
    [patients?.data, t, options]
  );

  const paginationConfig = {
    pageNumber: searchPagination.PageNumber,
    pageSize: searchPagination.PageSize,
    totalRecords: patients?.totalRecords,
    totalPages: patients?.totalPages,
    hasPreviousPage: patients?.hasPreviousPage,
    hasNextPage: patients?.hasNextPage,

    onPageChange: (page) => {
      setSearchPagination((prev) => ({
        ...prev,
        PageNumber: page,
      }));
    },

    onPageSizeChange: (size) => {
      setSearchPagination((prev) => ({
        ...prev,
        PageSize: size,
        PageNumber: 1,
      }));
    },
  };

  const filterFields = [
    {
      type: "select",
      name: "Gender",
      label: t("list.filters.gender"),
      placeholder: t("list.filters.genderPlaceholder"),
      options: options.genderFilterOptions,
    },
    {
      type: "select",
      name: "MaritalStatus",
      label: t("list.filters.maritalStatus"),
      placeholder: t("list.filters.maritalStatusPlaceholder"),
      options: options.maritalFilterOptions,
    },
    {
      type: "select",
      name: "BloodGroup",
      label: t("list.filters.bloodGroup"),
      placeholder: t("list.filters.bloodGroupPlaceholder"),
      options: BLOOD_GROUP_OPTIONS,
    },
    {
      type: "select",
      name: "IsActive",
      label: t("registration.list.filters.status"),
      placeholder: t("registration.list.filters.statusPlaceholder"),
      options: [
        { label: t("registration.list.filters.active"), value: "true" },
        { label: t("registration.list.filters.inactive"), value: "false" },
      ],
    },
    {
      type: "date-range",
      name: "Registered",
      label: t("registration.list.filters.registeredFrom"),
    },
    {
      type: "select",
      name: "AgeBand",
      label: t("registration.list.filters.ageBand"),
      placeholder: t("registration.list.filters.ageBandPlaceholder"),
      options: Object.keys(AGE_BANDS).map((k) => ({
        label: t(`registration.list.bands.${k}`),
        value: k,
      })),
    },
    {
      type: "select",
      name: "IdType",
      label: t("registration.list.filters.idType"),
      placeholder: t("registration.list.filters.idTypePlaceholder"),
      options: ID_TYPES.map((v) => ({ label: t(`registration.idTypes.${v}`), value: v })),
    },
    {
      type: "select",
      name: "PatientCategory",
      label: t("registration.list.filters.category"),
      placeholder: t("registration.list.filters.categoryPlaceholder"),
      options: ["Cash", "Insurance", "Corporate", "Government"].map((v) => ({
        label: t(`registration.category.${v}`),
        value: v,
      })),
    },
    {
      type: "select",
      name: "PayerId",
      label: t("registration.list.filters.payer"),
      placeholder: t("registration.list.filters.payerPlaceholder"),
      options: (payersResponse?.data ?? payersResponse ?? []).map((p) => ({ label: p.name, value: p.id })),
    },
    {
      type: "select",
      name: "NationalityId",
      label: t("list.filters.nationality"),
      placeholder: t("list.filters.nationalityPlaceholder"),
      options: nationalityOptions,
    },
    {
      type: "select",
      name: "ResidencyId",
      label: t("list.filters.residency"),
      placeholder: t("list.filters.residencyPlaceholder"),
      options: residencyOptions,
    },
  ];

  // The filter panel's friendly values -> the API's parameters (date range, age band).
  const toQuery = (values) => {
    const { Registered, AgeBand, ...rest } = values || {};
    const day = (d) => {
      if (!d) return undefined;
      const date = new Date(d);
      const pad = (n) => String(n).padStart(2, "0");
      return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    };
    return {
      ...rest,
      ...(Registered?.from ? { FromDate: day(Registered.from) } : {}),
      ...(Registered?.to ? { ToDate: day(Registered.to) } : {}),
      ...(AgeBand ? AGE_BANDS[AgeBand] : {}),
    };
  };

  const handleApply = useCallback((values) => {
    setQueryParams(toQuery(values));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleReset = useCallback((emptyValues) => {
    setQueryParams(toQuery(emptyValues));
    // fetchPatients({ page: 1 }) -> reload unfiltered data
  }, []);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("list.title")}
        </h1>
        <div className="flex gap-2">
          <RecognisePatient />
          <Button
            variant="danger"
            onClick={() => router.push("/dashboard/patientCreation/create")}
          >
            <FiPlus className="w-5 h-5" /> {t("list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("common.exit")}
          </Button>
        </div>
      </div>

      <div className="max-w-80 w-full mt-4">
        {/* <Select
          multiple
          loadOptions={loadPatients}
          getOptionValue={(p) => p.id}
          getOptionLabel={(p) => p.patientName}
          value={patientId}
          onChange={(value, rawPatient) => {
            setPatientId(value);
            console.log("Selected patient record:", rawPatient);
          }}
          placeholder="Select patient"
          searchPlaceholder="Search patients..."
        /> */}
      </div>

      <div className=" flex flex-col bg-white gap-3 mt-4 rounded-lg overflow-hidden border">
        <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4 px-4">
          {/* Left Section */}
          <div className="relative w-full md:w-72">
            <div className="relative">
              <FiSearch className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                value={searchText}
                onChange={(e) =>
                  setSearchText(e.target.value.replace(/^\s+/, ""))
                }
                placeholder={t("registration.list.searchHint")}
                className="ps-9"
              />
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-end gap-2">
            <Button
              ref={triggerRef}
              onClick={() => setOpen(true)}
              variant="outline"
              className="relative px-4 py-2.5 rounded-md flex items-center justify-center hover:translate-y-0"
              aria-label={t("list.openFilters")}
            >
              <Filter className="w-4 h-4" />
              {filterRef.current?.activeFilterCount > 0 && (
                <span className="absolute -top-1 -end-1 bg-red-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                  {filterRef.current.activeFilterCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1">
           <DataTable
              columns={columns}
              data={patientTableData}
              height="auto"
              pageName={t("list.tableName")}
              cardShow={true}
              showSearchAndFilter={false}
              showGlobalSearch={false}
              loading={isPatientLoading}
              pagination={paginationConfig}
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

export default PatientCreationPage;
