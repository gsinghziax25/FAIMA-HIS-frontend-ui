"use client";

import React, { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetDosageMasterQuery } from "@/features/api/opdMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getDosageMasterTable } from "./constants";

const DosageMasterCreationPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const columns = useMemo(
    () => getDosageMasterTable(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: DosageMasterList,
    isLoading,
    isError,
  } = useGetDosageMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      DosageMasterList?.data?.map((DosageMasterCreationMaster, index) => ({
        id: DosageMasterCreationMaster.id,
        code: DosageMasterCreationMaster.code,
        name: DosageMasterCreationMaster.name,
        routeCode: DosageMasterCreationMaster.defaultRouteCode,
        isActive: DosageMasterCreationMaster.isActive,
        isDelete: DosageMasterCreationMaster.isDelete,
        createdOn: DosageMasterCreationMaster.createdOn,
      })) ?? [],
    [DosageMasterList]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("dosageMasterCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/dosageMasterCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("dosageMasterCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("dosageMasterCreation.list.exit")}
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
              pageName={t("dosageMasterCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(DosageMasterList)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default DosageMasterCreationPage;
