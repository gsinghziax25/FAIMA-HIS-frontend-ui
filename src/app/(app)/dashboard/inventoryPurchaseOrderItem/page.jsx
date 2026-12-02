"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllInventoryItemsQuery } from "@/features/api/inventoryApi";
import {
  useGetPurchaseOrderItemsQuery,
  useGetPurchaseOrdersQuery,
} from "@/features/api/inventoryTransactionsApi";
import { getPurchaseOrderItemTable } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InventoryPurchaseOrderItemListingPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const columns = useMemo(
    () => getPurchaseOrderItemTable(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: inventoryPurchaseOrderItem,
    isLoading: purchaseOrderItemLoading,
  } = useGetPurchaseOrderItemsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const { data: purchaseOrders } = useGetPurchaseOrdersQuery();
  const { data: items } = useGetAllInventoryItemsQuery();

  const tableData = inventoryPurchaseOrderItem?.data?.data?.map(
    (InventoryPurchaseOrderItem, index) => ({
      id: InventoryPurchaseOrderItem.id,
      purchaseOrderName: purchaseOrders?.data?.data?.find(
        (p) => p.id === InventoryPurchaseOrderItem.purchaseOrderId
      )?.poNumber,
      itemName: items?.data?.find(
        (i) => i.id === InventoryPurchaseOrderItem.itemId
      )?.itemName,
      quantity: InventoryPurchaseOrderItem.qty,
      purchaseRate: InventoryPurchaseOrderItem.purchaseRate,
      gstPercentage: InventoryPurchaseOrderItem.gstPercent,
      amount: InventoryPurchaseOrderItem.amount,
      isActive: InventoryPurchaseOrderItem.isActive,
    })
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryPurchaseOrderItem.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryPurchaseOrderItem/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryPurchaseOrderItem.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryPurchaseOrderItem.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {purchaseOrderItemLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("inventoryPurchaseOrderItem.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventoryPurchaseOrderItem)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryPurchaseOrderItemListingPage;
