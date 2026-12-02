"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useRouter } from "next/navigation";
import { useVouchersQuery } from "@/features/api/financeVoucherApi";
import { getVouchersTable } from "./constants";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const FinanceVouchersPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const columns = useMemo(() => getVouchersTable(router, t, lang), [router, t, lang]);
  const { data: response, isLoading } = useVouchersQuery(undefined, { refetchOnMountOrArgChange: true });

  const tableData = useMemo(() => response?.data ?? [], [response]);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeVouchersB.list.title")}</h1>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => router.push(`/dashboard/financeVouchers/create`)}>
            <FiPlus className="w-5 h-5" /> {t("financeVouchersB.list.new")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeVouchersB.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-3 grid grid-cols-1">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable columns={columns} data={tableData} cardShow={true} pageName={t("financeVouchersB.list.tableName")} />
        )}
      </div>
    </div>
  );
};

export default FinanceVouchersPage;
