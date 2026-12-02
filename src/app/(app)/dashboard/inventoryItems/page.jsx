"use client";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";

import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import {
  useGetAllInventoryItemsQuery
} from "@/features/api/inventoryApi";
import { getInventoryItemTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InventoryItemsListingPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: inventoryItems,
    isLoading: inventoryItemsLoading,
  } = useGetAllInventoryItemsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = inventoryItems?.data?.map((InventoryItems) => ({
    ...InventoryItems,
    id: InventoryItems.id || "--",
    mrp: InventoryItems.mrp || "--",
    itemCode: InventoryItems.itemCode || "--",
    itemName: InventoryItems.itemName,
    minStockLevel: InventoryItems.minStockLevel || "--",
    maxStockLevel: InventoryItems.maxStockLevel || "--",
  }));

  const columns = useMemo(
    () => getInventoryItemTableColumns(router, t),
    [router, t]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-2xl md:text-2xl text-primary font-bold uppercase">
            {t("inventoryItemsB.list.title")}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/inventoryItems/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryItemsB.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryItemsB.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md overflow-hidden mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            pageName={t("inventoryItemsB.list.tableName")}
            cardShow={true}
            loading={inventoryItemsLoading}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(inventoryItems)}
          />
        </div>
      </div>
    </>
  );
};

export default InventoryItemsListingPage;
