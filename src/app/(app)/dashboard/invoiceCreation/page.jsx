"use client";

import React, { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useInvoiceQuery } from "@/features/api/invoiceApi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getInvoicetableColumns } from "./create/constants";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
// import QRCode from "react-qr-code";

const InvoiceCreationPage = () => {
  const router = useRouter();
  const t = useT("billing");
  // const qrDestination = "https://faima.ai/home/ai-dashboard-details.html";
  const columns = getInvoicetableColumns(router, t);
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();

  const { data: invoices, isLoading: invoicesLoading } = useInvoiceQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );

  const tableData = useMemo(
    () =>
      invoices?.data?.map((invoice, index) => ({
        srNo: index + 1,
        id: invoice.id,
        invoiceNo: invoice.invoiceNo,
        invoiceDate: invoice.invoiceDate,
        invoiceDateDisplay: UtcToLocal(invoice.invoiceDate),
        payerName: invoice.payerName,
        remarks: invoice.remarks,
        status: invoice.status,
        isActive: invoice.isActive,
        raw: invoice,
      })) || [],
    [invoices]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex gap-2 justify-between">
          <h1 className="text-3xl font-semibold text-[#1E3553] ">
            {t("invoiceCreation.list.title")}
          </h1>
          {/* <div className="rounded-lg bg-white p-3 shadow-sm">
            <QRCode
              value={qrDestination}
              size={180}
              title="Scan to view invoice details"
            />
            <p className="mt-2 text-center text-xs text-slate-600">
              Scan to view invoice
            </p>
          </div> */}
          <Button
            variant="danger"
            onClick={() => {
              sessionStorage.removeItem("isAppointmentBooked");
              sessionStorage.removeItem("appointmentResponse");
              router.push(`/dashboard/invoiceCreation/create`);
            }}
          >
            <FiPlus className="w-5 h-5" />{" "}
            {t("invoiceCreation.list.newInvoice")}
          </Button>
        </div>
        <div className="bg-white rounded-md mt-6 grid grid-cols-1">
          <DataTable
            columns={columns}
            data={tableData}
            height="auto"
            onSearchChange={handleSearchChange}
            pagination={getPaginationProps(invoices)}
            loading={invoicesLoading}
          />
        </div>
      </div>
    </>
  );
};

export default InvoiceCreationPage;
