"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useEntityQuery, useTenantsQuery } from "@/features/api/tenantApi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getEntitytTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const RoleEntityListPage = () => {
  const t = useT("org");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = useMemo(() => getEntitytTableColumns(router, t), [router, t]);

  const { data: entities, isLoading: isEntitiesLoading } = useEntityQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const { data: tenants, isLoading: isTenantsLoading } = useTenantsQuery();
  const tenantNameById = useMemo(
    () =>
      (tenants?.data ?? []).reduce((acc, tenant) => {
        acc[String(tenant.id)] = tenant?.tenantName;
        return acc;
      }, {}),
    [tenants]
  );
  const tableData = useMemo(
    () =>
      (entities?.data ?? []).map((item) => ({
        ...item,
        entityType: item?.entityType,
        tenantName:
          tenantNameById[String(item.tenantId)] || item.tenantId || "",
        isActive: item.isActive,
      })),
    [entities, tenantNameById]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("entity.list.title")}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/entity/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("entity.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("entity.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        {isEntitiesLoading || isTenantsLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("entity.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(entities)}
            showSearchAndFilter={false}
          />
        )}
      </div>
    </div>
  );
};

export default RoleEntityListPage;
