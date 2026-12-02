"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetVitalTypeMasterQuery } from "@/features/api/vitalApi";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const VitalTypeCreationPage = () => {
  const t = useT("clinical");
  const router = useRouter();

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: vitalTypes, isLoading: vitalTypesLoading } =
    useGetVitalTypeMasterQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const tableData = useMemo(
    () =>
      vitalTypes?.data?.map((vitalType) => ({
        id: vitalType.id,
        code: vitalType.code,
        name: vitalType.name,
        unit: vitalType.unit,
        isActive: vitalType.isActive,
        isRequired: vitalType.isRequired,
        range:
          vitalType.referenceRangeMin != null &&
          vitalType.referenceRangeMax != null
            ? `${vitalType.referenceRangeMin} - ${
                vitalType.referenceRangeMax
              } ${vitalType.unit ?? ""}`
            : "-",
      })) ?? [],
    [vitalTypes]
  );

  const columns = [
    {
      header: t("vitalTypeCreation.columns.code"),
      accessor: "code",
      sortable: true,
      columnSearchable: true,
      render: (row) => <div className="text-sm leading-5"><bdi>{row?.code}</bdi></div>,
    },
    {
      header: t("vitalTypeCreation.columns.name"),
      accessor: "name",
      sortable: true,
      columnSearchable: true,
      render: (row) => <div className="text-sm leading-5">{row.name}</div>,
    },
    {
      header: t("vitalTypeCreation.columns.unit"),
      accessor: "unit",
      sortable: true,
      columnSearchable: true,
      render: (row) => <div className="text-sm leading-5"><bdi>{row?.unit}</bdi></div>,
    },
    {
      header: t("vitalTypeCreation.columns.range"),
      accessor: "range",
      render: (row) => <div className="text-sm leading-5"><bdi>{row?.range}</bdi></div>,
    },
    {
      header: t("vitalTypeCreation.columns.isRequired"),
      accessor: "isRequired",
      render: (row) => (
        <div className="text-sm leading-5">
          {row?.isRequired ? t("common.yes") : t("common.no")}
        </div>
      ),
    },
    {
      header: t("vitalTypeCreation.columns.active"),
      accessor: "isActive",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <Button
          size="sm"
          variant={row.isActive ? "primary" : "dangerOutline"}
          onClick={() => toggleActive(row.id)}
        >
          {row.isActive ? t("vitalTypeCreation.status.active") : t("vitalTypeCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("vitalTypeCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/vitalTypeCreation/create?vitalTypeId=${row.id}`
              )
            }
            className="cursor-pointer transition hover:scale-110"
          >
            <FiEdit className="w-5 h-5" />
          </button>
        </div>
      ),
    },
  ];

  const toggleActive = (id) => {
    // setTableData((prev) =>
    //     prev.map((row) =>
    //         row.id === id ? { ...row, active: !row.active } : row
    //     )
    // );
  };

  return (
    <>
      <div className=" p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-gray-700 font-bold uppercase">
            {t("vitalTypeCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/vitalTypeCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("vitalTypeCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("vitalTypeCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            pageName={t("vitalTypeCreation.list.tableName")}
            cardShow="true"
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(vitalTypes)}
            loading={vitalTypesLoading}
          />
        </div>
      </div>
    </>
  );
};

export default VitalTypeCreationPage;
