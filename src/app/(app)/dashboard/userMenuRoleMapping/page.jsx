"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetAllUserMenuAccessGroupedQuery } from "@/features/api/authApi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { userMenuRolemappingTable } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const UserMenuRoleMappingPage = () => {
  const t = useT("access");
  const router = useRouter();
  const columns = React.useMemo(
    () => userMenuRolemappingTable(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: ListAll, isLoading } = useGetAllUserMenuAccessGroupedQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData = React.useMemo(() => {
    // New response is already grouped per user — map directly
    return ListAll?.map((item, index) => {
      const menus =
        item.permissions
          ?.map((permission) => permission.menuName)
          .filter(Boolean) || [];
      const isActive =
        item.isActive ??
        item.permissions?.some((permission) => permission.isActive);

      return {
        id: item.id,
        srNo: index + 1,
        userId: item.userId,
        userName: item.userName,
        roleId: item.roleId,
        roleName: item.roleName,
        menus,
        menusSearch: menus.join(", "),
        isActive,
      };
    });
  }, [ListAll]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("userMenuRoleMapping.list.title")}
          </h2>
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/userMenuRoleMapping/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("userMenuRoleMapping.list.add")}
          </Button>
        </div>
        <div className="bg-white rounded overflow-hidden  mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("userMenuRoleMapping.list.tableName")}
              onSearchChange={handleSearchChange}
              // pagination={getPaginationProps(ListAll)}       // Commented out because the API response is now grouped, and pagination may not be applicable in the same way.
            />
          )}
        </div>
      </div>
    </>
  );
};

export default UserMenuRoleMappingPage;
