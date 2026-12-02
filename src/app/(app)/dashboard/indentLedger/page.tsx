/* eslint-disable react-hooks/rules-of-hooks */
"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useGetIndentLedgersQuery } from "@/features/api/inventoryTransactionsApi";
import { useRouter } from "next/navigation";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { getIndentLedgerTable } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const page = () => {
  const t = useT("stock");
  const { data, isLoading } = useGetIndentLedgersQuery({});
  const router = useRouter();
  console.log(data?.data?.data, "data?1234");

  const tableData = data?.data?.data?.map((item) => ({
    id: item.id,
    indentNumber: item.indentNumber || "-",
    indent: item.indentId || "-",
    isActive: item.isActive,
  }));

  const columns = getIndentLedgerTable(router, t);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("indentLedger.list.title")}
        </h1>

        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/indentLedger/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("indentLedger.list.addLedger")}
          </Button>

          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5" /> {t("indentLedger.list.exit")}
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
            pageName={t("indentLedger.list.tableName")}
            //   loading={isLoading}
          />
        )}
      </div>
    </div>
  );
};

export default page;
