"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import DataTable from "@/components/reuseableComponents/DataTable";
import { HiOutlineCheckCircle } from "react-icons/hi";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const adjustmentDetails = {
  adjustmentNo: "ADJ-2026-0004",
  date: "2026-06-19",
  store: "Main Store",
  type: "Stock Correction",
  remarks: "GRIN posting error correction",
  adjustedBy: "R. Kumar",
  approvedBy: "-",
  status: "Pending",
};

const adjustedItems = [
  {
    id: 1,
    itemCode: "MED-0142",
    item: "Paracetamol 500mg",
    batch: "PCM26044",
    qtyBefore: 100,
    adjQty: -10,
    qtyAfter: 90,
    unit: "Strip",
  },
  {
    id: 2,
    itemCode: "MED-0034",
    item: "Surgical Gloves",
    batch: "SG-2004",
    qtyBefore: 50,
    adjQty: -5,
    qtyAfter: 45,
    unit: "Pair",
  },
];

const getAdjustmentColumns = (t: any) => [
  {
    header: t("stockAdjustment.view.itemCode"),
    accessor: "itemCode",
    render: (row) => (
      <span className="font-medium text-slate-900">
        <bdi>{row.itemCode}</bdi>
      </span>
    ),
  },
  {
    header: t("stockAdjustment.view.item"),
    accessor: "item",
    render: (row) => <span>{row.item}</span>,
  },
  {
    header: t("stockAdjustment.view.batch"),
    accessor: "batch",
    render: (row) => (
      <span>
        <bdi>{row.batch}</bdi>
      </span>
    ),
  },
  {
    header: t("stockAdjustment.view.qtyBefore"),
    accessor: "qtyBefore",
    render: (row) => (
      <span>
        <bdi>{row.qtyBefore}</bdi>
      </span>
    ),
  },
  {
    header: t("stockAdjustment.view.adjQty"),
    accessor: "adjQty",
    render: (row) => (
      <span className={row.adjQty < 0 ? "text-red-600" : "text-green-600"}>
        <bdi>{row.adjQty}</bdi>
      </span>
    ),
  },
  {
    header: t("stockAdjustment.view.qtyAfter"),
    accessor: "qtyAfter",
    render: (row) => (
      <span>
        <bdi>{row.qtyAfter}</bdi>
      </span>
    ),
  },
  {
    header: t("stockAdjustment.view.unit"),
    accessor: "unit",
    render: (row) => <span>{row.unit}</span>,
  },
];

const timelineEvents = [
  {
    id: 1,
    title: "Adjustment created",
    date: "2026-06-19",
    time: "09:00",
    user: "R. Kumar",
    status: "completed",
  },
  {
    id: 2,
    title: "Submitted for approval",
    date: "2026-06-19",
    time: "09:03",
    user: "R. Kumar",
    status: "completed",
  },
  {
    id: 3,
    title: "Awaiting approval",
    date: "2026-06-19",
    time: "11:30",
    user: "-",
    status: "pending",
  },
];

export default function ViewStockAdjust() {
  const router = useRouter();
  const t = useT("stock");
  const adjustmentColumns = getAdjustmentColumns(t);
  return (
    <>
      <div className="flex gap-3 justify-between items-center">
        <p
          onClick={() => router.back()}
          className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
        >
          <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
          {t("common.back")}
        </p>
      </div>
      <div className="min-h-screen bg-slate-50 px-4 py-6 md:px-8 lg:px-12">
        <div className="flex gap-3 justify-between items-center">
          <p
            onClick={() => router.back()}
            className="my-5 group flex items-center gap-2 duration-300 hover:text-(--primary-red) cursor-pointer"
          >
            <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-5 h-5" />
            {t("common.back")}
          </p>
        </div>
        {/* Header */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              {t("stockAdjustment.view.heading")} <bdi>{adjustmentDetails.adjustmentNo}</bdi>
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              {t(`stockAdjustment.type.${keySlug(adjustmentDetails.type)}`, {
                defaultValue: adjustmentDetails.type,
              })}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="outline" size="sm">
              <Link href="/dashboard/stockReturn">{t("stockAdjustment.view.exit")}</Link>
            </Button>
            <Button variant="outline" size="sm">
              {t("common.print")}
            </Button>
            <Button variant="danger" size="sm">
              {t("stockAdjustment.view.reject")}
            </Button>
            <Button variant="outline" size="sm">
              {t("stockAdjustment.view.approve")}
            </Button>
          </div>
        </div>

        {/* Adjustment Details Card */}
        <Card className="mb-6 rounded-2xl border border-slate-200 bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {/* Adjustment No */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.adjustmentNo")}
                </label>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  <bdi>{adjustmentDetails.adjustmentNo}</bdi>
                </p>
              </div>

              {/* Date */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.date")}
                </label>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  <bdi>{adjustmentDetails.date}</bdi>
                </p>
              </div>

              {/* Store */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.store")}
                </label>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  {adjustmentDetails.store}
                </p>
              </div>

              {/* Type */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.type")}
                </label>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  {t(`stockAdjustment.type.${keySlug(adjustmentDetails.type)}`, {
                    defaultValue: adjustmentDetails.type,
                  })}
                </p>
              </div>

              {/* Remarks */}
              <div className="md:col-span-2">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.remarks")}
                </label>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  {adjustmentDetails.remarks}
                </p>
              </div>

              {/* Adjusted By */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.adjustedBy")}
                </label>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  {adjustmentDetails.adjustedBy}
                </p>
              </div>

              {/* Approved By */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.approvedBy")}
                </label>
                <p className="mt-2 text-base font-semibold text-slate-900">
                  {adjustmentDetails.approvedBy}
                </p>
              </div>

              {/* Status */}
              <div>
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {t("stockAdjustment.view.status")}
                </label>
                <div className="mt-2">
                  <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    {t(
                      `stockAdjustment.status.${keySlug(adjustmentDetails.status)}`,
                      { defaultValue: adjustmentDetails.status }
                    )}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Adjusted Items Table */}
        <Card className="mb-6 overflow-hidden rounded-2xl bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-900">
                {t("stockAdjustment.view.adjustedItems")}
              </h2>
            </div>
            <DataTable
              columns={adjustmentColumns}
              data={adjustedItems}
              pageName={t("stockAdjustment.view.adjustedItemsPageName")}
            />
          </CardContent>
        </Card>

        {/* Activity Timeline & Audit */}
        <Card className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <CardContent className="p-6">
            <div className="mb-6 flex items-center gap-2">
              <span className="text-lg font-semibold text-slate-900">
                {t("stockAdjustment.view.timelineHeading")}
              </span>
            </div>

            {/* Horizontal Timeline */}
            <div className="relative">
              {/* Timeline line with dots */}
              <div className="relative mb-12 flex items-center justify-between px-2">
                {timelineEvents.map((event, index) => (
                  <div
                    key={event.id}
                    className="flex flex-1 items-center justify-center"
                  >
                    {/* Timeline dot */}
                    <div
                      className={`h-5 w-5 rounded-full border-2 ${
                        event.status === "completed"
                          ? "border-blue-600 bg-blue-600"
                          : "border-slate-400 bg-white"
                      }`}
                    />

                    {/* Connecting line */}
                    {index < timelineEvents.length - 1 && (
                      <div className="h-1 flex-1 bg-slate-300" />
                    )}
                  </div>
                ))}
                {/* Arrow at the end */}
                <div className="ms-2 text-slate-400 rtl:rotate-180">→</div>
              </div>

              {/* Event details below timeline */}
              <div className="flex justify-between">
                {timelineEvents.map((event) => (
                  <div key={event.id} className="flex-1 text-center px-4">
                    <h3 className="font-semibold text-slate-900 text-sm">
                      {t(`stockAdjustment.timeline.${keySlug(event.title)}`, {
                        defaultValue: event.title,
                      })}
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      <bdi>
                        {event.date} {event.time}
                      </bdi>{" "}
                      · {event.user}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
