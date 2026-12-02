"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiExitDoor } from "react-icons/gi";
import { useRouter } from "next/navigation";
import {
  useServiceResourceMappingGetQuery,
  useResourceMapperQuery,
  useSubServiceMasterQuery,
} from "@/features/api/serviceMaster";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const ResourceMappingCreationPage = () => {
  const t = useT("service");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: resourceMappingList } = useServiceResourceMappingGetQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const { data: resources } = useResourceMapperQuery();
  const { data: subServices } = useSubServiceMasterQuery();

  // Create lookup maps
  const resourcesMap =
    resources?.data?.reduce((acc, r) => {
      acc[r.id] = r.resourceName;
      return acc;
    }, {}) || {};

  const subServicesMap =
    subServices?.data?.reduce((acc, s) => {
      acc[s.id] = s.subServiceName;
      return acc;
    }, {}) || {};

  const columns = [
    {
      header: t("resourceMappingCreation.columns.subService"),
      accessor: "subService",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{subServicesMap[row.subServiceId] || "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("resourceMappingCreation.columns.resource"),
      accessor: "resource",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{resourcesMap[row.resourceId] || "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("resourceMappingCreation.columns.resourceType"),
      accessor: "resourceType",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.resourceType || "-"}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("resourceMappingCreation.columns.isMandatory"),
      accessor: "isMandatory",
      sortable: true,
      render: (row) => (
        <Button
          size="sm"
          variant={row.isMandatory ? "primary" : "dangerOutline"}
        >
          {row.isMandatory ? t("common.yes") : t("common.no")}
        </Button>
      ),
    },
    {
      header: t("resourceMappingCreation.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("resourceMappingCreation.status.active") : t("resourceMappingCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("resourceMappingCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/resourceMappingCreation/create?id=${row.id}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
            title={t("common.edit")}
            aria-label={t("common.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
          {/* |
                    <button
                        onClick={() => {
                            confirmDelete(() => {
                                console.log('Delete:', row.id);
                            });
                        }}
                        className="cursor-pointer text-red-600 transition hover:scale-110"
                    >
                        <RiDeleteBin6Line className="w-5 h-5" />
                    </button> */}
        </div>
      ),
    },
  ];

  const tableData = useMemo(
    () =>
      (resourceMappingList?.data ?? []).map((item) => ({
        ...item,
        resourceName: item?.entityType,
        subServiceName: subServicesMap[item.subServiceId] || "",
        resource: resourcesMap[item.resourceId] || "",
        resourceType: item.resourceType || "",
        isMandatory: item.isActive,
        isActive: item.isActive,
        action: item.isActive,
      })),
    [resourceMappingList]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h2 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("resourceMappingCreation.list.title")}
          </h2>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/resourceMappingCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("resourceMappingCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("resourceMappingCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md  mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            cardShow={true}
            pageName={t("resourceMappingCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(resourceMappingList)}
          />
        </div>
      </div>
    </>
  );
};

export default ResourceMappingCreationPage;
