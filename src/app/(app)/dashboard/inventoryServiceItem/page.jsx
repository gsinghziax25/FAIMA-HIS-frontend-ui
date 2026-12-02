"use client";

import CustomSelect from "@/components/formbuilder/CustomSelect";
import DataTable from "@/components/reuseableComponents/DataTable";
import Pagination from "@/components/reuseableComponents/Pagination";
import { Button } from "@/components/ui/button";
import {
  useGetAllInventoryItemsQuery,
  useGetInventoryServiceItemsQuery,
} from "@/features/api/inventoryApi";
import { useSubServiceMasterQuery } from "@/features/api/serviceMaster";
import { useRouter } from "next/navigation";
import React, { useState, useMemo } from "react";
import { FiEdit, FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";

const InventoryServiceItemListPage = () => {
  const t = useT("inventory");
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { data, isLoading } = useGetInventoryServiceItemsQuery();
  const { data: inventoryItems } = useGetAllInventoryItemsQuery();
  const { data: subServices } = useSubServiceMasterQuery();

  // 🔥 Create mapping (id → name)
  const inventoryMap = useMemo(() => {
    const map = {};
    inventoryItems?.data?.forEach((item) => {
      map[item.id] = item.itemName;
    });
    return map;
  }, [inventoryItems]);

  const subServiceMap = useMemo(() => {
    const map = {};
    subServices?.data?.forEach((item) => {
      map[item.id] = item.subServiceName;
    });
    return map;
  }, [subServices]);

  // ✅ Table Data with mapping
  const tableData = data?.data?.map((item) => ({
    id: item.id,
    subServiceName: subServiceMap[item.subServiceId] || "-",
    inventoryItemName: inventoryMap[item.inventoryItemId] || "-",
    quantity: item.quantity || "-",
    isBundled: Boolean(item.isBundled),
    itemRole: item.itemRole === "AddOn" ? "AddOn" : "Default",
    isActive: item.isActive,
  }));

  // ✅ Columns
  const columns = [
    {
      header: t("inventoryServiceItem.columns.subService"),
      accessor: "subServiceName",
      render: (row) => <span>{row.subServiceName}</span>,
    },
    {
      header: t("inventoryServiceItem.columns.inventoryItem"),
      accessor: "inventoryItemName",
      render: (row) => <span>{row.inventoryItemName}</span>,
    },
    {
      header: t("inventoryServiceItem.columns.quantity"),
      accessor: "quantity",
      render: (row) => (
        <span>
          <bdi>{row.quantity}</bdi>
        </span>
      ),
    },
    {
      header: t("inventoryServiceItem.columns.role"),
      accessor: "itemRole",
      render: (row) => <span>{t(`inventoryServiceItem.role.${row.itemRole}`)}</span>,
    },
    {
      header: t("inventoryServiceItem.columns.bundled"),
      accessor: "isBundled",
      render: (row) => (
        <span>
          {row.isBundled ? t("inventoryServiceItem.bundled.yes") : t("inventoryServiceItem.bundled.no")}
        </span>
      ),
    },
    {
      header: t("inventoryServiceItem.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
        >
          {row.isActive
            ? t("inventoryServiceItem.status.active")
            : t("inventoryServiceItem.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("inventoryServiceItem.columns.action"),
      accessor: "action",
      render: (row) => (
        <button
          className="cursor-pointer transition hover:scale-110"
          title={t("common.edit")}
          aria-label={t("common.edit")}
          onClick={() =>
            router.push(
              `/dashboard/inventoryServiceItem/create?id=${row.id}`
            )
          }
        >
          <FiEdit className="w-5 h-5" />
        </button>
      ),
    },
  ];

  // ✅ Pagination Logic
  const totalPages = Math.max(
    1,
    Math.ceil((tableData?.length || 0) / rowsPerPage)
  );

  const startIndex = (currentPage - 1) * rowsPerPage;

  const paginatedData = tableData?.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        
        {/* Header */}
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("inventoryServiceItem.list.title")}
          </h1>

          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/inventoryServiceItem/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("inventoryServiceItem.list.add")}
            </Button>

            <Button
              variant="outline"
              onClick={() => router.push(`/dashboard`)}
            >
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("inventoryServiceItem.list.exit")}
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6">
          <DataTable
            columns={columns}
            data={paginatedData}
            height="auto"
            pageName={t("inventoryServiceItem.list.tableName")}
          />
        </div>

        {/* Pagination */}
        <div className="mt-5">
          <div className="flex gap-3 justify-between items-center flex-col lg:flex-row">
            
            <div className="text-sm">
              <Trans
                t={t}
                i18nKey="inventoryServiceItem.pagination.showing"
                values={{ page: currentPage, total: totalPages }}
                components={{ strong: <strong /> }}
              />
            </div>

            <div className="flex gap-5 items-center flex-col lg:flex-row">
              
              {/* Rows per page */}
              <div className="w-28 flex items-center gap-2">
                <span className="text-sm">{t("inventoryServiceItem.pagination.rows")}</span>
                <CustomSelect
                  name="rowsPerPage"
                  options={[
                    { label: "10", value: 10 },
                    { label: "20", value: 20 },
                    { label: "50", value: 50 },
                  ]}
                  value={rowsPerPage}
                  onChange={(val) => {
                    setRowsPerPage(Number(val));
                    setCurrentPage(1);
                  }}
                />
              </div>

              {/* Pagination Controls */}
              <Pagination
                page={currentPage}
                totalPages={totalPages}
                onPrev={() => setCurrentPage((p) => Math.max(1, p - 1))}
                onNext={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                onPage={(p) => setCurrentPage(p)}
              />
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default InventoryServiceItemListPage;