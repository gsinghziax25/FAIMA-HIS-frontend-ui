"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus, FiEdit } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import {
  useResourceMapperQuery,
  useResourceMapperTypeQuery,
} from "@/features/api/serviceMaster";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getResourceMappingTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const ResourceMapperPage = () => {
  const t = useT("service");
  const router = useRouter();
  const columns = useMemo(() => getResourceMappingTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: resourceMapperList } = useResourceMapperQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const { data: resourceTypes } = useResourceMapperTypeQuery();

  const resourceTypesMap = useMemo(
    () =>
      resourceTypes?.data?.reduce((acc, rt) => {
        acc[rt.id] = rt.resourceTypeName;
        return acc;
      }, {}) ?? {},
    [resourceTypes]
  );

  const tableData = useMemo(
    () =>
      resourceMapperList?.data?.map((row) => ({
        ...row,
        resourceType: resourceTypesMap[row.resourceTypeId] || "-",
      })) ?? [],
    [resourceMapperList, resourceTypesMap]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("resourceMapper.list.title")}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/resourceMapper/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("resourceMapper.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("resourceMapper.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("resourceMapper.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(resourceMapperList)}
          />
        </div>
      </div>
    </>
  );
};

export default ResourceMapperPage;
