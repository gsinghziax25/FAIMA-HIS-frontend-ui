"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { GiExitDoor } from "react-icons/gi";
import { useGetTriageCategoryMasterQuery } from "@/features/api/opdMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { getTriageSeverityMap } from "./constants";

export function formatDateTime(dateString, lang = "en") {
  if (!dateString) return "-";

  // If timezone is missing, assume UTC (safe default)
  const normalized = dateString.includes("Z") || dateString.includes("+")
    ? dateString
    : dateString + "Z";

  const date = new Date(normalized);

  if (isNaN(date.getTime())) return "-";

  return new Intl.DateTimeFormat(dateLocale(lang), {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

const TriageCategoryListingPage = () => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const dispatch = useDispatch();
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: TriageCategoryCreationMaster,
    isLoading,
    isError,
  } = useGetTriageCategoryMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      TriageCategoryCreationMaster?.data?.map(
        (TriageCategoryCreationMaster, index) => ({
          id: TriageCategoryCreationMaster.id,
          code: TriageCategoryCreationMaster.code,
          name: TriageCategoryCreationMaster.name,
          level: TriageCategoryCreationMaster.level,
          colorCode: TriageCategoryCreationMaster.colorCode,
          maxWaitTimeMinutes: TriageCategoryCreationMaster.maxWaitTimeMinutes,
          priority: TriageCategoryCreationMaster.priority,
          requiresImmediateAttention:
            TriageCategoryCreationMaster.requiresImmediateAttention,
          isActive: TriageCategoryCreationMaster.isActive,
          isDelete: TriageCategoryCreationMaster.isDelete,
          createdOn: formatDateTime(TriageCategoryCreationMaster.createdOn, lang),
        }),
      ) ?? [],
    [TriageCategoryCreationMaster, lang]
  );

  const triageSeverityMap = getTriageSeverityMap(t);
  const columns = [
    {
      header: t("triageCategory.columns.code"),
      accessor: "code",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.code}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("triageCategory.columns.name"),
      accessor: "name",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.name}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("triageCategory.columns.level"),
      accessor: "level",
      render: (row) => (
        <div className="flex items-center gap-2">
          <p>{triageSeverityMap[row.level] || "-"}</p>
        </div>
      ),
    },
    {
      header: t("triageCategory.columns.colorCode"),
      accessor: "colorCode",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.colorCode}</p>
          </div>
        </div>
      ),
    },

    {
      header: t("triageCategory.columns.active"),
      accessor: "active",
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
          onClick={() => dispatch(toggleUserStatus(row.id))}
        >
          {row.isActive ? t("triageCategory.status.active") : t("triageCategory.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("triageCategory.columns.createdOn"),
      accessor: "createdOn",
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">
          {row.createdOn || "-"}
        </div>
      ),
    },

    {
      header: t("triageCategory.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/triageCategory/create?triageCategoryId=${row.id}`,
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
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("triageCategory.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/triageCategory/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("triageCategory.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("triageCategory.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            cardShow={true}
            pageName={t("triageCategory.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(TriageCategoryCreationMaster)}
          />
        </div>
      </div>
    </>
  );
};

export default TriageCategoryListingPage;
