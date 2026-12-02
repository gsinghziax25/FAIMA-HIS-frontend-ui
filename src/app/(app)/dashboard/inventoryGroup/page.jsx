"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllInventoryGroupQuery } from "@/features/api/inventoryApi";
import { useDispatch } from "react-redux";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { groupTableList } from "./constants";
import { useT } from "@/lib/i18n/useT";

const InventoryGroupListingPage = () => {
  const t = useT("inventory");
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const dispatch = useDispatch();
  const router = useRouter();
  const columns = useMemo(
    () => groupTableList(router, toggleUserStatus, dispatch, t),
    [router, dispatch, t]
  );

  const {
    data: inventoryGroup,
    isLoading: inventoryGroupLoading,
    isError: inventoryGroupError,
  } = useGetAllInventoryGroupQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = inventoryGroup?.data?.map((InventoryGroup, index) => ({
    id: InventoryGroup.id,
    name: InventoryGroup.groupName,
    code: InventoryGroup.groupCode,
    isActive: InventoryGroup.isActive,
    description: InventoryGroup.description,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryGroup.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/inventoryGroup/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryGroup.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryGroup.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {inventoryGroupLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("inventoryGroup.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(inventoryGroup)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InventoryGroupListingPage;
