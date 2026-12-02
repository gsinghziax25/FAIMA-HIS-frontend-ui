"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllInventorySectionQuery } from "@/features/api/inventoryApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getSectionForm } from "./constants";
import { useT } from "@/lib/i18n/useT";

const InventorySectionPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const dispatch = useDispatch();
  const columns = useMemo(
    () => getSectionForm(router, toggleUserStatus, dispatch, t),
    [router, dispatch, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: inventorySection,
    isLoading: isLoading,
    isError: isError,
  } = useGetAllInventorySectionQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = inventorySection?.data?.map((InventorySection, index) => ({
    id: InventorySection.id,
    sectionCode: InventorySection.sectionCode,
    sectionName: InventorySection.sectionName,
    description: InventorySection.description,
    isActive: InventorySection.isActive,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventorySection.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/inventorySection/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("inventorySection.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventorySection.list.exit")}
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
              pageName={t("inventorySection.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventorySection)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventorySectionPage;
