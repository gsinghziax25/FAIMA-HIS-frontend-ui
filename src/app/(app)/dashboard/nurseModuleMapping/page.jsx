"use client";

import React, { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { getNurseModuleMappingTableColumns } from "./constants";
import { useGetNurseModuleMappingsQuery } from "@/features/api/providerNurseApi";

const BASE_PATH = "/dashboard/nurseModuleMapping";

const NurseModuleMappingPage = () => {
  const t = useT("provider");
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: mappings, isLoading } = useGetNurseModuleMappingsQuery(
    searchPagination,
    { refetchOnMountOrArgChange: true }
  );

  const handleEdit = useCallback(
    (row) => router.push(`${BASE_PATH}/create?mappingId=${row.id}`),
    [router]
  );

  const columns = useMemo(
    () => getNurseModuleMappingTableColumns({ onEdit: handleEdit, t }),
    [handleEdit, t]
  );

  const tableData = useMemo(
    () =>
      mappings?.data?.map((m) => ({
        id: m.id,
        providerId: m.providerId,
        providerName: m.providerName,
        moduleType: m.moduleType,
        locationName: m.locationName,
        isActive: m.isActive,
      })) ?? [],
    [mappings]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
          {t("nurseModuleMapping.list.title")}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="danger" onClick={() => router.push(`${BASE_PATH}/create`)}>
            <FiPlus className="w-5 h-5" /> {t("nurseModuleMapping.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push("/dashboard")}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
            {t("nurseModuleMapping.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        <DataTable
          columns={columns}
          data={tableData}
          pageName={t("nurseModuleMapping.list.tableName")}
          cardShow="true"
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(mappings)}
          loading={isLoading}
        />
      </div>
    </div>
  );
};

export default NurseModuleMappingPage;