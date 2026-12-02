"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetLabTestCategoryMasterQuery } from "@/features/api/labMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getLabTestCategoryTable } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const LabTestCategoryListingPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const columns = useMemo(() => getLabTestCategoryTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: LabTestCategoryMaster,
    isLoading,
    isError,
  } = useGetLabTestCategoryMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      LabTestCategoryMaster?.data?.map((labTestCategoryMaster) => ({
        id: labTestCategoryMaster.id,
        code: labTestCategoryMaster.code,
        name: labTestCategoryMaster.name,
        type: labTestCategoryMaster.type,
        isActive: labTestCategoryMaster.isActive,
        isDelete: labTestCategoryMaster.isDelete,
        createdOn: labTestCategoryMaster.createdOn,
      })) ?? [],
    [LabTestCategoryMaster]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("testCategory.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/labTestCategory/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("testCategory.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("testCategory.list.exit")}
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
              pageName={t("testCategory.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(LabTestCategoryMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};
export default LabTestCategoryListingPage;
