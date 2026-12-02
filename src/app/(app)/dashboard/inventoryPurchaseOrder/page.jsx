"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { GiExitDoor } from "react-icons/gi";
import { useGetPurchaseOrdersQuery } from "@/features/api/inventoryTransactionsApi";
import { getPurchaseOrderTable } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InventoryPurchaseOrderListingPage = () => {
  const t = useT("inventory");
  const dispatch = useDispatch();
  const router = useRouter();
  const columns = useMemo(
    () => getPurchaseOrderTable(toggleUserStatus, dispatch, router, t),
    [dispatch, router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: inventoryPurchaseOrder, isLoading: purchaseOrderLoading } =
    useGetPurchaseOrdersQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = inventoryPurchaseOrder?.data?.data?.map(
    (InventoryPurchaseOrder, index) => ({
      id: InventoryPurchaseOrder.id,
      poNumber: InventoryPurchaseOrder.poNumber,
      poDate: InventoryPurchaseOrder.poDate,
      status: InventoryPurchaseOrder.status,
      totalAmount: InventoryPurchaseOrder.totalAmount,
      discount: InventoryPurchaseOrder.discount,
      taxAmount: InventoryPurchaseOrder.taxAmount,
      netAmount: InventoryPurchaseOrder.netAmount,
      isActive: InventoryPurchaseOrder.isActive,
      description: InventoryPurchaseOrder.description,
    })
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryPurchaseOrder.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryPurchaseOrder/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryPurchaseOrder.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryPurchaseOrder.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {purchaseOrderLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("inventoryPurchaseOrder.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventoryPurchaseOrder)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryPurchaseOrderListingPage;
