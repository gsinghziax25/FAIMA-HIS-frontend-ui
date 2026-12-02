"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetFrequencyMasterQuery } from "@/features/api/opdMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const FrequencyListingPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: FrequencyMaster,
    isLoading,
    isError,
  } = useGetFrequencyMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      FrequencyMaster?.data?.map((FrequencyCreationMaster, index) => ({
        id: FrequencyCreationMaster.id,
        code: FrequencyCreationMaster.code,
        name: FrequencyCreationMaster.name,
        abbreviation: FrequencyCreationMaster.abbreviation,
        timesPerDay: FrequencyCreationMaster.timesPerDay,
        hourInterval: FrequencyCreationMaster.hourInterval,
        isActive: FrequencyCreationMaster.isActive,
        createdAt: FrequencyCreationMaster.createdOn,
      })) ?? [],
    [FrequencyMaster]
  );

  const columns = [
    {
      header: t("frequencyCreation.columns.code"),
      accessor: "code",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p><bdi>{row.code}</bdi></p>
          </div>
        </div>
      ),
    },
    {
      header: t("frequencyCreation.columns.name"),
      accessor: "name",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.name}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("frequencyCreation.columns.abbreviation"),
      accessor: "abbreviation",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p><bdi>{row.abbreviation}</bdi></p>
          </div>
        </div>
      ),
    },
    {
      header: t("frequencyCreation.columns.timesPerDay"),
      accessor: "timesPerDay",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.timesPerDay}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("frequencyCreation.columns.hourInterval"),
      accessor: "hourInterval",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.hourInterval}</p>
          </div>
        </div>
      ),
    },

    {
      header: t("frequencyCreation.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("frequencyCreation.status.active") : t("frequencyCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("frequencyCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/frequencyCreation/create?frequencyId=${row.id}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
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
            {t("frequencyCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/frequencyCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("frequencyCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("frequencyCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("frequencyCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(FrequencyMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default FrequencyListingPage;
