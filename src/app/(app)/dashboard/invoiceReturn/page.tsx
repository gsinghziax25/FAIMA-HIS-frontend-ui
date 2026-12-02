"use client";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useInvoiceReturnQuery } from "@/features/api/invoiceApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getInvoiceReturnColumns } from "./constants";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const InvoiceReturnPage = () => {
  const router = useRouter();
  const t = useT("billing");
  const { lang } = useLocaleFormat();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: invoiceReturns, isLoading: invoiceReturnsLoading }: any =
    useInvoiceReturnQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = useMemo(
    () =>
      invoiceReturns?.data?.map((r, i) => ({
        srNo: i + 1,
        id: r.id,
        invoiceReturnNo: r.invoiceReturnNo,
        invoiceReturnDate: UtcToLocal(r.invoiceReturnDate),
        payerName: r.payerName,
        totalInvoiceReturnValue: r.totalInvoiceReturnValue,
        status: r.status,
        remarks: r.remarks,
        isActive: r.isActive,
        raw: r,
      })) || [],
    [invoiceReturns]
  );

  const columns = getInvoiceReturnColumns({
    router,
    t,
    lang,
  });

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex gap-2 justify-between">
        <h1 className="text-3xl font-semibold text-[#1E3553] ">
          {t("invoiceReturn.list.title")}
        </h1>
        <Button
          variant="danger"
          onClick={() => router.push(`/dashboard/invoiceReturn/create`)}
          className={undefined}
          size={undefined}
          fullWidth={undefined}
          loading={undefined}
          icon={undefined}
        >
          <FiPlus className="w-5 h-5" /> {t("invoiceReturn.list.newReturn")}
        </Button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-md mt-6 grid grid-cols-1">
        {invoiceReturnsLoading ? (
          <TableSkeleton rows={6} columns={5} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            cardShow="true"
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(invoiceReturns)}
          />
        )}
      </div>
    </div>
  );
};

export default InvoiceReturnPage;
