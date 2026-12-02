"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { usePolicyMasterQuery } from "@/features/api/serviceCreationApi";
import { GiExitDoor } from "react-icons/gi";
import { getPolicyColumns } from "./constants";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const PolicyCreationPage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const columns = useMemo(() => getPolicyColumns(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: policyMasterList, isLoading: policyMasterLoading } =
    usePolicyMasterQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = useMemo(
    () =>
      policyMasterList?.data?.map((policyMaster, index) => ({
        id: policyMaster.id,
        policyName: policyMaster.policyName,
        policyCode: policyMaster.policyCode,
        effectiveDate: policyMaster.effectiveDate,
        effectiveTo: policyMaster.effectiveTo,
        description: policyMaster.description,
        isActive: policyMaster.isActive,
        createdAt: policyMaster.createdOn,
      })) ?? [],
    [policyMasterList]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("policyCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/policyCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("policyCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("policyCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {policyMasterLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("policyCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(policyMasterList)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default PolicyCreationPage;
