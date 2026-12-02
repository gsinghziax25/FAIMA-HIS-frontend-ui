"use client";

import { Button } from "@/components/ui/button";
import { ArrowUpFromLine, LogOut, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useT } from "@/lib/i18n/useT";

// label = dictionary key under lowStockAlert.view.details
const stockDetails: { label: string; value: string; ltr?: boolean }[] = [
  { label: "code", value: "SUR-0034", ltr: true },
  { label: "store", value: "OT Store" },
  { label: "available", value: "120", ltr: true },
  { label: "min", value: "500", ltr: true },
  { label: "max", value: "2000", ltr: true },
  { label: "reorderLevel", value: "700", ltr: true },
  { label: "suggestedQty", value: "1500", ltr: true },
  { label: "preferredVendor", value: "SurgicalPro" },
  { label: "leadTime", value: "3", ltr: true },
];

const purchaseHistory = [
  {
    poNumber: "PO-2026-1102",
    date: "2026-05-14",
    vendor: "SurgicalPro",
    quantity: 500,
    rate: "11.20",
  },
  {
    poNumber: "MED-0188",
    date: "2026-04-02",
    vendor: "PharmaWell",
    quantity: 400,
    rate: "11.60",
  },
  {
    poNumber: "PO-2026-0988",
    date: "2026-02-28",
    vendor: "SurgicalPro",
    quantity: 600,
    rate: "11.00",
  },
];

export default function ViewLowStockDetails() {
  const t: any = useT("stock");
  const router = useRouter();

  return (
    <main className="mt-18 min-h-[calc(100vh-72px)] w-full bg-(--main-bg) p-4 md:p-6">
      <header className="flex flex-col gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button
            onClick={() => router.back()}
            className="text-md text-gray-600 cursor-pointer flex items-center gap-1 mb-4"
          >
            <FaArrowLeftLong className="text-gray-600 rtl:rotate-180" /> {t("common.back")}
          </button>
          <h1 className="text-2xl font-bold tracking-tight text-[#14293d]">
            Surgical Gloves Sterile
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            <bdi>SUR-0034</bdi>
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            className="h-9 border-gray-300 px-3 text-xs text-gray-600 hover:border-[#446986]"
            onClick={() => router.push("/dashboard/lowStockAlert")}
          >
            <LogOut className="h-4 w-4" />
            {t("lowStockAlert.view.exit")}
          </Button>
          <Button
            variant="outline"
            className="h-9 border-gray-300 px-3 text-xs text-gray-600 hover:border-[#446986]"
          >
            <ArrowUpFromLine className="h-4 w-4" />
            {t("lowStockAlert.view.transfer")}
          </Button>
          <Button
            variant="danger"
            className="h-9 px-4 text-xs"
            onClick={() => router.push("/dashboard/indents/create")}
          >
            <ShoppingCart className="h-4 w-4" />
            {t("lowStockAlert.view.createIndent")}
          </Button>
        </div>
      </header>

      <section className="mt-5 min-h-[560px] overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.12)]">
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 border-b border-gray-200 p-5 sm:grid-cols-2 lg:grid-cols-4">
          {stockDetails.map((detail) => (
            <div key={detail.label}>
              <p className="text-xs text-gray-500">
                {t(`lowStockAlert.view.details.${detail.label}`)}
              </p>
              <p className="mt-2 text-xs font-semibold text-gray-900">
                {detail.label === "leadTime" ? (
                  t("lowStockAlert.view.leadDays", {
                    count: Number(detail.value),
                  })
                ) : detail.ltr ? (
                  <bdi>{detail.value}</bdi>
                ) : (
                  detail.value
                )}
              </p>
            </div>
          ))}

          <div>
            <p className="text-xs text-gray-500">{t("lowStockAlert.view.status")}</p>
            <span className="mt-2 inline-flex rounded border border-red-200 bg-red-50 px-1.5 py-1 text-[10px] font-medium text-red-500">
              {t("lowStockAlert.view.critical")}
            </span>
          </div>
        </div>

        <div className="p-5">
          <h2 className="mb-4 text-md font-semibold uppercase text-gray-800">
            {t("lowStockAlert.view.purchaseHistory")}
          </h2>

          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full min-w-[720px] text-start text-xs">
              <thead className="bg-[#446f8d] text-white">
                <tr>
                  <th className="px-4 py-3 font-medium">
                    {t("lowStockAlert.view.columns.poNo")}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {t("lowStockAlert.view.columns.date")}
                  </th>
                  <th className="px-4 py-3 font-medium">
                    {t("lowStockAlert.view.columns.vendor")}
                  </th>
                  <th className="px-4 py-3 text-end font-medium">
                    {t("lowStockAlert.view.columns.qty")}
                  </th>
                  <th className="px-4 py-3 text-end font-medium">
                    {t("lowStockAlert.view.columns.rateSar")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {purchaseHistory.map((purchase) => (
                  <tr
                    key={`${purchase.poNumber}-${purchase.date}`}
                    className="text-gray-500 transition-colors hover:bg-slate-50"
                  >
                    <td className="whitespace-nowrap px-4 py-4">
                      <bdi>{purchase.poNumber}</bdi>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <bdi>{purchase.date}</bdi>
                    </td>
                    <td className="px-4 py-4">{purchase.vendor}</td>
                    <td className="px-4 py-4 text-end">
                      <bdi>{purchase.quantity}</bdi>
                    </td>
                    <td className="px-4 py-4 text-end">
                      <bdi>{purchase.rate}</bdi>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}
