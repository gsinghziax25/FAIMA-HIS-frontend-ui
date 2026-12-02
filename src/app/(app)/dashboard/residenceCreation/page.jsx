"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useResidenceQuery } from "@/features/api/geoApi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { GiExitDoor } from "react-icons/gi";
import { getResidenceTablecolumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const ResidenceCreationPage = () => {
  const t = useT("geo");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const columns = useMemo(() => getResidenceTablecolumns(router, t), [router, t]);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: residences, isLoading: residencesLoading } = useResidenceQuery(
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
      residences?.data?.map((residence, index) => ({
        id: residence.id,
        residenceName: residence.residencyName,
        residenceDescription: residence.residencyDescription,
        isActive: residence.isActive,
        createdAt: formatDateTime(residence.createdAt),
      })) ?? [],
    [residences, lang]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("residenceCreation.list.title")}
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/residenceCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("residenceCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("residenceCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            cardShow="true"
            pageName={t("residenceCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(residences)}
            loading={residencesLoading}
          />
        </div>
      </div>
    </>
  );
};

export default ResidenceCreationPage;
