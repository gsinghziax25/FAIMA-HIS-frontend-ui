"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useVoucherTypeQuery } from "@/features/api/invoiceApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const VoucherTypeCreationPage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const {
    data: vouchers,
    isLoading: voucherTypeLoading,
    isError: voucherTypeError,
  } = useVoucherTypeQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      vouchers?.data?.map((voucher, index) => ({
        id: voucher.id,
        voucherTypeName: voucher.voucherTypeName,
        voucherTypeDisplayName: voucher.voucherTypeDisplayName,
        voucherTypeDescription: voucher.voucherTypeDescription,
        isActive: voucher.isActive,
        createdOn: voucher.createdOn,
      })) ?? [],
    [vouchers]
  );

  const columns = useMemo(() => [
    {
      header: t("voucherTypeCreation.columns.voucherTypeName"),
      accessor: "voucherTypeName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5">
          {row?.voucherTypeName}
        </div>
      ),
    },
    {
      header: t("voucherTypeCreation.columns.voucherTypeDisplayName"),
      accessor: "voucherTypeDisplayName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5">
          {row?.voucherTypeDisplayName}
        </div>
      ),
    },
    {
      header: t("voucherTypeCreation.columns.description"),
      accessor: "voucherTypeDescription",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-87.5 text-sm leading-5">
          {row?.voucherTypeDescription}
        </div>
      ),
    },

    {
      header: t("voucherTypeCreation.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("voucherTypeCreation.status.active") : t("voucherTypeCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("voucherTypeCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/voucherTypeCreation/create?voucherId=${row.id}`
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
  ], [router, t]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("voucherTypeCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/voucherTypeCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("voucherTypeCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("voucherTypeCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {voucherTypeLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("voucherTypeCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(vouchers)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default VoucherTypeCreationPage;
