"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetProcedureMasterQuery } from "@/features/api/procedureApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getProcedureTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const ProcedureCreationPage = () => {
  const t = useT("clinical");
  const tOpd = useT("opd");
  const router = useRouter();
  const columns = useMemo(
    () => getProcedureTable(router, t, tOpd),
    [router, t, tOpd]
  );

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: procedures,
    isLoading: proceduresLoading,
    isError: proceduresError,
  } = useGetProcedureMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      procedures?.data?.map((procedure) => ({
        id: procedure.id,
        code: procedure.code,
        name: procedure.name,
        category: procedure.category,
        procedureClass: procedure.procedureClass,
        stationType: procedure.stationType,
        duration: procedure.duration,
        price: procedure.price,
        cptCode: procedure.cptCode,
        isActive: procedure.isActive,
        createdOn: procedure.createdOn,
      })) ?? [],
    [procedures]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("procedureCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/procedureCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("procedureCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("procedureCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {proceduresLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("procedureCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(procedures)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default ProcedureCreationPage;
