"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import { useRouter } from "next/navigation";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { GiExitDoor } from "react-icons/gi";
import { getClinicTypeMasterColumns } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const ClinicTypeMasterPage = () => {
  const t = useT("org");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const columns = useMemo(() => getClinicTypeMasterColumns(router, t), [router, t]);
  const { data: clinicTypes, isLoading } = useClinicTypesQuery(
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

  const tableData = useMemo(() => {
    return (
      clinicTypes?.data?.map((clinicType) => ({
        clinicTypeId: clinicType.id,
        code: clinicType?.clinicTypeCode,
        clinicTypeName: clinicType.clinicTypeName,
        clinicDescription: clinicType.description,
        isActive: clinicType.isActive,
        createdAt: formatDateTime(clinicType.createdOn),
      })) ?? []
    );
  }, [clinicTypes, lang]);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("clinicTypeMaster.list.title")}
          </h2>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/clinicTypeMaster/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("clinicTypeMaster.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("clinicTypeMaster.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rows={6} columns={5} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow="true"
              pageName={t("clinicTypeMaster.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(clinicTypes)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default ClinicTypeMasterPage;
