"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import {
  useInvoiceSequenceQuery,
  useInvoiceTypeQuery,
  useInvoiceFormatQuery,
} from "@/features/api/invoiceApi";

import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getInvoiceSequenceTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const InvoiceSequenceCreationPage = () => {
  const t = useT("invoicing");
  const router = useRouter();
  const columns = useMemo(() => getInvoiceSequenceTable(router, t), [router, t]);

  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data: invoiceSequence, isLoading: invoiceSequenceLoading } =
    useInvoiceSequenceQuery(searchPagination, {
      refetchOnMountOrArgChange: true,
    });

  const { data: invoiceType } = useInvoiceTypeQuery();
  const { data: invoiceFormat } = useInvoiceFormatQuery();
  const invoiceTypeMap = React.useMemo(() => {
    const map = {};
    invoiceType?.data?.forEach((it) => {
      map[it.id] = it.invoiceTypeName;
    });
    return map;
  }, [invoiceType]);
  const invoiceFormatMap = React.useMemo(() => {
    const map = {};
    invoiceFormat?.data?.forEach((f) => {
      map[f.id] = f.invoiceFormatName;
    });
    return map;
  }, [invoiceFormat]);

  const tableData = useMemo(
    () =>
      invoiceSequence?.data?.map((item) => ({
        id: item.id,
        invoiceSeqNo: item.invoiceSeqNo,
        invoiceNo: item.invoiceNo,
        prefix: item.prefix,
        sufix: item.sufix,
        isActive: item.isActive,
        createdOn: item.createdOn,
        invoiceTypeName: invoiceTypeMap[item.invoiceTypeId] || "-",
        invoiceFormatName: invoiceFormatMap[item.invoiceFormatId] || "-",
      })) ?? [],
    [invoiceSequence, invoiceTypeMap, invoiceFormatMap]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)]  min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">
            {t("invoiceSequenceCreation.list.title")}
          </h1>
          <div className="flex gap-2">
            <Button
              variant="danger"
              onClick={() =>
                router.push(`/dashboard/invoiceSequenceCreation/create`)
              }
            >
              <FiPlus className="w-5 h-5" /> {t("invoiceSequenceCreation.list.add")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("invoiceSequenceCreation.list.exit")}
            </Button>
          </div>
        </div>
        <div className="bg-white border border-gray-200 rounded-md p-4 mt-6 grid grid-cols-1">
          {invoiceSequenceLoading ? (
            <TableSkeleton rowsPerPage={10} />
          ) : (
            <DataTable
              columns={columns}
              data={tableData}
              cardShow={true}
              pageName={t("invoiceSequenceCreation.list.tableName")}
              onSearchChange={handleSearchChange}
              pagination={getPaginationProps(invoiceSequence)}
            />
          )}
        </div>
      </div>
    </>
  );
};

export default InvoiceSequenceCreationPage;
