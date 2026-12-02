"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useRouter } from "next/navigation";
import { useAccountGroupsQuery } from "@/features/api/financeAccountGroupApi";
import { getAccountGroupsTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const FinanceAccountGroupsPage = () => {
  const t = useT("finance");
  const router = useRouter();
  const columns = useMemo(() => getAccountGroupsTable(router, t), [router, t]);

  const {
    data: groupsResponse,
    isLoading: groupsLoading,
  } = useAccountGroupsQuery(undefined, { refetchOnMountOrArgChange: true });

  const tableData = useMemo(
    () =>
      groupsResponse?.data?.map((group) => ({
        id: group.id,
        code: group.code,
        name: group.name,
        classification: group.classification,
        isActive: group.isActive,
        subGroupCount: group.subGroups?.length ?? 0,
      })) ?? [],
    [groupsResponse]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("financeAccountGroups.list.title")}
        </h1>
        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/financeAccountGroups/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("financeAccountGroups.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeAccountGroups.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
        {groupsLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("financeAccountGroups.list.tableName")}
          />
        )}
      </div>
    </div>
  );
};

export default FinanceAccountGroupsPage;
