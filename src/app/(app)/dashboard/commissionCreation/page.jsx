"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import { useCommissionMasterQuery } from "@/features/api/serviceCreationApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getCommisssionTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const CommissionCreationPage = () => {
  const t = useT("service");
  const router = useRouter();
  const columns = useMemo(() => getCommisssionTable(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: commissionList } = useCommissionMasterQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(() => commissionList?.data ?? [], [commissionList]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("commissionCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/commissionCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("commissionCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("commissionCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md  mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("commissionCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(commissionList)}
          />
        </div>
      </div>
    </>
  );
};

export default CommissionCreationPage;
