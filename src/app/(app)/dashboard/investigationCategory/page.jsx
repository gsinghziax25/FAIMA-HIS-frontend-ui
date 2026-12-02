"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetInvestigationCategoryMasterQuery } from "@/features/api/opdMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getInvestigationCategoryTable } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const InvestigationCategoryListingPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const columns = useMemo(() => getInvestigationCategoryTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: InvestigationCategoryMaster,
    isLoading,
    isError,
  } = useGetInvestigationCategoryMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      InvestigationCategoryMaster?.data?.map(
        (InvestigationCategoryMaster, index) => ({
          id: InvestigationCategoryMaster.id,
          code: InvestigationCategoryMaster.code,
          name: InvestigationCategoryMaster.name,
          type: InvestigationCategoryMaster.type,
          isActive: InvestigationCategoryMaster.isActive,
          isDelete: InvestigationCategoryMaster.isDelete,
          createdOn: InvestigationCategoryMaster.createdOn,
        })
      ) ?? [],
    [InvestigationCategoryMaster]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("investigationCategory.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/investigationCategory/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("investigationCategory.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("investigationCategory.list.exit")}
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
              pageName={t("investigationCategory.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(InvestigationCategoryMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};
export default InvestigationCategoryListingPage;
