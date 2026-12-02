"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetVisitStatusMasterQuery } from "@/features/api/visitApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

function formatDateTime(dateString, lang = "en") {
  if (!dateString) return "-";

  // If timezone is missing, assume UTC (safe default)
  const normalized =
    dateString.includes("Z") || dateString.includes("+")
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

const VisitStatusCreationPage = () => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: visitStatus,
    isLoading: visitStatusLoading,
    isError: visitStatusError,
  } = useGetVisitStatusMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      visitStatus?.data?.map((visitStatus) => ({
        id: visitStatus.id,
        code: visitStatus.code,
        name: visitStatus.name,
        isActive: visitStatus.isActive,
        createdOn: formatDateTime(visitStatus.createdOn, lang),
      })) ?? [],
    [visitStatus, lang]
  );

  const columns = [
    {
      header: t("visitStatus.columns.code"),
      accessor: "code",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">{row?.code}</div>
      ),
    },
    {
      header: t("visitStatus.columns.name"),
      accessor: "name",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">{row.name}</div>
      ),
    },

    {
      header: t("visitStatus.columns.active"),
      accessor: "isActive",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
          onClick={() => toggleActive(row.id)}
        >
          {row.isActive ? t("visitStatus.status.active") : t("visitStatus.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("visitStatus.columns.createdOn"),
      accessor: "createdOn",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-[350px] text-sm leading-5">{row.createdOn}</div>
      ),
    },
    {
      header: t("visitStatus.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/visitStatusCreation/create?visitStatusId=${row.id}`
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

  const toggleActive = (id) => {
    // setTableData((prev) =>
    //     prev.map((row) =>
    //         row.id === id ? { ...row, active: !row.active } : row
    //     )
    // );
  };

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("visitStatus.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/visitStatusCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("visitStatus.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("visitStatus.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {visitStatusLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("visitStatus.list.tableName")}
              cardShow="true"
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(visitStatus)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default VisitStatusCreationPage;
