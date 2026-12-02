"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetMedicineMasterQuery } from "@/features/api/medicineApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getMedicineTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const MedicineCreationPage = () => {
  const t = useT("clinical");
  const router = useRouter();
  const columns = useMemo(() => getMedicineTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: medicines,
    isLoading: medicinesLoading,
    isError: medicinesError,
  } = useGetMedicineMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      medicines?.data?.map((medicine) => ({
        id: medicine.id,
        code: medicine.code,
        name: medicine.name,
        strength: medicine.strength,
        formularyStatus: medicine.formularyStatus,
        therapeuticClass: medicine.therapeuticClass,
        isActive: medicine.isActive,
        createdOn: medicine.createdOn,
      })) ?? [],
    [medicines]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("medicineCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/medicineCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("medicineCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("medicineCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {medicinesLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("medicineCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(medicines)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default MedicineCreationPage;
