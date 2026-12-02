"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import {
  FiCheckCircle,
  FiDownload,
  FiFileText,
  FiLogOut,
  FiMail,
  FiPrinter,
  FiXCircle,
} from "react-icons/fi";
import { GoArrowLeft } from "react-icons/go";
import GoodReceiptModal from "./goodReceiptModal";
import { useT } from "@/lib/i18n/useT";

const orderItems = [
  {
    id: 1,
    item: "Paracetamol 500mg Tablet",
    batch: "PCM2604A",
    expiry: "2028-03-31",
    quantity: 300,
    unit: "Strip",
    rate: "11.20",
    gst: 12,
    total: "3,525",
    received: "200 / 300",
  },
  {
    id: 2,
    item: "Insulin Glargine 100IU",
    batch: "INS-GL-118",
    expiry: "2027-08-30",
    quantity: 80,
    unit: "Vial",
    rate: "482.00",
    gst: 5,
    total: "39,822",
    received: "0 / 80",
  },
  {
    id: 3,
    item: "Ondansetron 4mg Injection",
    batch: "ON-2104",
    expiry: "2027-06-30",
    quantity: 90,
    unit: "Ampoule",
    rate: "18.50",
    gst: 12,
    total: "1,866",
    received: "20 / 90",
  },
];

const getItemColumns = (t: any) => [
  { header: "#", accessor: "id" },
  { header: t("purchaseOrder.view.items.columns.item"), accessor: "item" },
  {
    header: t("purchaseOrder.view.items.columns.batch"),
    accessor: "batch",
    render: (row: (typeof orderItems)[number]) => <bdi>{row.batch}</bdi>,
  },
  {
    header: t("purchaseOrder.view.items.columns.expiry"),
    accessor: "expiry",
    render: (row: (typeof orderItems)[number]) => <bdi>{row.expiry}</bdi>,
  },
  {
    header: t("purchaseOrder.view.items.columns.qty"),
    accessor: "quantity",
    render: (row: (typeof orderItems)[number]) => <bdi>{row.quantity}</bdi>,
  },
  { header: t("purchaseOrder.view.items.columns.unit"), accessor: "unit" },
  {
    header: t("purchaseOrder.view.items.columns.rate"),
    accessor: "rate",
    render: (row: (typeof orderItems)[number]) => <bdi>{row.rate}</bdi>,
  },
  {
    header: t("purchaseOrder.view.items.columns.gst"),
    accessor: "gst",
    render: (row: (typeof orderItems)[number]) => <bdi>{row.gst}</bdi>,
  },
  {
    header: t("purchaseOrder.view.items.columns.total"),
    accessor: "total",
    render: (row: (typeof orderItems)[number]) => (
      <bdi className="font-semibold text-gray-800">{row.total}</bdi>
    ),
  },
  {
    header: t("purchaseOrder.view.items.columns.received"),
    accessor: "received",
    render: (row: (typeof orderItems)[number]) => <bdi>{row.received}</bdi>,
  },
];

const auditEntries = [
  {
    titleKey: "approvedByFinance",
    by: "S. Mehta - Finance Head",
    date: "2026-05-16 - 15:22",
  },
  {
    titleKey: "sentToVendor",
    by: "System",
    date: "2026-05-16 - 15:25",
  },
  {
    titleKey: "generatedFromComparison",
    by: "Priya Anand - Purchase Manager",
    date: "2026-05-16 - 14:48",
  },
  {
    titleKey: "vendorSelected",
    by: "Priya Anand",
    date: "2026-05-16 - 14:40",
  },
];

export default function ViewPurchaseOrder() {
  const t: any = useT("stock");
  const router = useRouter();
  const itemColumns = useMemo(() => getItemColumns(t), [t]);
  const [isShowGoodReceipt, setShowGoodReceipt] = useState(false);

  return (
    <main className="mt-18 min-h-[calc(100vh-72px)] bg-[#f7f8fa] p-4 text-[#344054] md:p-6">
      <header className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div>
          <div className="flex gap-3 justify-between items-center">
            <p
              onClick={() => router.back()}
              className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
            >
              <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
              {t("common.back")}
            </p>
          </div>
          <h1 className="text-2xl font-bold text-[#162f45] md:text-3xl">
            {t("purchaseOrder.view.title")} <bdi>PO-26-1192</bdi>
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            MediCore Pharmaceuticals · {t("purchaseOrder.type.emergency")}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <ActionButton
            icon={<FiLogOut className="rtl:-scale-x-100" />}
            onClick={() => router.push("/dashboard/purchaseOrder")}
          >
            {t("purchaseOrder.view.actions.exit")}
          </ActionButton>
          <ActionButton icon={<FiDownload />}>
            {t("purchaseOrder.view.actions.export")}
          </ActionButton>
          <ActionButton icon={<FiPrinter />} onClick={() => window.print()}>
            {t("common.print")}
          </ActionButton>
          <ActionButton icon={<FiMail />}>
            {t("purchaseOrder.view.actions.emailVendor")}
          </ActionButton>
          <ActionButton icon={<FiXCircle />}>
            {t("purchaseOrder.view.actions.cancelPo")}
          </ActionButton>
          <Button variant="danger" className="h-10" icon={<FiCheckCircle />} onClick={() => setShowGoodReceipt(true)}>
            {t("purchaseOrder.view.actions.receiveItems")}
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,2.3fr)_minmax(280px,1fr)]">
        <div className="space-y-5">
          <Card className="p-5">
            <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
              <Detail
                label={t("purchaseOrder.view.details.poNumber")}
                value={<bdi>PO-2026-1192</bdi>}
              />
              <Detail
                label={t("purchaseOrder.view.details.poDate")}
                value={<bdi>2026-05-16</bdi>}
              />
              <Detail
                label={t("purchaseOrder.view.details.type")}
                value={t("purchaseOrder.type.emergency")}
              />
              <Detail
                label={t("purchaseOrder.view.details.vendor")}
                value="MediCore Pharmaceuticals"
              />
              <Detail
                label={t("purchaseOrder.view.details.vendorCode")}
                value={<bdi>VEN-001</bdi>}
              />
              <Detail
                label={t("purchaseOrder.view.details.indentRef")}
                value={<bdi>IND-2026-0045</bdi>}
              />
              <Detail
                label={t("purchaseOrder.view.details.department")}
                value="Emergency"
              />
              <Detail
                label={t("purchaseOrder.view.details.expectedDelivery")}
                value={<bdi>2026-05-18</bdi>}
              />
              <Detail
                label={t("purchaseOrder.view.details.priority")}
                value={
                  <Badge tone="red">{t("purchaseOrder.priority.emergency")}</Badge>
                }
              />
              <Detail
                label={t("purchaseOrder.view.details.status")}
                value={
                  <Badge tone="blue">{t("purchaseOrder.status.sent")}</Badge>
                }
              />
              <Detail
                label={t("purchaseOrder.view.details.paymentTerms")}
                value="Net 45"
              />
              <Detail
                label={t("purchaseOrder.view.details.deliveryAddress")}
                value="Central Pharmacy, Faima Hospital"
              />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <h2 className="px-5 py-4 text-xl font-semibold text-[#162f45]">
              {t("purchaseOrder.view.items.title")}
            </h2>
            <div className="[&_th]:!px-4 [&_th]:!py-3 [&_th]:!text-[11px] [&_td]:!px-4 [&_td]:!py-3 [&_td]:!text-xs [&>div]:!shadow-none">
              <DataTable
                columns={itemColumns}
                data={orderItems}
                showGlobalSearch={false}
                showSearchAndFilter={false}
              />
            </div>
          </Card>

          <Card className="overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4">
              <h2 className="text-xl font-semibold text-[#162f45]">
                {t("purchaseOrder.view.audit.title")}
              </h2>
              <Button variant="danger" size="sm">
                {t("purchaseOrder.view.audit.viewFullLog")}
              </Button>
            </div>
            <div className="divide-y divide-gray-200 border-t border-gray-200">
              {auditEntries.map((entry) => (
                <div
                  key={entry.titleKey}
                  className="flex items-center justify-between gap-4 px-5 py-2.5"
                >
                  <div>
                    <p className="text-sm text-gray-700">{t(`purchaseOrder.view.audit.entries.${entry.titleKey}`)}</p>
                    <p className="mt-1 text-[10px] text-gray-400">{entry.by}</p>
                  </div>
                  <time className="shrink-0 text-[10px] text-gray-500">
                    <bdi>{entry.date}</bdi>
                  </time>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card>
            <SectionTitle>{t("purchaseOrder.view.summary.title")}</SectionTitle>
            <div className="space-y-4 px-5 pb-5 text-sm">
              <SummaryRow
                label={t("purchaseOrder.view.details.poNumber")}
                value={<bdi dir="ltr">SAR 42,950</bdi>}
              />
              <SummaryRow
                label={t("purchaseOrder.view.summary.discount")}
                value={<bdi dir="ltr">-SAR 1,250</bdi>}
                valueClass="text-green-600"
              />
              <SummaryRow
                label={t("purchaseOrder.view.summary.gst")}
                value={<bdi dir="ltr">SAR 2,463</bdi>}
              />
              <SummaryRow
                label={t("purchaseOrder.view.summary.freight")}
                value={<bdi dir="ltr">SAR 250</bdi>}
              />
            </div>
            <div className="flex justify-between border-t border-gray-200 px-5 py-4 text-sm font-bold text-gray-900">
              <span>{t("purchaseOrder.view.summary.grandTotal")}</span>
              <bdi dir="ltr">SAR 58,420</bdi>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-5 text-xs font-semibold uppercase text-gray-800">
              {t("purchaseOrder.view.receipt.title")}
            </h3>
            <div className="space-y-4 text-sm">
              <SummaryRow
                label={t("purchaseOrder.view.receipt.ordered")}
                value={t("purchaseOrder.view.receipt.units", { count: 470 })}
              />
              <SummaryRow
                label={t("purchaseOrder.view.receipt.received")}
                value={t("purchaseOrder.view.receipt.units", { count: 220 })}
                valueClass="text-green-600"
              />
              <SummaryRow
                label={t("purchaseOrder.view.receipt.pending")}
                value={t("purchaseOrder.view.receipt.units", { count: 250 })}
              />
              <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                <div className="h-full w-1/2 rounded-full bg-green-500" />
              </div>
              <Button
                variant="danger"
                fullWidth
                icon={<FiCheckCircle />}
                onClick={() => setShowGoodReceipt(true)}
              >
                {t("purchaseOrder.view.receipt.postGrn")}
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="mb-5 text-xs font-semibold uppercase text-gray-800">
              {t("purchaseOrder.view.linked.title")}
            </h3>
            <nav className="space-y-4">
              {[
                { key: "indent", number: "IND-2026-0045" },
                { key: "quotation", number: "QTN-2026-0181" },
                { key: "rateComparison", number: "" },
                { key: "vendorProfile", number: "" },
              ].map((document) => (
                <button
                  key={document.key}
                  type="button"
                  className="flex items-center gap-2 text-start text-sm text-[#446986] hover:underline"
                >
                  <FiFileText className="shrink-0" />{" "}
                  <span>
                    {t(`purchaseOrder.view.linked.${document.key}`)}
                    {document.number ? (
                      <>
                        {" "}
                        <bdi>{document.number}</bdi>
                      </>
                    ) : null}
                  </span>
                </button>
              ))}
            </nav>
          </Card>
        </aside>
      </div>

      {isShowGoodReceipt && (
        <>
          <GoodReceiptModal onClose={() => setShowGoodReceipt(false)} />
        </>
      )}
    </main>
  );
}

function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-xl border border-gray-200 bg-white shadow-md ${className}`}
    >
      {children}
    </section>
  );
}

function Detail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="mb-1 text-xs text-gray-500">{label}</p>
      <div className="text-sm font-medium text-gray-900">{value}</div>
    </div>
  );
}

function Badge({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "red" | "blue";
}) {
  return (
    <span
      className={`inline-flex rounded border px-1.5 py-0.5 text-xs ${tone === "red" ? "border-red-200 bg-red-50 text-red-500" : "border-blue-200 bg-blue-50 text-blue-500"}`}
    >
      {children}
    </span>
  );
}

function ActionButton({
  children,
  icon,
  onClick,
}: {
  children: ReactNode;
  icon: ReactNode;
  onClick?: () => void;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-10 border-gray-200 px-3 text-gray-500 hover:border-[#446986]"
      icon={icon}
      onClick={onClick}
    >
      {children}
    </Button>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="px-5 py-5 text-xs font-semibold uppercase text-gray-800">
      {children}
    </h3>
  );
}

function SummaryRow({
  label,
  value,
  valueClass = "",
}: {
  label: string;
  value: ReactNode;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-gray-500">{label}</span>
      <span className={`text-end text-gray-900 ${valueClass}`}>{value}</span>
    </div>
  );
}
