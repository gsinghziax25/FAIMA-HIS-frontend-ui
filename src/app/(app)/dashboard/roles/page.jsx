"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRolesQuery } from "@/features/api/rolesApi";
import { useEntityQuery } from "@/features/api/tenantApi";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getRolesTableColumns, getRoleTypeLabel } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const RoleListPage = () => {
  const t = useT("access");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = useMemo(() => getRolesTableColumns(router, t), [router, t]);

  const { data: roles, isLoading: rolesLoading } = useRolesQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const { data: entities, isLoading: entitiesLoading } = useEntityQuery();
  console.log(roles, "roles");

  const entityNameById = useMemo(
    () =>
      (entities?.data ?? []).reduce((acc, entity) => {
        acc[String(entity.id)] = entity?.entityName;
        return acc;
      }, {}),
    [entities]
  );

  const tableData = useMemo(
    () =>
      (roles?.data ?? []).map((role) => ({
        ...role,
        roleTypeName: getRoleTypeLabel(role?.roleType, t),
        entityId: role?.entityId,
        entityName: entityNameById[String(role?.entityId)] || "",
      })),
    [roles, entityNameById]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("roles.list.title")}
        </h2>
        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/roles/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("roles.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("roles.list.exit")}
          </Button>
        </div>
      </div>
      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        {rolesLoading || entitiesLoading ? (
          <TableSkeleton rawPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            pageName={t("roles.list.tableName")}
            cardShow={true}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(roles)}
          />
        )}
      </div>
    </div>
  );
};

export default RoleListPage;
