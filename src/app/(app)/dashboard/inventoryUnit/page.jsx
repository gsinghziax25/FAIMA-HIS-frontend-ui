"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllInventoryUnitQuery } from "@/features/api/inventoryApi";
import { getInventoryUnitForm } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InventoryUnitPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = useMemo(() => getInventoryUnitForm(router, t), [router, t]);

  const {
    data: inventoryUnitList,
    isLoading: inventoryUnitLoading,
    isError: inventoryUnitError,
  } = useGetAllInventoryUnitQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = inventoryUnitList?.data?.map((InventoryUnit, index) => ({
    id: InventoryUnit.id,
    UnitCode: InventoryUnit.unitCode || "-",
    UnitName: InventoryUnit.unitName || "-",
    description: InventoryUnit.description || "-",
    isActive: InventoryUnit.isActive,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryUnit.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/inventoryUnit/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryUnit.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryUnit.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {inventoryUnitLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("inventoryUnit.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventoryUnitList)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryUnitPage;
