"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useInvoiceTypeQuery } from "@/features/api/invoiceApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getInvoiceTypeTable } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const InvoiceTypeCreationPage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const columns = useMemo(() => getInvoiceTypeTable(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: invoices, isLoading: invoiceTypeLoading } = useInvoiceTypeQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData = useMemo(
    () =>
      invoices?.data?.map((invoice, index) => ({
        id: invoice.id,
        invoiceTypeName: invoice.invoiceTypeName,
        invoiceTypeDisplayName: invoice.invoiceTypeDisplayName,
        invoiceTypeDescription: invoice.invoiceTypeDescription,
        isActive: invoice.isActive,
        createdOn: invoice.createdOn,
      })) ?? [],
    [invoices]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("invoiceTypeCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/invoiceTypeCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("invoiceTypeCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("invoiceTypeCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {invoiceTypeLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("invoiceTypeCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(invoices)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InvoiceTypeCreationPage;
