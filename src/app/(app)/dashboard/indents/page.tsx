"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useGetAllIndentItemsQuery } from "@/features/api/inventoryTransactionsApi";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { useT } from "@/lib/i18n/useT";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getIndentTableColumns } from "./constants";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

const Indents = () => {
  const t = useT("stock");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data, isLoading } = useGetAllIndentItemsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const indentResponse = data?.data ?? data;
  const indentRecords = Array.isArray(indentResponse)
    ? indentResponse
    : indentResponse?.data ?? [];

  const tableData = indentRecords?.map((item) => ({
    id: item.id,
    indentName: item?.indentNumber || "-",
    indentNumber: item?.indentNumber,
    indentDate: UtcToLocal(item?.createdOn || "-"),
    isShow: item?.isShow,
    remarks: item?.remarks || "-",
    isActive: item?.isActive,
  }));

  const columns = useMemo(() => getIndentTableColumns(router, t), [router, t]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        {/* Header */}
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("indentsB.list.title")}
          </h1>

          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/indents/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("indentsB.list.addIndent")}
            </Button>

            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("indentsB.list.exit")}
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
              pageName={t("indentsB.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(indentResponse)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default Indents;
