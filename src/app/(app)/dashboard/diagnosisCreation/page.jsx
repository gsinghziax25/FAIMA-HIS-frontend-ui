"use client";

import React, { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetDiagnosisMasterQuery } from "@/features/api/diagnosisApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";

const DiagnosisCreationPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: diagnoses,
    isLoading: diagnosesLoading,
    isError: diagnosesError,
  } = useGetDiagnosisMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      diagnoses?.data?.map((diagnosis) => ({
        id: diagnosis.id,
        icdCode: diagnosis.icdCode,
        name: diagnosis.name,
        isActive: diagnosis.isActive,
        createdOn: diagnosis.createdOn,
      })) ?? [],
    [diagnoses]
  );

  const columns = [
    {
      header: t("diagnosisCreation.columns.icdCode"),
      accessor: "icdCode",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5">
          <bdi>{row?.icdCode}</bdi>
        </div>
      ),
    },
    {
      header: t("diagnosisCreation.columns.name"),
      accessor: "name",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5">{row.name}</div>
      ),
    },
    {
      header: t("diagnosisCreation.columns.active"),
      accessor: "isActive",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive
            ? t("diagnosisCreation.status.active")
            : t("diagnosisCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("diagnosisCreation.columns.action"),
      accessor: "action",
      render: (row) => {
        console.log(row?.id, "row?.id");
        return (
          <div className="flex gap-2">
            <button
              onClick={() =>
                router.push(
                  `/dashboard/diagnosisCreation/create?diagnosisId=${row.id}`
                )
              }
              className="cursor-pointer transition hover:scale-110"
              title={t("common.edit")}
              aria-label={t("common.edit")}
            >
              <FiEdit className="w-5 h-5" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("diagnosisCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/diagnosisCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("diagnosisCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("diagnosisCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {diagnosesLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              cardShow="true"
              pageName={t("diagnosisCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(diagnoses)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default DiagnosisCreationPage;
