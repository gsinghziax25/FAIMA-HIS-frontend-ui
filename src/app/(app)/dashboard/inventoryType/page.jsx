"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import {
  useGetAllInventoryTypeQuery,
  useGetAllInventoryGroupQuery,
} from "@/features/api/inventoryApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getTypeForm } from "./constants";
import { useT } from "@/lib/i18n/useT";

const InventoryTypePage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const columns = useMemo(() => getTypeForm(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: inventoryType,
    isLoading: inventoryTypeLoading,
    isError: inventoryTypeError,
  } = useGetAllInventoryTypeQuery();

  const { data: typeList } = useGetAllInventoryGroupQuery();

  const groupMap =
    typeList?.data?.reduce((acc, group) => {
      acc[group.id] = group.groupName;
      return acc;
    }, {}) || {};

  const tableData = inventoryType?.data?.map((InventoryType, index) => ({
    id: InventoryType.id,
    groupName: InventoryType.groupId
      ? groupMap[InventoryType.groupId] || "-"
      : "-",
    TypeCode: InventoryType.typeCode || "-",
    TypeName: InventoryType.typeName || "-",
    description: InventoryType.description || "-",
    isActive: InventoryType.isActive,
  }));

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryType.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/inventoryType/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryType.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryType.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            pageName={t("inventoryType.list.tableName")}
            cardShow={true}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(typeList)}
          />
        </div>
      </div>
    </>
  );
};

export default InventoryTypePage;
