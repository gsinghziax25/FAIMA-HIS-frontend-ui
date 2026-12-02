"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetMenusQuery } from "@/features/api/authApi";
import { getMenuCreationTableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useTranslation } from "react-i18next";

const MenuListPage = () => {
  const t = useT("access");
  const router = useRouter();
  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");

  const columns = useMemo(
    () => getMenuCreationTableColumns(router, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: menus, isLoading } = useGetMenusQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

  const tableData = useMemo(() => {
    if (!menus?.data) return [];

    const rows = menus?.data.map((m) => {
      return {
        ...m,
        id: m.menuId,
        parentMenu: isArabic
          ? m.parentMenuNameArabic || m.parentMenuName || ""
          : m.parentMenuName || m.parentMenuNameArabic || "",

        menuName: isArabic
          ? m.menuNameArabic || m.menuName || ""
          : m.menuName || m.menuNameArabic || "",

        url: m.menuUrl || "",
        displayOrder: m.displayOrder || 0,
      };
    });

    return rows.map((row, index) => ({
      ...row,
      srNo: index + 1,
    }));
  }, [menus, isArabic]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between text-gray-700">
          <h1 className="text-xl md:text-2xl font-bold uppercase text-gray-700">
            {t("menus.list.title")}
          </h1>
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/menus/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("menus.list.add")}
          </Button>
        </div>

        <div className="bg-white border border-gray-200 rounded-md overflow-hidden mt-5  grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            cardShow={true}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(menus)}
            loading={isLoading}
          />
        </div>
      </div>
    </>
  );
};

export default MenuListPage;
