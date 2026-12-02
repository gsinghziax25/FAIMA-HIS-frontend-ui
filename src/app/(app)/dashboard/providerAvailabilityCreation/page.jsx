"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiEdit } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDoctorAvailabilityMasterGetQuery } from "@/features/api/doctorApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale, timeLocale } from "@/lib/i18n/format";

dayjs.extend(utc);

// Same semantics as UtcToLocal: the API timestamp is UTC, shown in the browser timezone.
// Only the month name / AM-PM marker follow the UI language (Gregorian, Western digits).
const formatUtcDateTime = (value, lang) => {
  const d = dayjs.utc(value).local().toDate();
  const date = d.toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${date}, ${time}`;
};

const DAY_KEYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

const SLOT_TYPE_KEYS = ["morning", "afternoon", "evening", "night"];

const ProviderAvailabilityCreationPage = () => {
  const t = useT("provider");
  const { lang } = useLocaleFormat();
  const router = useRouter();

  const {
    searchPagination,
    handleSearchChange,
    getPaginationProps,
  } = useDataTablePagination();

  const {
    data: providerAvailability,
    isLoading: isProviderAvailabilityLoading,
  } = useDoctorAvailabilityMasterGetQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });


  const tableData = useMemo(() => {
    return (
      providerAvailability?.data?.map((row) => ({
        ...row,

        // API already provides these values
        provider: row.providerName || "-",
        subService: row.subServiceName || "-",

        // Convert numeric values to display names
        dayName: DAY_KEYS[row.dayOfWeek]
          ? t(`providerAvailabilityCreation.days.${DAY_KEYS[row.dayOfWeek]}`)
          : "-",
        slotTypeName: SLOT_TYPE_KEYS[row.slotType]
          ? t(`providerAvailabilityCreation.slotTypes.${SLOT_TYPE_KEYS[row.slotType]}`)
          : "-",

        // Only format date/time for UI
        startTimeFormatted: row.startTime
          ? formatUtcDateTime(row.startTime, lang)
          : "-",

        endTimeFormatted: row.endTime
          ? formatUtcDateTime(row.endTime, lang)
          : "-",
      })) ?? []
    );
  }, [providerAvailability?.data, t, lang]);

  const columns = [
    {
      header: t("providerAvailabilityCreation.columns.provider"),
      accessor: "provider",
      sortable: true,
      columnSearchable: true,
      render: (row) => <p>{row.provider}</p>,
    },
    {
      header: t("providerAvailabilityCreation.columns.subService"),
      accessor: "subService",
      sortable: true,
      columnSearchable: true,
      render: (row) => <p>{row.subService}</p>,
    },
    {
      header: t("providerAvailabilityCreation.columns.dayOfWeek"),
      accessor: "dayName",
      sortable: true,
      columnSearchable: true,
      render: (row) => <p>{row.dayName}</p>,
    },
    {
      header: t("providerAvailabilityCreation.columns.slotType"),
      accessor: "slotTypeName",
      sortable: true,
      columnSearchable: true,
      render: (row) => <p>{row.slotTypeName}</p>,
    },
    {
      header: t("providerAvailabilityCreation.columns.startTime"),
      accessor: "startTimeFormatted",
      sortable: true,
      render: (row) => (
        <p>
          <bdi>{row.startTimeFormatted}</bdi>
        </p>
      ),
    },
    {
      header: t("providerAvailabilityCreation.columns.endTime"),
      accessor: "endTimeFormatted",
      sortable: true,
      render: (row) => (
        <p>
          <bdi>{row.endTimeFormatted}</bdi>
        </p>
      ),
    },
    {
      header: t("providerAvailabilityCreation.columns.duration"),
      accessor: "duration",
      sortable: true,
      render: (row) => (
        <p>
          <bdi>{row.duration ?? "-"}</bdi>
        </p>
      ),
    },
    {
      header: t("providerAvailabilityCreation.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
        >
          {row.isActive
            ? t("providerAvailabilityCreation.status.active")
            : t("providerAvailabilityCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("providerAvailabilityCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/providerAvailabilityCreation/create?id=${row.id}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
            title={t("common.edit")}
            aria-label={t("common.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("providerAvailabilityCreation.list.title")}
        </h2>

        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() =>
              router.push(
                `/dashboard/providerAvailabilityCreation/create`
              )
            }
          >
            <FiPlus className="w-5 h-5" />
            {t("providerAvailabilityCreation.list.add")}
          </Button>

          <Button
            variant="outline"
            onClick={() => router.push(`/dashboard`)}
          >
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />
            {t("providerAvailabilityCreation.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("providerAvailabilityCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(providerAvailability)}
            loading={isProviderAvailabilityLoading}
          />
      </div>
    </div>
  );
};

export default ProviderAvailabilityCreationPage;