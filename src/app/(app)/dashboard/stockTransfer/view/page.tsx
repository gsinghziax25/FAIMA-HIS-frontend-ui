"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  FiClock,
  FiFileText,
  FiLogOut,
  FiPaperclip,
  FiPrinter,
} from "react-icons/fi";
import { IoArrowBack } from "react-icons/io5";
import { ArrowRight } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import ApproveTransferModal from "./approveTransferModal";
import RejectTransferModal from "./rejectTransferModal";

const transferredItems = [
  {
    itemCode: "MED-0142",
    item: "Paracetamol 500mg",
    batch: "PCM2604A",
    expiry: "2028-03-31",
    quantity: 100,
    unit: "Strip",
  },
  {
    itemCode: "MED-0188",
    item: "Amoxicillin 250mg",
    batch: "AMX-3311",
    expiry: "2027-11-30",
    quantity: 50,
    unit: "Box",
  },
  {
    itemCode: "SUR-0034",
    item: "Surgical Gloves",
    batch: "SG-2604",
    expiry: "2029-06-30",
    quantity: 100,
    unit: "Pair",
  },
];

// `t` = useT("stock")
const getColumns = (t: any) => [
  {
    header: t("stockTransfer.view.columns.itemCode"),
    accessor: "itemCode",
    render: (row: any) => <bdi>{row.itemCode}</bdi>,
  },
  { header: t("stockTransfer.view.columns.item"), accessor: "item" },
  {
    header: t("stockTransfer.view.columns.batch"),
    accessor: "batch",
    render: (row: any) => <bdi>{row.batch}</bdi>,
  },
  {
    header: t("stockTransfer.view.columns.expiry"),
    accessor: "expiry",
    render: (row: any) => <bdi>{row.expiry}</bdi>,
  },
  {
    header: t("stockTransfer.view.columns.qty"),
    accessor: "quantity",
    render: (row: any) => <bdi>{row.quantity}</bdi>,
  },
  { header: t("stockTransfer.view.columns.unit"), accessor: "unit" },
];

// title = dictionary key under stockTransfer.view.timeline
const timeline = [
  {
    title: "created",
    meta: "2026-06-22 · 09:12 · V. Rao",
    complete: true,
  },
  {
    title: "submitted",
    meta: "2026-06-22 · 10:04 · V. Rao",
    complete: true,
  },
  { title: "approved", meta: "2026-06-22 · 11:36 · —", complete: true },
  {
    title: "deducted",
    meta: "2026-06-22 · 14:18 · System",
    complete: true,
  },
  {
    title: "received",
    meta: "2026-06-22 · 15:22 · V. Rao",
    complete: true,
  },
];

export default function ViewStockTransfer() {
  const t: any = useT("stock");
  const columns = getColumns(t);
  const router = useRouter();
  const [showModal, setShowModal] = useState({
    isRejectModal: false,
    isApproveModal: false,
  });
  const [transferStatus, setTransferStatus] = useState("Pending");

  const closeModals = () => setShowModal({ isRejectModal: false, isApproveModal: false });

  return (
    <main className="mt-18 min-h-[calc(100vh-72px)] bg-[#f7f8fa] p-4 text-[#344054] md:p-6">
      <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <button
            type="button"
            onClick={() => router.back()}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors cursor-pointer"
          >
            <IoArrowBack size={16} className="rtl:rotate-180" />
            {t("common.back")}
          </button>
          <h1 className="text-2xl font-bold text-[#162f45] md:text-3xl">
            {t("stockTransfer.view.title")} <bdi>TRF-2026-0003</bdi>
          </h1>
          <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
            <span>Pharmacy Store</span>
            <ArrowRight className="h-3 w-3 rtl:rotate-180" />
            <span>Surgical Store</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="h-10 border-gray-200 text-gray-500"
            icon={<FiLogOut />}
            onClick={() => router.push("/dashboard/stockTransfer")}
          >
            {t("stockTransfer.view.exit")}
          </Button>
          <Button
            variant="outline"
            className="h-10 border-gray-200 text-gray-500"
            icon={<FiPrinter />}
            onClick={() => window.print()}
          >
            {t("common.print")}
          </Button>
          <Button
            variant="danger"
            className="h-10"
            onClick={() =>
              setShowModal((prev) => ({
                ...prev,
                isRejectModal: true,
              }))
            }
          >
            {t("stockTransfer.actions.reject")}
          </Button>
          <button
            type="button"
            onClick={() =>
              setShowModal((prev) => ({
                ...prev,
                isApproveModal: true,
              }))
            }
            className="h-10 rounded-md bg-green-600 px-4 text-sm font-medium text-white transition hover:bg-green-700 hover:shadow-lg"
          >
            {t("stockTransfer.actions.approve")}
          </button>
        </div>
      </header>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-md">
        <div className="grid grid-cols-2 gap-x-8 gap-y-6 p-5 md:grid-cols-4 md:p-7">
          <Detail
            label={t("stockTransfer.view.transferNumber")}
            value={<bdi>TRF-2026-0003</bdi>}
          />
          <Detail
            label={t("stockTransfer.view.date")}
            value={<bdi>2026-06-20</bdi>}
          />
          <Detail label={t("stockTransfer.view.fromStore")} value="Pharmacy Store" />
          <Detail label={t("stockTransfer.view.toStore")} value="Surgical Store" />
          <Detail label={t("stockTransfer.view.requestedBy")} value="V. Rao" />
          <Detail label={t("stockTransfer.view.approvedBy")} value="-" />
          <Detail
            label={t("stockTransfer.view.priority")}
            value={t(`stockTransfer.priority.${keySlug("Normal")}`, {
              defaultValue: "Normal",
            })}
          />
          <Detail
            label={t("stockTransfer.view.status")}
            value={
              <span className={`inline-flex rounded border px-1.5 py-0.5 text-xs ${transferStatus === "Approved" ? "border-green-200 bg-green-50 text-green-600" : transferStatus === "Rejected" ? "border-red-200 bg-red-50 text-red-500" : "border-amber-200 bg-amber-50 text-amber-500"}`}>
                {t(`stockTransfer.status.${keySlug(transferStatus)}`, {
                  defaultValue: transferStatus,
                })}
              </span>
            }
          />
        </div>

        <div className="border-t border-gray-200 p-5 md:p-7">
          <h2 className="mb-4 text-xs font-semibold uppercase text-gray-800">
            {t("stockTransfer.view.transferredItems")}
          </h2>
          <div className="overflow-hidden rounded-lg border border-gray-200 [&_th]:!px-6 [&_th]:!py-4 [&_th]:!text-[11px] [&_td]:!px-6 [&_td]:!py-4 [&_td]:!text-xs [&>div]:!shadow-none">
            <DataTable
              columns={columns}
              data={transferredItems}
              showGlobalSearch={false}
              showSearchAndFilter={false}
            />
          </div>
        </div>

        <div className="border-t border-gray-200 p-5 md:p-7">
          <h2 className="mb-7 flex items-center gap-2 text-xs font-semibold uppercase text-gray-800">
            <FiClock className="h-4 w-4" /> {t("stockTransfer.view.activityTimeline")}
          </h2>
          <div className="relative grid grid-cols-1 gap-6 md:grid-cols-5 md:gap-3">
            <div className="absolute start-[10%] end-[2%] top-3 hidden border-t-2 border-dotted border-gray-500 md:block" />
            {timeline.map((event, index) => (
              <div
                key={event.title}
                className="relative flex gap-4 md:block md:text-center"
              >
                <div className="relative z-1 mx-auto hidden h-6 w-6 items-center justify-center rounded-full bg-blue-50 ring-4 ring-white md:flex">
                  <span className="h-3 w-3 rounded-full bg-[#446986]" />
                </div>
                <div className="relative z-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-50 md:hidden">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#446986]" />
                </div>
                <div className="md:mt-4">
                  <p className="text-xs font-medium text-gray-900">
                    {t(`stockTransfer.view.timeline.${event.title}`)}
                  </p>
                  <p className="mt-2 text-[9px] text-gray-400">
                    <bdi>{event.meta}</bdi>
                  </p>
                </div>
                {index === timeline.length - 1 && (
                  <span className="absolute -end-1 top-1 hidden border-y-[7px] border-s-[10px] border-y-transparent border-s-gray-500 md:block" />
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-gray-200 p-5 md:p-7">
          <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase text-gray-800">
            <FiPaperclip className="h-4 w-4" /> {t("stockTransfer.view.attachments")}
          </h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Attachment name="challan.pdf" />
            <Attachment name="acknowledgement.pdf" />
          </div>
        </div>
      </section>

      {showModal.isApproveModal && (
        <ApproveTransferModal
          onClose={closeModals}
          onConfirm={() => { setTransferStatus("Approved"); closeModals(); }}
        />
      )}
      {showModal.isRejectModal && (
        <RejectTransferModal
          onClose={closeModals}
          onConfirm={() => { setTransferStatus("Rejected"); closeModals(); }}
        />
      )}
    </main>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="mb-2 text-xs text-gray-500">{label}</p>
      <div className="text-sm font-medium text-gray-900">{value}</div>
    </div>
  );
}

function Attachment({ name }: { name: string }) {
  const t: any = useT("stock");
  return (
    <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2.5">
      <span className="flex min-w-0 items-center gap-2 text-sm text-gray-500">
        <FiFileText className="shrink-0 text-[#446986]" />
        <span className="truncate"><bdi>{name}</bdi></span>
      </span>
      <button type="button" className="text-xs text-[#446986] hover:underline">
        {t("common.view")}
      </button>
    </div>
  );
}
