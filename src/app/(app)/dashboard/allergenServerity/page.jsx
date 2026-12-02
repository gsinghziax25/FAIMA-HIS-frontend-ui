"use client";

import React, { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllergySeverityMasterQuery } from "@/features/api/opdMasterApi";
import { getAllergenSeveritycolumns } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";

const AllergenSeverityListingPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: allergenSeverityMaster,
    isLoading,
    isError,
  } = useGetAllergySeverityMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      allergenSeverityMaster?.data?.map((AllergenSeverityMaster, index) => ({
        id: AllergenSeverityMaster.id,
        name: AllergenSeverityMaster.name,
        code: AllergenSeverityMaster.code,
        severityLevel: AllergenSeverityMaster.severityLevel,
        colorCode: AllergenSeverityMaster.colorCode,
        requiresAlert: AllergenSeverityMaster.requiresAlert,
        requiresAlertSearch: AllergenSeverityMaster.requiresAlert
          ? t("common.yes")
          : t("common.no"),
        isActive: AllergenSeverityMaster.isActive,
        createdAt: AllergenSeverityMaster.createdOn,
      })) ?? [],
    [allergenSeverityMaster, t]
  );

  const columns = useMemo(
    () => getAllergenSeveritycolumns(router, t),
    [router, t]
  );
  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("allergenServerity.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/allergenServerity/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("allergenServerity.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("allergenServerity.list.exit")}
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
              pageName={t("allergenServerity.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(allergenSeverityMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default AllergenSeverityListingPage;
