"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toggleUserStatus } from "@/features/slices/userSlice";
import { useGetAllCustomUserRolesMappingsQuery } from "@/features/api/authApi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const RoleMappingPage = () => {
  const t = useT("access");
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const dispatch = useDispatch();
  const router = useRouter();
  const { data: usersData, isLoading: usersLoading } =
    useGetAllCustomUserRolesMappingsQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = useMemo(
    () =>
      usersData?.map((voucher, index) => ({
        srNo: index + 1,
        id: voucher.userId,
        userId: voucher.userId,
        roleId: voucher.roleId,
        userName: voucher.userName,
        roleName: voucher.roleName,
        isActive: voucher.isActive,
      })) ?? [],
    [usersData]
  );

  const columns = [
    {
      header: t("userRoleMapping.columns.userName"),
      accessor: "userName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("userRoleMapping.columns.roleName"),
      accessor: "roleName",
      sortable: true,
      columnSearchable: true,
    },

    {
      header: t("userRoleMapping.columns.active"),
      accessor: "isActive",

      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
          onClick={() => dispatch(toggleUserStatus(row.id))}
        >
          {row.isActive ? t("userRoleMapping.status.active") : t("userRoleMapping.status.inactive")}
        </Button>
      ),
    },

    {
      header: t("userRoleMapping.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/userRoleMapping/create?userId=${row.userId}&roleId=${row.roleId}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
            title={t("common.edit")}
            aria-label={t("common.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("userRoleMapping.list.title")}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/userRoleMapping/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("userRoleMapping.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("userRoleMapping.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {usersLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("userRoleMapping.list.tableName")}
              cardShow={true}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(usersData)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default RoleMappingPage;
