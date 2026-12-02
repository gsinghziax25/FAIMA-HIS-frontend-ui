"use client";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useConfigsQuery, useConfigTypeQuery } from "@/features/api/configApi";
import { useMemo } from "react";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { getConfigCreationTableColumns } from "./constants";
import { toActiveSearch } from "@/utils/helpers";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const ConfigCreationPage = () => {
  const t = useT("access");
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: configs, isLoading: isConfigsLoading } = useConfigsQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });
  const { data: configsType, isLoading: isConfigTypeLoading } =
    useConfigTypeQuery();

  const isLoading = isConfigsLoading || isConfigTypeLoading;

  const configTypeMap = useMemo(() => {
    return (
      configsType?.data?.reduce((acc, type) => {
        acc[type.id] = type.configTypeDisplayName;
        return acc;
      }, {}) || {}
    );
  }, [configsType]);

  const tableData = useMemo(
    () =>
      configs?.data?.map((config) => ({
        id: config.id,
        configName: config.configMasterDisplayName,
        configDescription: config.configMasterDescription,
        configType: configTypeMap[config.configTypeId] || t("configCreation.list.notAvailable"),
        isActive: config.isActive,
      })) || [],
    [configs, configTypeMap, t]
  );

  const columns = getConfigCreationTableColumns(router, t);

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("configCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/configCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("configCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("configCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {isLoading ? (
            <TableSkeleton rowsPerPage={8} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              height="auto"
              pageName={t("configCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(configs)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default ConfigCreationPage;
