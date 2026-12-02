"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";

export default function QcReportTab({ thBase }) {
  const t = useT("stock");
  const vendorRows = [
    {
      id: 1,
      vendorCode: "VEN-001",
      vendorName: "MediCore Pharmaceuticals Pvt Ltd",
      email: "sales@medicore.in",
      phone: "+966 12345 67890",
      gst: "27AABCM2341Z5",
      drugLicense: "MR-PH-2031",
      mapping: "Primary",
      rfqStatus: "Received",
    },
    {
      id: 2,
      vendorCode: "VEN-002",
      vendorName: "Sterling Surgical Supplies",
      email: "sales@medicore.in",
      phone: "+966 12345 67890",
      gst: "27AABCM2341Z5",
      drugLicense: "MR-PH-2031",
      mapping: "Primary",
      rfqStatus: "Negotiating",
    },
    {
      id: 3,
      vendorCode: "VEN-003",
      vendorName: "BioLab Diagnostics India",
      email: "sales@medicore.in",
      phone: "+966 12345 67890",
      gst: "27AABCM2341Z5",
      drugLicense: "MR-PH-2031",
      mapping: "Primary",
      rfqStatus: "Received",
    },
    {
      id: 4,
      vendorCode: "VEN-004",
      vendorName: "Apex Healthcare Equipment",
      email: "sales@medicore.in",
      phone: "+966 12345 67890",
      gst: "27AABCM2341Z5",
      drugLicense: "MR-PH-2031",
      mapping: "Primary",
      rfqStatus: "Pending",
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
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.rejected"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.damaged"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.itemColumns.bin"),
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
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
      accessor: "drugLicense",
      headerClassName: thBase,
      render: (row) => (
        <span className="text-slate-700"><bdi>{row.drugLicense}</bdi></span>
      ),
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
