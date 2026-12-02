"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import {
  useServiceCommissionMappingQuery,
} from "@/features/api/serviceCreationApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getCommissionMapperTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const CommissionMapperCreationPage = () => {
  const t = useT("service");
  const router = useRouter();
  const columns = useMemo(
    () => getCommissionMapperTable(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: commissionMappingList } = useServiceCommissionMappingQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData =
    commissionMappingList?.data?.map((row) => ({
      ...row,
      commissionName: row?.commissionName || "-",
      subServiceName: row?.subServiceName || "-",
    })) || [];

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-gray-700 font-bold uppercase tracking-wide">
            {t("commissionMapperCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/commissionMapperCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("commissionMapperCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("commissionMapperCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md  mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            cardShow={true}
            pageName={t("commissionMapperCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(commissionMappingList)}
          />
        </div>
      </div>
    </>
  );
};

export default CommissionMapperCreationPage;
