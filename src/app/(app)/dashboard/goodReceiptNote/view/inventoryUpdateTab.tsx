"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

export default function InventoryUpdateTab({ thBase }) {
  const t = useT("stock");
  const vendorRows = [
    {
      id: 1,
      txnNo: "TXN-2026-11204",
      type: "Approved",
      item: "Paracetamol 500mg Tablet",
      batch: "PCM-0521-A",
      qty: "500",
      bin: "B-12",
      store: "Central Pharmacy",
      postedAt: "2026-05-18 10:42 AM",
    },
    {
      id: 2,
      txnNo: "TXN-2026-11205",
      type: "Approved",
      item: "Amoxicillin 250mg Capsule",
      batch: "AMX-0522-B",
      qty: "300",
      bin: "B-07",
      store: "Central Pharmacy",
      postedAt: "2026-05-18 10:45 AM",
    },
    {
      id: 3,
      txnNo: "TXN-2026-11206",
      type: "Approved",
      item: "Cetirizine 10mg Tablet",
      batch: "CTZ-0519-C",
      qty: "223",
      bin: "B-15",
      store: "Central Pharmacy",
      postedAt: "2026-05-18 10:47 AM",
    },
    {
      id: 4,
      txnNo: "TXN-2026-11207",
      type: "Rejected",
      item: "Insulin Glargine Injection",
      batch: "INS-0510-D",
      qty: "17",
      bin: "QC-HOLD",
      store: "Main Warehouse",
      postedAt: "2026-05-18 11:02 AM",
    },
  ];

  const vendorColumns = [
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.txnNo"),
      accessor: "txnNo",
      headerClassName: thBase,
      render: (row) => (
        <span className="font-medium text-slate-900"><bdi>{row.txnNo}</bdi></span>
      ),
    },
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.type"),
      accessor: "type",
      headerClassName: thBase,
      render: (row) => (
        <span
          className={`rounded px-1.5 py-0.5 text-xs font-medium ${
            row.type === "Rejected"
              ? "border border-red-200 bg-red-50 text-red-700"
              : "border border-green-200 bg-green-50 text-green-700"
          }`}
        >
          {t(`goodReceiptNote.status.${keySlug(row.type)}`, {
            defaultValue: row.type,
          })}
        </span>
      ),
    },
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.item"),
      accessor: "item",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-900"><bdi>{row.item}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.batch"),
      accessor: "batch",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.batch}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.qty"),
      accessor: "qty",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.qty}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.bin"),
      accessor: "bin",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.bin}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.store"),
      accessor: "store",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.store}</bdi></span>,
    },
    {
      header: t("goodReceiptNote.inventoryUpdate.columns.postedAt"),
      accessor: "postedAt",
      headerClassName: thBase,
      render: (row) => <span className="text-slate-700"><bdi>{row.postedAt}</bdi></span>,
    },
  ];

  return (
    <div>
      <DataTable
        columns={vendorColumns}
        data={vendorRows}
        pageName={t("goodReceiptNote.view.tabs.inventoryUpdate")}
        showSearchAndFilter={false}
        showGlobalSearch={false}
      />
    </div>
  );
}
