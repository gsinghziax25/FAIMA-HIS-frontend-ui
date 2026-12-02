"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import {
  useInvoiceFormatQuery,
  useInvoiceTypeQuery,
} from "@/features/api/invoiceApi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getInvoiceFormatTable } from "./constants";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const InvoiceCreationPage = () => {
  const t = useT("invoicing");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const columns = useMemo(() => getInvoiceFormatTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: invoiceType } = useInvoiceTypeQuery(searchPagination, {
    refetchOnMountOrArgChange: true,
  });
  const invoiceTypeMap = React.useMemo(() => {
    const map = {};
    invoiceType?.data?.forEach((it) => {
      map[it.id] = it.invoiceTypeName;
    });
    return map;
  }, [invoiceType]);
  const { data: invoiceFormat, isLoading: invoiceFormatLoading } =
    useInvoiceFormatQuery();

  const tableData = useMemo(
    () =>
      invoiceFormat?.data?.map((invoiceFormat) => ({
        id: invoiceFormat.id,
        invoiceFormatName: invoiceFormat.invoiceFormatName,
        invoiceFormatDisplayName: invoiceFormat.invoiceFormatDisplayName,
        invoiceFormatDescription: invoiceFormat.invoiceFormatDescription,
        isActive: invoiceFormat.isActive,
        prefix: invoiceFormat.prefix,
        suffix: invoiceFormat.sufix,
        beginFrom: invoiceFormat.beginFrom,
        codeLength: invoiceFormat.codeLength,
        invoiceTypeName: invoiceTypeMap[invoiceFormat.invoiceTypeId] || "-",
        startDate: invoiceFormat.startDate
          ? new Date(invoiceFormat.startDate).toLocaleDateString(dateLocale(lang))
          : "-",
        endDate: invoiceFormat.endDate
          ? new Date(invoiceFormat.endDate).toLocaleDateString(dateLocale(lang))
          : "-",
      })) ?? [],
    [invoiceFormat, invoiceTypeMap, lang]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("invoiceformatCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/invoiceformatCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("invoiceformatCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("invoiceformatCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {invoiceFormatLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("invoiceformatCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(invoiceType)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InvoiceCreationPage;
