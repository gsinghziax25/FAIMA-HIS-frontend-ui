"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useFinancialsQuery } from "@/features/api/financialApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getFinancialsTable } from "./constants";
import { formatDateForSearch } from "@/utils/helpers";
import { useT } from "@/lib/i18n/useT";

const FinancialCreationPage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const columns = useMemo(() => getFinancialsTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: financialsList,
    isLoading: financialsLoading,
    isError: financialsError,
  } = useFinancialsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(
    () =>
      financialsList?.data?.map((financial, index) => ({
        id: financial.id,
        financialName: financial.yearName,
        fromDate: formatDateForSearch(financial.fromDate),
        toDate: formatDateForSearch(financial.toDate),
        fromDateRaw: financial.fromDate,
        toDateRaw: financial.toDate,
        createdOn: financial.createdOn,
        isActive: financial.isActive,
      })) ?? [],
    [financialsList]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("financialCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/financialCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("financialCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financialCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {financialsLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("financialCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(financialsList)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default FinancialCreationPage;
