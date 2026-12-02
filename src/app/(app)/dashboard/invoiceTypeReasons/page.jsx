"use client";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import React from "react";
import { FiEdit, FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import { useInvoiceReturnReasonQuery } from "@/features/api/invoiceApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

export default function InvoiceTypeReasons() {
  const t = useT("invoicing");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: returnsData } = useInvoiceReturnReasonQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const columns = [
    { header: t("invoiceTypeReasons.columns.reason"), accessor: "reason" },
    { header: t("invoiceTypeReasons.columns.description"), accessor: "description" },
    {
      header: t("invoiceTypeReasons.columns.active"),
      accessor: "isActive",

      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("invoiceTypeReasons.status.active") : t("invoiceTypeReasons.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("invoiceTypeReasons.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/invoiceTypeReasons/create?invoiceReturnReasonId=${row.id}`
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
  ];

  const tableData =
    returnsData?.data?.map((row) => ({
      ...row,
      reason: row?.invoiceReturnReasonDisplayName || "-",
      description: row?.invoiceReturnReasonDescription || "-",
      isActive: row?.isActive,
    })) || [];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("invoiceTypeReasons.list.title")}
        </h1>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/invoiceTypeReasons/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("invoiceTypeReasons.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("invoiceTypeReasons.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
        <DataTable
          columns={columns}
          data={tableData}
          cardShow={true}
          pageName={t("invoiceTypeReasons.list.tableName")}
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(returnsData)}
        />
      </div>
    </div>
  );
}
