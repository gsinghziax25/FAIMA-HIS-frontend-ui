"use client";

import React, { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";
import { getProviderNurseMappingTableColumns } from "./constants";
import { useGetProviderNurseMappingsQuery } from "@/features/api/providerNurseApi";


const BASE_PATH = "/dashboard/providerNurseMapping";

const ProviderNurseMappingPage = () => {
  const t = useT("provider");
  const { lang } = useLocaleFormat();
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: mappings, isLoading } = useGetProviderNurseMappingsQuery(
    searchPagination,
    { refetchOnMountOrArgChange: true }
  );

  const handleEdit = useCallback(
    (row) => router.push(`${BASE_PATH}/create?mappingId=${row.id}`),
    [router]
  );


  const columns = useMemo(
    () =>
      getProviderNurseMappingTableColumns({
        onEdit: handleEdit,
        t,
      }),
    [handleEdit, t]
  );

  const tableData = useMemo(() => {
    const locale = dateLocale(lang);
    const formatDateTime = (value) =>
      value
        ? new Date(value).toLocaleString(locale, {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "-";

    return (
      mappings?.data?.map((m) => ({
        id: m.id,
        doctorId: m.doctorId,
        doctorName: m.doctorName,
        nurseId: m.nurseId,
        nurseName: m.nurseName,
        isActive: m.isActive,
        createdAt: formatDateTime(m.createdOn),
      })) ?? []
    );
  }, [mappings, lang]);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("providerNurseMapping.list.title")}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => router.push(`${BASE_PATH}/create`)}>
            <FiPlus className="w-5 h-5" /> {t("providerNurseMapping.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("providerNurseMapping.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        <DataTable
          columns={columns}
          data={tableData}
          pageName={t("providerNurseMapping.list.tableName")}
          cardShow="true"
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(mappings)}
          loading={isLoading}
        />
      </div>
    </div>
  );
};

export default ProviderNurseMappingPage;