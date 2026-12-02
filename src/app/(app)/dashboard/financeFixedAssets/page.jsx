"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useRouter } from "next/navigation";
import { useFixedAssetsQuery } from "@/features/api/financeFixedAssetApi";
import { getFixedAssetsTable } from "./constants";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const FinanceFixedAssetsPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const [includeDisposed, setIncludeDisposed] = useState(false);
  const columns = useMemo(() => getFixedAssetsTable(router, t, lang), [router, t, lang]);
  const { data: response, isLoading } = useFixedAssetsQuery(includeDisposed, { refetchOnMountOrArgChange: true });

  const tableData = useMemo(() => response?.data ?? [], [response]);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeFixedAssets.list.title")}</h1>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer select-none">
            <input type="checkbox" checked={includeDisposed} onChange={(e) => setIncludeDisposed(e.target.checked)} />
            {t("financeFixedAssets.list.showDisposed")}
          </label>
          <Button variant="danger" onClick={() => router.push(`/dashboard/financeFixedAssets/create`)}>
            <FiPlus className="w-5 h-5" /> {t("financeFixedAssets.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeFixedAssets.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-3 grid grid-cols-1">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable columns={columns} data={tableData} cardShow={true} pageName={t("financeFixedAssets.list.tableName")} />
        )}
      </div>
    </div>
  );
};

export default FinanceFixedAssetsPage;
