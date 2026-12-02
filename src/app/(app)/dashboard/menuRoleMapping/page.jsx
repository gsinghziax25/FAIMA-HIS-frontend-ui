"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetAllRoleMenuAccessQuery } from "@/features/api/authApi";
import { menuRoleMappingTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";

const MenuRoleMappingPage = () => {
  const t = useT("access");
  const router = useRouter();
  const columns = useMemo(
    () => menuRoleMappingTableColumns(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: roleMenuMappings, isLoading: mappingsLoading } =
    useGetAllRoleMenuAccessQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = useMemo(() => {
    const mappings = Array.isArray(roleMenuMappings)
      ? roleMenuMappings
      : roleMenuMappings?.data;

    if (!Array.isArray(mappings)) return [];

    const roleMap = new Map();

    mappings.forEach((m) => {
      if (!roleMap.has(m.roleId)) {
        roleMap.set(m.roleId, {
          roleId: m.roleId,
          roleName: m.roleName,
          isActive: m.isActive,
          menus: [],
        });
      }

      if (m.isActive && !m.isDelete) {
        roleMap.get(m.roleId).menus.push(m.menuName);
      }
    });

    return Array.from(roleMap.values()).map((role, index) => ({
      srNo: index + 1,
      ...role,
      menusSearch: role.menus.filter(Boolean).join(", "),
    }));
  }, [roleMenuMappings]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("menuRoleMapping.list.title")}
          </h1>
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/menuRoleMapping/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("menuRoleMapping.list.add")}
          </Button>
        </div>

        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {mappingsLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              cardShow={true}
              pageName={t("menuRoleMapping.list.tableName")}
              onSearchChange={handleSearchChange}
              // pagination={getPaginationProps(roleMenuMappings)}  // Commented out because the API response is now grouped, and pagination may not be applicable in the same way.
            />
          )}
        </div>
      </div>
    </>
  );
};

export default MenuRoleMappingPage;
