"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import {
  useGetAllInventoryStockQuery,
  useGetAllInventoryItemsQuery,
  useGetAllInventoryItemBatchQuery,
  useGetAllInventorySectionQuery,
} from "@/features/api/inventoryApi";
import { getStockTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const InventoryStockPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const columns = useMemo(() => getStockTableColumns(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: inventoryStock,
    isLoading: inventoryStockLoading,
    isError: inventoryStockError,
  } = useGetAllInventoryStockQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const { data: itemsData } = useGetAllInventoryItemsQuery();
  const { data: batchData } = useGetAllInventoryItemBatchQuery();
  const { data: sectionData } = useGetAllInventorySectionQuery();

  const itemMap =
    itemsData?.data?.reduce((acc, item) => {
      acc[item.id] = item.itemName;
      return acc;
    }, {}) || {};

  const batchMap =
    batchData?.data?.reduce((acc, batch) => {
      acc[batch.id] = batch.batchNo;
      return acc;
    }, {}) || {};

  const sectionMap =
    sectionData?.data?.reduce((acc, section) => {
      acc[section.id] = section.sectionName;
      return acc;
    }, {}) || {};

  const tableData = inventoryStock?.data?.map((InventoryStock, index) => ({
    id: InventoryStock.id,
    itemName: itemMap[InventoryStock.itemId] || "-",
    batchName: batchMap[InventoryStock.batchId] || "-",
    sectionName: sectionMap[InventoryStock.sectionId] || "-",
    isActive: InventoryStock.isActive,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryStock.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/inventoryStock/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryStock.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryStock.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {inventoryStockLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("inventoryStock.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventoryStock)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryStockPage;
