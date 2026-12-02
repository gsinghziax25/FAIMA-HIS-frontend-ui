/* eslint-disable react-hooks/rules-of-hooks */
"use client";
import { useResourceMappingQuery } from "@/features/api/serviceMaster";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiEdit } from "react-icons/fi";
import { FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const page = () => {
  const t = useT("service");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: resourceTypeList, isLoading } = useResourceMappingQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData = useMemo(
    () =>
      resourceTypeList?.data?.map((resource) => ({
        id: resource.id,
        resourceTypeCode: resource.resourceTypeCode,
        resourceTypeName: resource.resourceTypeName,
        description: resource.description,
        isActive: resource.isActive,
      })) ?? [],
    [resourceTypeList]
  );

  const columns = [
    {
      header: t("resourceTypeCreation.columns.code"),
      accessor: "resourceTypeCode",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <p>{row.resourceTypeCode || "-"}</p>
        </div>
      ),
    },
    {
      header: t("resourceTypeCreation.columns.name"),
      accessor: "resourceTypeName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <p>{row.resourceTypeName || "-"}</p>
        </div>
      ),
    },
    {
      header: t("resourceTypeCreation.columns.description"),
      accessor: "description",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2 max-w-87.5 leading-5">
          <p>{row.description || "-"}</p>
        </div>
      ),
    },
    {
      header: t("resourceTypeCreation.columns.status"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive
            ? t("resourceTypeCreation.status.active")
            : t("resourceTypeCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("resourceTypeCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(`/dashboard/resourceTypeCreation/create?id=${row.id}`)
            }
            className="cursor-pointer transition hover:scale-110"
            title={t("common.edit")}
          >
            <FiEdit className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
          {t("resourceTypeCreation.list.title")}
        </h1>

        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() =>
              router.push(`/dashboard/resourceTypeCreation/create`)
            }
          >
            <FiPlus className="w-5 h-5" />
            {t("resourceTypeCreation.list.add")}
          </Button>

          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />
            {t("resourceTypeCreation.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={tableData}
            cardShow={true}
            pageName={t("resourceTypeCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(resourceTypeList)}
          />
        )}
      </div>
    </div>
  );
};

export default page;
