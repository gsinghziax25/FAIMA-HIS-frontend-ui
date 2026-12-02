"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetDurationMasterQuery } from "@/features/api/opdMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getDurationMasterTable } from "./constants";
import { useT } from "@/lib/i18n/useT";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";

const DurationMasterPage = () => {
  const t = useT("clinical");
  const tx = useT("opd");
  const router = useRouter();
  const columns = useMemo(
    () => getDurationMasterTable(router, t, tx),
    [router, t, tx]
  );

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: DurationMasterCreationMaster,
    isLoading,
    isError,
  } = useGetDurationMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      DurationMasterCreationMaster?.data?.map(
        (DurationMasterCreationMaster, index) => ({
          id: DurationMasterCreationMaster.id,
          code: DurationMasterCreationMaster.code,
          name: DurationMasterCreationMaster.name,
          days: DurationMasterCreationMaster.days,
          unit: DurationMasterCreationMaster.unit || "Days",
          isActive: DurationMasterCreationMaster.isActive,
          isDelete: DurationMasterCreationMaster.isDelete,
          createdOn: DurationMasterCreationMaster.createdOn,
        })
      ) ?? [],
    [DurationMasterCreationMaster]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("durationMaster.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/durationMaster/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("durationMaster.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("durationMaster.list.exit")}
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
              pageName={t("durationMaster.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(DurationMasterCreationMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};
export default DurationMasterPage;
