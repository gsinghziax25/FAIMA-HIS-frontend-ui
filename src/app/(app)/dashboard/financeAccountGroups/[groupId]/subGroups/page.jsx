"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { GoArrowLeft } from "react-icons/go";
import Link from "next/link";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useRouter, useParams } from "next/navigation";
import {
  useAccountGroupByIdQuery,
  useSubGroupsByGroupQuery,
} from "@/features/api/financeAccountGroupApi";
import { getAccountSubGroupsTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const AccountSubGroupsPage = () => {
  const t = useT("finance");
  const router = useRouter();
  const { groupId } = useParams();
  const columns = useMemo(() => getAccountSubGroupsTable(router, groupId, t), [router, groupId, t]);

  const { data: groupResponse } = useAccountGroupByIdQuery(groupId, {
    skip: !groupId,
  });
  const {
    data: subGroupsResponse,
    isLoading: subGroupsLoading,
  } = useSubGroupsByGroupQuery(groupId, {
    skip: !groupId,
    refetchOnMountOrArgChange: true,
  });

  const group = groupResponse?.data;

  const tableData = useMemo(
    () =>
      subGroupsResponse?.data?.map((sg) => ({
        id: sg.id,
        code: sg.code,
        name: sg.name,
        isActive: sg.isActive,
      })) ?? [],
    [subGroupsResponse]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <Link
        href="/dashboard/financeAccountGroups"
        className="my-2 group flex items-center gap-2 duration-300 hover:text-(--primary-red) w-fit"
      >
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
        {t("financeAccountGroups.subGroups.backToGroups")}
      </Link>
      <div className="flex items-center gap-2 justify-between mt-4">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("financeAccountGroups.subGroups.list.title")}{group ? <> — <bdi>{group.code}</bdi> {group.name}</> : ""}
        </h1>
        <Button
          variant="danger"
          onClick={() =>
            router.push(`/dashboard/financeAccountGroups/${groupId}/subGroups/create`)
          }
        >
          <FiPlus className="w-5 h-5" /> {t("financeAccountGroups.subGroups.list.add")}
        </Button>
      </div>
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
        {subGroupsLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("financeAccountGroups.subGroups.list.tableName")}
          />
        )}
      </div>
    </div>
  );
};

export default AccountSubGroupsPage;
