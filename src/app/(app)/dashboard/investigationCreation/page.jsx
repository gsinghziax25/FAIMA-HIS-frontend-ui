"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetInvestigationMasterQuery } from "@/features/api/investigationApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InvestigationCreationPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: investigations,
    isLoading: investigationsLoading,
    isError: investigationsError,
  } = useGetInvestigationMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      investigations?.data?.map((investigation) => ({
        id: investigation.id,
        code: investigation.code,
        name: investigation.name,
        department: investigation.department,
        isActive: investigation.isActive,
        createdOn: investigation.createdOn,
      })) ?? [],
    [investigations]
  );

  const columns = [
    {
      header: t("investigationCreation.columns.code"),
      accessor: "code",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5"><bdi>{row?.code}</bdi></div>
      ),
    },
    {
      header: t("investigationCreation.columns.name"),
      accessor: "name",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5">{row?.name}</div>
      ),
    },
    {
      header: t("investigationCreation.columns.department"),
      accessor: "department",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5">{row?.department}</div>
      ),
    },
    {
      header: t("investigationCreation.columns.active"),
      accessor: "isActive",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("investigationCreation.status.active") : t("investigationCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("investigationCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/investigationCreation/create?investigationId=${row.id}`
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
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("investigationCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/investigationCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("investigationCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("investigationCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {investigationsLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("investigationCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(investigations)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InvestigationCreationPage;
