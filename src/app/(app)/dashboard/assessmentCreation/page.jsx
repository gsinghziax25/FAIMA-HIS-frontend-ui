"use client";

import React, { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetAssessmentMasterQuery } from "@/features/api/opdMasterApi";
import { getAssessmentTablecolumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";

const AssessmentListingPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const columns = useMemo(
    () => getAssessmentTablecolumns(router, t),
    [router, t]
  );

  const {
    data: assessmentMaster,
    isLoading,
    isError,
  } = useGetAssessmentMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      assessmentMaster?.data?.map((AssessmentCreationMaster, index) => ({
        id: AssessmentCreationMaster.id,
        name: AssessmentCreationMaster.name,
        code: AssessmentCreationMaster.code,
        category: AssessmentCreationMaster.category,
        description: AssessmentCreationMaster.description,
        normalFindings: AssessmentCreationMaster.normalFindings,
        displayOrder: AssessmentCreationMaster.displayOrder,
        isActive: AssessmentCreationMaster.isActive,
        createdAt: AssessmentCreationMaster.createdOn,
      })) ?? [],
    [assessmentMaster]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold">
            {t("assessmentCreation.list.title")}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/assessmentCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("assessmentCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("assessmentCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white overflow-hidden mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("assessmentCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(assessmentMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default AssessmentListingPage;
