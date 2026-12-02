"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LogOut,
  Printer,
  Send,
  ClipboardList,
  Building2,
  CheckSquare,
  Clock,
} from "lucide-react";
import VendorDetailTab from "./vendorDetailsTab";
import QuotationTab from "./quotationTab";
import TimelineTab from "./timelineTab";
import ItemsTab from "./itemsTab";
import { GoArrowLeft } from "react-icons/go";
import { useRouter, useSearchParams } from "next/navigation";
import { useGetIndentsViewDetailsQuery } from "@/features/api/inventoryTransactionsApi";
import { useMemo } from "react";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useDirection } from "@/context/DirectionContext";

const thBase =
  "text-white text-xs font-semibold uppercase tracking-wide rtl:tracking-normal";

export default function ViewIndents() {
  const t = useT("stock");
  const { direction } = useDirection();
  const searchParams = useSearchParams();
  const indentNumber = searchParams.get("indentNumber");

  const indentDetails = useGetIndentsViewDetailsQuery(indentNumber, {
    skip: !indentNumber,
    refetchOnMountOrArgChange: true,
  });

  const summaryCards = useMemo(
    () => [
      {
        label: t("indentsB.view.summary.status"),
        value: (() => {
          const status = indentDetails?.data?.status ?? "RFQ Sent";
          return t(`indentsB.status.${keySlug(status)}`, {
            defaultValue: status,
          });
        })(),
        type: "badge",
        borderColor: "border-s-blue-500",
        badgeColor: "bg-blue-50 text-blue-700 border border-blue-200",
      },
      {
        label: t("indentsB.view.summary.priority"),
        value: (() => {
          const priority = indentDetails?.data?.priority ?? "Routine";
          return t(`indentsB.priority.${keySlug(priority)}`, {
            defaultValue: priority,
          });
        })(),
        type: "badge",
        borderColor: "border-s-amber-500",
        badgeColor: "bg-amber-50 text-amber-700 border border-amber-200",
      },
      {
        label: t("indentsB.view.summary.items"),
        value: indentDetails?.data?.items?.length ?? 0,
        type: "text",
        borderColor: "border-s-emerald-500",
      },
      {
        label: t("indentsB.view.summary.estimatedValue"),
        value: t("indentsB.view.summary.sarAmount", {
          amount: indentDetails?.data?.estimatedValue ?? 0,
        }),
        type: "text",
        borderColor: "border-s-red-500",
      },
      {
        label: t("indentsB.view.summary.mappedVendors"),
        value: indentDetails?.data?.vendors?.length ?? 0,
        type: "text",
        borderColor: "border-s-emerald-500",
      },
    ],
    [indentDetails, t]
  );

  const router = useRouter();

  const tabTriggerClass =
    "flex items-center gap-2 rounded-none border-b-2 border-transparent bg-transparent px-1 py-3 text-sm font-medium text-slate-500 shadow-none data-[state=active]:border-red-500 data-[state=active]:bg-transparent data-[state=active]:text-red-600 data-[state=active]:shadow-none";

  const tabsConfig = [
    {
      value: "items",
      icon: ClipboardList,
      label: t("indentsB.view.tabs.items"),
      contentClass: "p-0",
      content: (
        <ItemsTab
          itemsDetails={indentDetails?.data?.items}
          thBase={thBase}
          loading={indentDetails.isLoading}
        />
      ),
    },
    {
      value: "vendor-details",
      icon: Building2,
      label: t("indentsB.view.tabs.vendorDetails"),
      contentClass: "p-0",
      content: (
        <VendorDetailTab
          vendorsDetails={indentDetails?.data?.vendors}
          thBase={thBase}
        />
      ),
    },
    {
      value: "quotations",
      icon: CheckSquare,
      label: t("indentsB.view.tabs.quotations", { number: 4 }),
      contentClass: "p-0",
      content: <QuotationTab thBase={thBase} quotationNumber={indentNumber} />,
    },
    {
      value: "timeline",
      icon: Clock,
      label: t("indentsB.view.tabs.timeline"),
      contentClass: "p-6",
      content: <TimelineTab thBase={thBase} />,
    },
  ];
  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 lg:px-12">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mt-20">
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
          <h1 className="text-2xl font-bold text-slate-900">
            {t("indentsB.view.title")} <bdi>{indentDetails?.data?.indentNo}</bdi>
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            <Trans
              t={t}
              i18nKey="indentsB.view.subtitle"
              values={{ creator: "S. Khan", date: "2026-05-12" }}
              components={{ b: <bdi /> }}
            />
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="outline" size="sm">
            <Link href="/dashboard/indents" className="flex items-center gap-2">
              <LogOut className="h-4 w-4 rtl:-scale-x-100" />
              {t("indentsB.view.exit")}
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
          <Button
            variant="danger"
            size="sm"
            className="flex items-center gap-2 bg-red-600 hover:bg-red-700"
          >
            <Send className="h-4 w-4 rtl:-scale-x-100" />
            {t("indentsB.view.sendRfq")}
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 xl:grid-cols-5">
        {summaryCards.map((card) => (
          <Card
            key={card.label}
            className={`rounded-2xl border border-slate-200 border-s-4 ${card.borderColor} bg-white p-5 shadow-sm`}
          >
            <div className="text-xs  uppercase tracking-[0.2em] rtl:tracking-normal text-slate-500">
              {card.label}
            </div>
            <div className="mt-0">
              {card.type === "badge" ? (
                <span
                  className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${card.badgeColor}`}
                >
                  {card.value}
                </span>
              ) : (
                <span className="text-xl font-bold text-slate-900">
                  <bdi>{card.value}</bdi>
                </span>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Tabs + content */}
      <Card className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <CardContent className="p-0">
          <Tabs defaultValue="items" className="w-full" dir={direction}>
            <TabsList className="flex h-auto w-full justify-start gap-6 rounded-none border-b border-slate-200 bg-white px-6 py-0">
              {tabsConfig.map(({ value, icon: Icon, label }) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  className={tabTriggerClass}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>

            {tabsConfig.map(({ value, contentClass, content }) => (
              <TabsContent
                key={value}
                value={value}
                className={`rounded-b-2xl bg-white ${contentClass}`}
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
