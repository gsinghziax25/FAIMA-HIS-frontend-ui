"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { useGetAllInventoryStorageConditionQuery } from "@/features/api/inventoryApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InventoryStorageConditionPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: inventoryStorageCondition,
    isLoading: isLoading,
    isError: isError,
  } = useGetAllInventoryStorageConditionQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = inventoryStorageCondition?.data?.map(
    (InventoryStorageCondition, index) => ({
      id: InventoryStorageCondition.id,
      storageConditionCode:
        InventoryStorageCondition.storageConditionCode || "-",
      storageConditionName:
        InventoryStorageCondition.storageConditionName || "-",
      description: InventoryStorageCondition.description || "-",
      isActive: InventoryStorageCondition.isActive,
    })
  );

  const columns = useMemo(
    () => [
      {
        header: t("inventoryStorageCondition.columns.storageConditionCode"),
        sortable: true,
        columnSearchable: true,
        accessor: "storageConditionCode",
        render: (row) => (
          <p>
            <bdi>{row.storageConditionCode}</bdi>
          </p>
        ),
      },
      {
        header: t("inventoryStorageCondition.columns.storageConditionName"),
        sortable: true,
        columnSearchable: true,
        accessor: "storageConditionName",
        render: (row) => <p>{row.storageConditionName}</p>,
      },
      {
        header: t("inventoryStorageCondition.columns.description"),
        sortable: true,
        columnSearchable: true,
        accessor: "description",
        render: (row) => (
          <span
            className="block max-w-[200px] truncate"
            title={row.description}
          >
            {row.description}
          </span>
        ),
      },
      {
        header: t("inventoryStorageCondition.columns.active"),
        accessor: "active",
        render: (row) => (
          <Button
            size="sm"
            variant={row.isActive ? "primary" : "dangerOutline"}
          >
            {row.isActive
              ? t("inventoryStorageCondition.status.active")
              : t("inventoryStorageCondition.status.inactive")}
          </Button>
        ),
      },

      {
        header: t("inventoryStorageCondition.columns.action"),
        accessor: "action",
        render: (row) => (
          <div className="flex gap-2">
            <button
              onClick={() =>
                router.push(
                  `/dashboard/inventoryStorageCondition/create?inventoryStorageConditionId=${row.id}`
                )
              }
              className="cursor-pointer transition hover:scale-110"
              title={t("common.edit")}
              aria-label={t("common.edit")}
            >
              <FiEdit className="w-5 h-5" />
            </button>
          </div>
        ),
      },
    ],
    [router, t]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryStorageCondition.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryStorageCondition/create`)
              }
            >
              <FiPlus className="w-5 h-5" />{" "}
              {t("inventoryStorageCondition.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
              {t("inventoryStorageCondition.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            pageName={t("inventoryStorageCondition.list.tableName")}
            cardShow={true}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(inventoryStorageCondition)}
          />
        </div>
      </div>
    </>
  );
};

export default InventoryStorageConditionPage;
