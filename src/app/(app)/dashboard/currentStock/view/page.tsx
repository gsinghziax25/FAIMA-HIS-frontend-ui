"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LogOut,
  Printer,
  ClipboardList,
  Building2,
  CheckSquare,
  Clock,
} from "lucide-react";
import StoreWiseStockTab from "./storeWiseStockTab";
import AuditHistory from "./auditHistory";
import StockMovement from "./stockMovement";
import BatchDetailsTab from "./batchDetailsTab";
import OverviewTab from "./overviewTab";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";

const thBase = "text-white text-xs font-semibold uppercase tracking-wide";

const triggerClass =
  "flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none";

export default function ViewCurrentStock() {
  const t: any = useT("stock");
  const { direction } = useDirection();

  const tabs = [
    {
      value: "overview",
      label: t("currentStock.view.tabs.overview"),
      icon: ClipboardList,
      content: <OverviewTab />,
      flush: true,
    },
    {
      value: "batch-details",
      label: t("currentStock.view.tabs.batchDetails"),
      icon: Building2,
      content: <BatchDetailsTab thBase={thBase} />,
    },
    {
      value: "stock-movement",
      label: t("currentStock.view.tabs.stockMovement"),
      icon: CheckSquare,
      content: <StockMovement />,
    },
    {
      value: "store-wise-stock",
      label: t("currentStock.view.tabs.storeWiseStock"),
      icon: Clock,
      content: <StoreWiseStockTab thBase={thBase} />,
    },
    {
      value: "audit-history",
      label: t("currentStock.view.tabs.auditHistory"),
      icon: Clock,
      content: <AuditHistory />,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 lg:px-12">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mt-20">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Paracetamol 500 mg Tablet
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <bdi>MED-0421</bdi>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm">
            <Link href="/dashboard/indents" className="flex items-center gap-2">
              <LogOut className="h-4 w-4" />
              {t("currentStock.view.exit")}
            </Link>
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
          >
            <Printer className="h-4 w-4" />
            {t("common.print")}
          </Button>
        </div>
      </div>

      <Card className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-0">
          <Tabs defaultValue="overview" dir={direction} className="w-full">
            <TabsList className="flex h-auto w-full justify-start gap-6 rounded-none border-b border-slate-200 bg-white px-6 py-0">
              {tabs?.map(({ value, label, icon: Icon }) => (
                <TabsTrigger key={value} value={value} className={triggerClass}>
                  <Icon className="h-4 w-4" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabs.map(({ value, content, flush }) => (
              <TabsContent
                key={value}
                value={value}
                className={`rounded-b-2xl bg-white ${flush ? "p-0" : "p-6"}`}
              >
                {content}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
