"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { useRouter } from "next/navigation";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  useConfigSettingsQuery,
  useConfigsQuery,
} from "@/features/api/configApi";
import { GiExitDoor } from "react-icons/gi";
import { getConfigSettingsTable } from "./constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const ConfigSettingsPage = () => {
  const t = useT("access");
  const router = useRouter();
  const columns = useMemo(() => getConfigSettingsTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data, isLoading } = useConfigSettingsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });
  const configSettings = data?.data || [];
  const { data: configMasters } = useConfigsQuery();

  const configMasterMap = useMemo(() => {
    return (
      configMasters?.data?.reduce((acc, item) => {
        acc[item.id] = item.configMasterDisplayName; // 🔥 map id → display name
        return acc;
      }, {}) || {}
    );
  }, [configMasters]);

  const tableData = useMemo(
    () =>
      configSettings.map((item) => ({
        id: item.id,
        configMaster: configMasterMap[item.configMasterId] || t("configSettingCreation.list.notAvailable"),
        prefix: item.prefix,
        suffix: item.sufix || "-", // fix null
        beginFrom: item.beginFrom,
        codeLength: item.codeLength,
        isActive: item.isActive,
      })) || [],
    [configSettings, configMasterMap, t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("configSettingCreation.list.title")}
        </h1>

        <div className="flex items-center gap-2">
          <Button
            variant="danger"
            onClick={() =>
              router.push(`/dashboard/configSettingCreation/create`)
            }
          >
            <FiPlus className="w-5 h-5" /> {t("configSettingCreation.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("configSettingCreation.list.exit")}
          </Button>
        </div>
      </div>

      {/* TABLE */}
      <div className="bg-white border border-gray-200 rounded-md p-4 mt-6">
        <DataTable
          columns={columns}
          data={tableData}
          loading={isLoading}
          height="auto"
          pageName={t("configSettingCreation.list.tableName")}
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(data)}
        />
      </div>
    </div>
  );
};

export default ConfigSettingsPage;
