"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import {
  useGetAllInventoryItemVendorQuery,
  useGetAllInventoryItemsQuery,
  useGetAllInventoryVendorMasterQuery,
} from "@/features/api/inventoryApi";
import { getItemVendorTable } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InventoryItemVendorListingPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const columns = useMemo(() => getItemVendorTable(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: itemVSVendor } = useGetAllInventoryItemVendorQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const { data: vendorMasters } = useGetAllInventoryVendorMasterQuery();
  const { data: inventoryItems } = useGetAllInventoryItemsQuery();

  const vendorMap =
    vendorMasters?.data?.reduce((acc, vendor) => {
      acc[vendor.id] = vendor.vendorName;
      return acc;
    }, {}) || {};

  const itemMap =
    inventoryItems?.data?.reduce((acc, item) => {
      acc[item.id] = item.itemName;
      return acc;
    }, {}) || {};

  const tableData = itemVSVendor?.data?.map((iv) => ({
    id: iv.id,
    vendorName: vendorMap[iv.vendorId] || "-",
    itemName: itemMap[iv.itemId] || "-",
    isActive: iv.isActive,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryItemVendor.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryItemVendor/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryItemVendor.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryItemVendor.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            pageName={t("inventoryItemVendor.list.tableName")}
            cardShow={true}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(itemVSVendor)}
          />
        </div>
      </div>
    </>
  );
};

export default InventoryItemVendorListingPage;
