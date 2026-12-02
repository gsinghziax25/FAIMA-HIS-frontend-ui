"use client";

import React, { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllergenTypeMasterQuery } from "@/features/api/opdMasterApi";
import { getAllergerTypeColumns } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";

const AllergenTypeListingPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const columns = useMemo(
    () => getAllergerTypeColumns(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: allergenTypeMaster,
    isLoading: allergenTypeMasterLoading,
    isError: allergenTypeMasterError,
  } = useGetAllergenTypeMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      allergenTypeMaster?.data?.map((AllergenTypeMaster, index) => ({
        id: AllergenTypeMaster.id,
        name: AllergenTypeMaster.name,
        code: AllergenTypeMaster.code,
        isActive: AllergenTypeMaster.isActive,
        createdAt: AllergenTypeMaster.createdOn,
      })) ?? [],
    [allergenTypeMaster]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("allergenType.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/allergenType/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("allergenType.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("allergenType.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {allergenTypeMasterLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("allergenType.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(allergenTypeMaster)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default AllergenTypeListingPage;
