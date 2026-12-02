"use client";

import React, { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import { FiEdit } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useDiscountQuery } from "@/features/api/discountApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

const DiscountCreationPage = () => {
  const t = useT("service");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const {
    data: discounts,
    isLoading: discountLoading,
    isError: discountIsError,
    error: discountError,
  } = useDiscountQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });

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

  const tableData = useMemo(
    () =>
      discounts?.data?.map((discount) => ({
        id: discount.id,
        discountName: discount.discountName,
        discountType: discount.discountType === 0 ? "Fixed" : "Percentage",
        discountRate: discount.discountRate,
        maxDiscountAmount: discount.maxDiscountAmount,
        isActive: discount.isActive,
        createdOn: formatDateTime(discount.createdOn),
      })) ?? [],
    [discounts]
  );

  const columns = [
    {
      header: t("discountCreation.columns.name"),
      accessor: "discountName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>{row.discountName}</p>
          </div>
        </div>
      ),
    },
    {
      header: t("discountCreation.columns.type"),
      accessor: "discountType",
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>
              {t(`discountCreation.type.${keySlug(row.discountType)}`, {
                defaultValue: row.discountType,
              })}
            </p>
          </div>
        </div>
      ),
    },
    {
      header: t("discountCreation.columns.rate"),
      accessor: "discountRate",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>
              <bdi>{row.discountRate}</bdi>
            </p>
          </div>
        </div>
      ),
    },
    {
      header: t("discountCreation.columns.maxAmount"),
      accessor: "maxDiscountAmount",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div>
            <p>
              <bdi>{row.maxDiscountAmount}</bdi>
            </p>
          </div>
        </div>
      ),
    },

    {
      header: t("discountCreation.columns.active"),
      accessor: "isActive",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <Button size="sm" variant={row.isActive ? "primary" : "dangerOutline"}>
          {row.isActive ? t("discountCreation.status.active") : t("discountCreation.status.inactive")}
        </Button>
      ),
    },

    {
      header: t("discountCreation.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2">
          <button
            onClick={() =>
              router.push(
                `/dashboard/discountCreation/create?discountId=${row.id}`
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
            {t("discountCreation.list.title")}
          </h1>
          <div className="flex items-center gap-2">
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/discountCreation/create`)}
            >
              <FiPlus className="w-5 h-5" /> {t("discountCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("discountCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
          {discountLoading ? (
            <div className="flex items-center justify-center">
              <TableSkeleton rows={5} columns={columns.length} />
            </div>
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("discountCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(discounts)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default DiscountCreationPage;
