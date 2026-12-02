"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import {
  useServiceDiscountMappingQuery,
} from "@/features/api/discountApi";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";

const DiscountMapperCreationPage = () => {
  const t = useT("service");
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: discountMappingList } = useServiceDiscountMappingQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData =
    discountMappingList?.data?.map((row) => ({
      ...row,
      discountName: row?.discountName || "-",
      subServiceName: row.subServiceName || "-",
    })) || [];

  const columns = [
    {
      header: t("discountMapperCreation.columns.discountName"),
      accessor: "discountName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("discountMapperCreation.columns.subServiceName"),
      accessor: "subServiceName",
      sortable: true,
      columnSearchable: true,
    },
    {
      header: t("discountMapperCreation.columns.active"),
      accessor: "isActive",
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("discountMapperCreation.status.active") : t("discountMapperCreation.status.inactive")}
        </Button>
      ),
    },
    {
      header: t("discountMapperCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/discountMapperCreation/create?id=${row.id}`
              )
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
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("discountMapperCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/discountMapperCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("discountMapperCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("discountMapperCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md  mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            cardShow={true}
            pageName={t("discountMapperCreation.list.tableName")}
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(discountMappingList)}
          />
        </div>
      </div>
    </>
  );
};

export default DiscountMapperCreationPage;
