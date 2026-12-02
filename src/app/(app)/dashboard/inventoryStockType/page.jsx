"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllInventoryStockTypeQuery } from "@/features/api/inventoryApi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getStockTypeTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const InventoryStockTypePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const columns = useMemo(() => getStockTypeTable(router, t), [router, t]);

  const { data: inventoryStockType, isLoading: isLoading } =
    useGetAllInventoryStockTypeQuery();

  const tableData = inventoryStockType?.data?.map(
    (InventoryStockType, index) => ({
      id: InventoryStockType.id,
      stockTypeCode: InventoryStockType.stockTypeCode || "-",
      stockTypeName: InventoryStockType.stockTypeName || "-",
      description: InventoryStockType.description || "-",
      isActive: InventoryStockType.isActive,
    })
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryStockType.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryStockType/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryStockType.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryStockType.list.exit")}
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
              height="auto"
              pageName={t("inventoryStockType.list.tableName")}
              cardShow={true}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryStockTypePage;
