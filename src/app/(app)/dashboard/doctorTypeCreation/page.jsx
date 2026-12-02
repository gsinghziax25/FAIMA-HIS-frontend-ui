"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import { useDoctorTypeQuery } from "@/features/api/doctorApi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const DoctorTypeCreationPage = () => {
  const t = useT("provider");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: doctorType, isLoading: isDoctorTypeLoading } =
    useDoctorTypeQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = useMemo(() => doctorType?.data ?? [], [doctorType]);

  const columns = [
    {
      header: t("doctorTypeCreation.columns.code"),
      accessor: "providerTypeCode",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>
              <bdi>{row.providerTypeCode || "-"}</bdi>
            </p>
          </div>
        </div>
      ),
    },
    {
      header: t("doctorTypeCreation.columns.name"),
      accessor: "providerTypeName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.providerTypeName || "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("doctorTypeCreation.columns.description"),
      accessor: "description",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2 max-w-60 ">
          <div>
            <p>{row.description || "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("doctorTypeCreation.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive
            ? t("doctorTypeCreation.status.active")
            : t("doctorTypeCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("doctorTypeCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(`/dashboard/doctorTypeCreation/create?id=${row.id}`)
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
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("doctorTypeCreation.list.title")}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/doctorTypeCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("doctorTypeCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("doctorTypeCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md  mt-6 grid grid-cols-1">
          {isDoctorTypeLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("doctorTypeCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(doctorType)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default DoctorTypeCreationPage;
