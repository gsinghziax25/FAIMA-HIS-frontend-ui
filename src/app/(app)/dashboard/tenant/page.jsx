"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useTenantsQuery } from "@/features/api/tenantApi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getEntityTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const TenantListPage = () => {
  const t = useT("org");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const columns = useMemo(() => getEntityTableColumns(router, t), [router, t]);
  const { data: tenants, isLoading: isTenantsLoading } = useTenantsQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData = useMemo(
    () =>
      tenants?.data?.map((tenant) => ({
        ...tenant,
      })) ?? [],
    [tenants]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("tenant.list.title")}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/tenant/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("tenant.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("tenant.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        {isTenantsLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("tenant.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(tenants)}
            showSearchAndFilter={false}
          />
        )}
      </div>
    </div>
  );
};

export default TenantListPage;
