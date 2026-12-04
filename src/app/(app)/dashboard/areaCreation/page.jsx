"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useAreasQuery } from "@/features/api/geoApi";
import { GiExitDoor } from "react-icons/gi";
import { getAreatableColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { usePagePermission } from "@/context/MenuPermissionContext";

const AreaCreationPage = () => {
  const { canRead, canWrite, canDelete, isLoading } = usePagePermission();
  console.log("========== Permission Status ==========");
  console.log("Read Permission:", canRead);
  console.log("Write Permission:", canWrite);
  console.log("Delete Permission:", canDelete);
  console.log("Loading Status:", isLoading);
  console.log("=======================================");
  const t = useT("geo");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = useMemo(() => getAreatableColumns(router, t), [router, t]);
  const { data: areas, isLoading: areasLoading } = useAreasQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const formatDateTime = (value) => {
    if (!value) return "-";
    return new Date(value).toLocaleString(dateLocale(lang), {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const tableData = useMemo(
    () =>
      areas?.data?.map((area) => ({
        id: area.id,
        areaName: area.areaDisplayName,
        areaDescription: area.areaDescription,
        isActive: area.isActive,
        createdAt: formatDateTime(area.createdOn),
        ...area,
      })) ?? [],
    [areas, lang]
  );

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("areaCreation.list.title")}
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              permission="write"
              canWrite={canWrite}
              onClick={() => router.push(`/dashboard/areaCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("areaCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
              {t("areaCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            cardShow="true"
            pageName={t("areaCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(areas)}
            loading={areasLoading}
          />
        </div>
      </div>
    </>
  );
};

export default AreaCreationPage;
