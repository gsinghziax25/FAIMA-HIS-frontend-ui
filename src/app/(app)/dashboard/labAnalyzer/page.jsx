"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetLabAnalyzerMasterQuery } from "@/features/api/labMasterApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getLabAnalyzerTable } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const LabAnalyzerListingPage = () => {
  const t = useT("lab");
  const router = useRouter();
  const columns = useMemo(() => getLabAnalyzerTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: LabAnalyzerMaster,
    isLoading,
    isError,
  } = useGetLabAnalyzerMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      LabAnalyzerMaster?.data?.map((labAnalyzerMaster) => ({
        id: labAnalyzerMaster.id,
        code: labAnalyzerMaster.code,
        name: labAnalyzerMaster.name,
        department: labAnalyzerMaster.department,
        isActive: labAnalyzerMaster.isActive,
        isDelete: labAnalyzerMaster.isDelete,
        createdOn: labAnalyzerMaster.createdOn,
      })) ?? [],
    [LabAnalyzerMaster]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("analyzer.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/labAnalyzer/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("analyzer.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("analyzer.list.exit")}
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
              pageName={t("analyzer.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(LabAnalyzerMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};
export default LabAnalyzerListingPage;
