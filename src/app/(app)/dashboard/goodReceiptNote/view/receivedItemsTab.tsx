"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";

export default function ReceivedItemsTab({ thBase }) {
  const t = useT("stock");
  const vendorRows = [
    {
      id: 1,
      vendorCode: "Paracetamol 500mg ...",
      vendorName: "PCM2604A",
      email: "2026-01-10",
      phone: "2028-03-31",
      gst: "500",
      drugLicense: "2",
      rfqStatus: "Received",
      remarks: "12 bottles leakage — ...",
      bin: "A-12-03",
    },
    {
      id: 2,
      vendorCode: "Insulin Glargine 100IU",
      vendorName: "INS-GL-118",
      email: "2026-02-04",
      phone: "2027-08-30",
      gst: "60",
      drugLicense: "200",
      mapping: "Primary",
      rfqStatus: "Negotiating",
      remarks: "20 vials short — back...",
      bin: "A-12-01",
    },
    {
      id: 3,
      vendorCode: "Normal Saline 500ml",
      vendorName: "NS-2606",
      email: "2026-03-02",
      phone: "2027-01-31",
      gst: "90",
      drugLicense: "300",
      mapping: "Primary",
      rfqStatus: "Received",
      remarks: "5 strips crushed in transit",
      bin: "A-12-09",
    },
  ];

  const vendorColumns = [
    {
      header: t("goodReceiptNote.itemColumns.itemName"),
      accessor: "vendorCode",
      headerClassName: thBase,
      render: (row) => (
        <span className="font-medium text-slate-900"><bdi>{row.vendorCode}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.batchSerial"),
      accessor: "vendorName",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-900"><bdi>{row.vendorName}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.itemColumns.mfg"),
      accessor: "email",
      headerClassName: thBase,
      render: (row) => (
        <a
          href={`mailto:${row.email}`}
          className="text-blue-600 hover:underline"
        >
          <bdi>{row.email}</bdi>
        </a>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.expiry"),
      accessor: "phone",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.phone}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.itemColumns.ordered"),
      accessor: "gst",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.gst}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.itemColumns.received"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.accepted"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-[#4fbc41]-700"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.rejected"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-[#4fbc41]"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.damaged"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-[#ed1b24]"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.bin"),
      accessor: "bin",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.bin}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.itemColumns.rate"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.value"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.remarks"),
      accessor: "remarks",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700">{row.remarks}</span>,
    },
  ];

  return (
    <div>
      <DataTable
        columns={vendorColumns}
        data={vendorRows}
        pageName={t("goodReceiptNote.vendorDetails")}
        showSearchAndFilter={false}
        showGlobalSearch={false}
      />
    </div>
  );
}
