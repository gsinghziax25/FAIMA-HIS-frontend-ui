/* eslint-disable react-hooks/rules-of-hooks */
"use client";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useGetAllInventoryVendorTypeMasterQuery } from "@/features/api/inventoryApi";
import { useRouter } from "next/navigation";
import React, { useMemo } from "react";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { getVendorTypeTable } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const page = () => {
  const t = useT("inventory");
  const router = useRouter();
  const columns = useMemo(() => getVendorTypeTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: vendorTypeList, isLoading } =
    useGetAllInventoryVendorTypeMasterQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = vendorTypeList?.data?.map((item) => ({
    id: item.id,
    typeName: item?.vendorTypeName || "-",
    typeCode: item?.vendorTypeCode || "-",
    description: item?.description || "-",
    isActive: item?.isActive,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryVendorTypeMaster.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryVendorTypeMaster/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryVendorTypeMaster.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryVendorTypeMaster.list.exit")}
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
              pageName={t("inventoryVendorTypeMaster.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(vendorTypeList)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default page;
