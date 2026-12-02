"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import {
  useGetAllInventoryItemBatchQuery,
  useGetAllInventoryItemsQuery,
} from "@/features/api/inventoryApi";
import { getInventoryBatchTableList } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const InventoryItemBatchListingPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const columns = useMemo(
    () => getInventoryBatchTableList(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: inventoryItemBatch,
    isLoading: inventoryItemBatchLoading,
    isError: inventoryItemBatchError,
  } = useGetAllInventoryItemBatchQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const {
    data: inventoryItems,
    isLoading: inventoryItemsLoading,
    isError: inventoryItemsError,
  } = useGetAllInventoryItemsQuery();

  const tableData = inventoryItemBatch?.data?.map(
    (InventoryItemBatch, index) => ({
      id: InventoryItemBatch.id,
      mrp: InventoryItemBatch.mrp,
      availableQty: InventoryItemBatch.availableQty,
      purchaseRate: InventoryItemBatch.purchaseRate,
      batchNo: InventoryItemBatch.batchNo,
      manufactureDate: InventoryItemBatch.manufactureDate,
      expiryDate: InventoryItemBatch.expiryDate,
      itemName:
        inventoryItems?.data?.find(
          (item) => item.id === InventoryItemBatch.itemId
        )?.itemName || t("inventoryItemBatch.list.notAvailable"),
      isActive: InventoryItemBatch.isActive,
    })
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryItemBatch.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryItemBatch/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryItemBatch.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
              {t("inventoryItemBatch.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {inventoryItemBatchLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("inventoryItemBatch.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventoryItemBatch)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryItemBatchListingPage;
