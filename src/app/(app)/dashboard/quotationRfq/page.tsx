"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { getQuotationRfqTableColumns } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { Button } from "@/components/ui/button";
import { useGetAllIndentItemsQuery } from "@/features/api/inventoryTransactionsApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { FiDownload, FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useT } from "@/lib/i18n/useT";

export default function QuotationRfq() {
  const router = useRouter();
  const t: any = useT("stock");
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data, isLoading } = useGetAllIndentItemsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = data?.data.data?.map((item) => ({
    id: item.id,
    indentName: item?.indentNumber || "-",
    itemName: item?.itemName || "-",
    quantity: item?.quantity ?? "-",
    isShow: item?.isShow,
    remarks: item?.remarks || "-",
    isActive: item?.isActive,
  }));

  const columns = useMemo(
    () => getQuotationRfqTableColumns(router, t),
    [router, t]
  );
  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      {/* Header */}
      <div className="flex items-center gap-2 justify-between">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-1">
            {t("quotationRfq.list.title")}
          </h1>
          <p
            className="mt-0 text-sm text-slate-500"
            onClick={() =>
              router.push(`/dashboard/quotationRfq/generatepo&Negotiate`)
            }
          >
            {t("quotationRfq.list.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            // onClick={onExport}
            // disabled={isExporting}
            variant="outline"
            className="border-gray-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
          >
            <FiDownload className="w-4 h-4" />
            <span className="ms-1 text-sm">{t("quotationRfq.list.export")}</span>
          </Button>
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/quotationRfq/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("quotationRfq.list.enterQuotation")}
          </Button>

          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
            {t("quotationRfq.list.exit")}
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
            pageName={t("quotationRfq.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(data)}
          />
        )}
      </div>
    </div>
  );
}
