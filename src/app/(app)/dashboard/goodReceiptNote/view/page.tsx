"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Archive,
  Building2,
  CheckSquare,
  CircleDollarSign,
  ClipboardList,
  Clock,
  DollarSign,
  Download,
  FileText,
  Package,
  PackageCheck,
  PackageX,
  Printer,
  ShoppingCart,
  Undo2,
} from "lucide-react";
import ReceivedItemsTab from "./receivedItemsTab";
import QcReportTab from "./qcReportTab";
import InventoryUpdateTab from "./inventoryUpdateTab";
import AttachmentTab from "./attachmentTab";
import ActivityTab from "./activityTab";
import { IoArrowBack } from "react-icons/io5";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useDirection } from "@/context/DirectionContext";

const thBase = "text-white text-xs font-semibold uppercase tracking-wide";
const tabs = [
  {
    value: "received-items",
    labelKey: "goodReceiptNote.view.tabs.receivedItems",
    icon: ClipboardList,
    content: <ReceivedItemsTab thBase={thBase} />,
  },
  {
    value: "qc-report",
    labelKey: "goodReceiptNote.view.tabs.qcReport",
    icon: Building2,
    content: <QcReportTab thBase={thBase} />,
  },
  {
    value: "inventory-update",
    labelKey: "goodReceiptNote.view.tabs.inventoryUpdate",
    icon: CheckSquare,
    content: <InventoryUpdateTab thBase={thBase} />,
  },
  {
    value: "attachments",
    labelKey: "goodReceiptNote.view.tabs.attachments",
    icon: Clock,
    content: <AttachmentTab thBase={thBase} />,
  },
  {
    value: "activity-timeline",
    labelKey: "goodReceiptNote.view.tabs.activityTimeline",
    icon: Clock,
    content: <ActivityTab />,
  },
];

const triggerClass =
  "flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none";

const grnDetails = [
  ["grnNo", "GRN-2026-0421"],
  ["poReference", "PO-2026-1191"],
  ["vendor", "MediCore Pharmaceuticals"],
  ["invoiceNoDate", "MC/26-27/1184 · 2026-05-17"],
  ["challanNo", "DC-88210"],
  ["warehouseStore", "Main Warehouse · Central Pharmacy"],
  ["transporter", "SafeMed Logistics"],
  ["vehicleDriver", "TN-09-AB-4412 · R. Murugan"],
  ["receivedBy", "Store Keeper — S. Kumar"],
  ["qcBy", "QC — Dr. N. Iyer"],
  ["receivedDate", "2026-05-18"],
  ["status", "Partially Received"],
];

const grnSummary = [
  {
    labelKey: "goodReceiptNote.view.summary.totalOrdered",
    value: "1060",
    icon: Package,
    bg: "bg-blue-500",
    border: "border-e-blue-500",
  },
  {
    labelKey: "goodReceiptNote.view.summary.totalReceived",
    value: "1040",
    icon: ShoppingCart,
    bg: "bg-teal-500",
    border: "border-e-teal-500",
  },
  {
    labelKey: "goodReceiptNote.view.summary.accepted",
    value: "1023",
    icon: PackageCheck,
    bg: "bg-green-600",
    border: "border-e-green-600",
  },
  {
    labelKey: "goodReceiptNote.view.summary.rejectedDamaged",
    value: "17",
    icon: PackageX,
    bg: "bg-red-500",
    border: "border-e-red-500",
  },
  {
    labelKey: "goodReceiptNote.view.summary.shortQty",
    value: "20",
    icon: Archive,
    bg: "bg-amber-500",
    border: "border-e-amber-500",
  },
  {
    labelKey: "goodReceiptNote.view.summary.acceptedValue",
    value: "42,604",
    icon: CircleDollarSign,
    bg: "bg-sky-600",
    border: "border-e-sky-600",
  },
];

export default function ViewGRN() {
  const secondaryActions = [
    { labelKey: "goodReceiptNote.view.actions.purchaseShort", icon: Archive },
    { labelKey: "goodReceiptNote.view.actions.purchaseReturn", icon: Undo2 },
    { labelKey: "goodReceiptNote.view.actions.invoiceVerification", icon: FileText },
  ];
  const router = useRouter();
  const t = useT("stock");
  const { direction } = useDirection();
  return (
    <div className="box-border min-h-screen w-full min-w-0 max-w-full overflow-x-hidden bg-slate-50 px-3 py-6 sm:px-4 md:px-6 lg:px-8">
      <div className="mb-6 mt-20 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-3 sm:gap-5">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label={t("common.back")}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors cursor-pointer"
          >
            <IoArrowBack size={16} className="rtl:rotate-180" />
          </button>
          <div className="min-w-0">
            <h1 className="text-2xl font-bold text-slate-800 sm:text-3xl">
              <bdi>GRN-2026-001</bdi>
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              <bdi>MediCore Pharmaceuticals</bdi> ·{" "}
              {t("goodReceiptNote.view.against")} <bdi>PO-2026-1191</bdi> ·{" "}
              {t("goodReceiptNote.view.received")} <bdi>2026-05-18</bdi>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" className="gap-2">
            <Printer className="h-4 w-4" />
            {t("common.print")}
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            {t("goodReceiptNote.view.export")}
          </Button>
          <Button variant="danger" className="gap-2">
            <Package className="h-4 w-4" />
            {t("goodReceiptNote.view.postToInventory")}
          </Button>
        </div>
      </div>

      <Card className="rounded-xl border-slate-200 shadow-none">
        <CardContent className="grid grid-cols-1 gap-x-8 gap-y-5 p-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {grnDetails.map(([key, value]) => (
            <div key={key}>
              <p className="mb-2 text-xs font-normal text-slate-500">
                {t(`goodReceiptNote.view.details.${key}`)}
              </p>
              {key === "status" ? (
                <span className="inline-flex rounded-sm border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-xs text-blue-700">
                  {t(`goodReceiptNote.status.${keySlug(value)}`, {
                    defaultValue: value,
                  })}
                </span>
              ) : (
                <p
                  className="truncate text-xs font-semibold text-slate-900"
                  title={value}
                >
                  <bdi>{value}</bdi>
                </p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="mt-6 grid grid-cols-[repeat(auto-fit,minmax(155px,1fr))] gap-3 lg:gap-4">
        {grnSummary.map(({ labelKey, value, icon: Icon, bg, border }) => {
          return (
            <Card
              key={labelKey}
              className={`overflow-hidden border-e-4 shadow-none ${border}`}
            >
              <CardContent className="flex items-center gap-3 p-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white ${bg}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs text-slate-500">{t(labelKey)}</p>
                  <p className="text-xl font-bold text-slate-800">
                    <bdi>{value}</bdi>
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className="mt-6 min-w-0 max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-0">
          <Tabs
            defaultValue="received-items"
            className="min-w-0 w-full"
            dir={direction}
          >
            <div className="max-w-full overflow-x-auto">
              <TabsList className="flex h-auto w-max min-w-full justify-start gap-3 rounded-none border-b border-slate-200 bg-white px-4 py-0 sm:gap-6 sm:px-6">
                {tabs.map(({ value, labelKey, icon: Icon }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className={triggerClass}
                  >
                    <Icon className="h-4 w-4" />
                    {t(labelKey)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {tabs.map(({ value, content }) => (
              <TabsContent
                key={value}
                value={value}
                className="min-w-0 max-w-full overflow-x-auto rounded-b-2xl bg-white p-3 sm:p-6"
              >
                {content}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        {secondaryActions.map(({ labelKey, icon: Icon }) => (
          <Button
            key={labelKey}
            variant="outline"
            className="gap-2 border-slate-300 text-slate-500"
          >
            <Icon className="h-4 w-4" />
            {t(labelKey)}
          </Button>
        ))}
        <Button variant="danger" className="gap-2 px-6">
          <DollarSign className="h-4 w-4" />
          {t("goodReceiptNote.view.paymentProcessing")}
        </Button>
      </div>
    </div>
  );
}
