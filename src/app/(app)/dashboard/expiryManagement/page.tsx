"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  CalendarClock,
  CircleX,
  Clock3,
  IndianRupee,
  MoreHorizontal,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { FiDownload, FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const expiryRows = [
  {
    batch: "DIC-110",
    code: "MED-0110",
    item: "Diclofenac Gel",
    store: "Pharmacy Store",
    vendor: "MediCore",
    mfgDate: "2024-06-10",
    expiry: "2026-08-25",
    days: 56,
    quantity: 40,
    value: "3,200",
    status: "Expiring",
  },
  {
    batch: "MET-112",
    code: "MET-0301",
    item: "Metformin 500mg",
    store: "Pharmacy Store",
    vendor: "PharmaWell",
    mfgDate: "2023-12-15",
    expiry: "2026-05-30",
    days: -31,
    quantity: 25,
    value: "125",
    status: "Critical",
  },
  {
    batch: "AMX-3311",
    code: "MED-0188",
    item: "Amoxicillin 250mg",
    store: "Central Pharmacy",
    vendor: "PharmaWell",
    mfgDate: "2024-11-05",
    expiry: "2027-11-30",
    days: 518,
    quantity: 78,
    value: "3,003",
    status: "OK",
  },
  {
    batch: "NS-005",
    code: "MED-0105",
    item: "Normal Saline 500ml",
    store: "Main Store",
    vendor: "IV Care Ltd.",
    mfgDate: "2024-08-15",
    expiry: "2026-07-05",
    days: 5,
    quantity: 320,
    value: "1,200",
    status: "Expiring",
  },
];

export default function Expirymanagement() {
  const router = useRouter();
  const t: any = useT("stock");
  const tabs = [
    { label: t("expiryManagement.tabs.all"), value: "all" },
    { label: t("expiryManagement.tabs.near30"), value: "30" },
    { label: t("expiryManagement.tabs.near60"), value: "60" },
    { label: t("expiryManagement.tabs.expired"), value: "expired" },
  ];
  const [activeTab, setActiveTab] = useState("all");
  const [selectedRows, setSelectedRows] = useState<string[]>([]);

  const filteredRows = useMemo(() => {
    if (activeTab === "30")
      return expiryRows.filter((row) => row.days >= 0 && row.days <= 30);
    if (activeTab === "60")
      return expiryRows.filter((row) => row.days >= 0 && row.days <= 60);
    if (activeTab === "expired")
      return expiryRows.filter((row) => row.days < 0);
    return expiryRows;
  }, [activeTab]);

  const allSelected =
    filteredRows.length > 0 &&
    filteredRows.every((row) => selectedRows.includes(row.batch));

  const toggleAll = () => {
    const visibleIds = filteredRows.map((row) => row.batch);
    setSelectedRows((current) =>
      allSelected
        ? current.filter((id) => !visibleIds.includes(id))
        : Array.from(new Set([...current, ...visibleIds]))
    );
  };

  const toggleRow = (batch: string) => {
    setSelectedRows((current) =>
      current.includes(batch)
        ? current.filter((id) => id !== batch)
        : [...current, batch]
    );
  };
  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-1">
            {t("expiryManagement.title")}
          </h1>
          <p className="mt-0 text-sm text-slate-500">
            {t("expiryManagement.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5" /> {t("expiryManagement.exit")}
          </Button>
          <Button
            // onClick={onExport}
            // disabled={isExporting}
            variant="outline"
            className="border-gray-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
          >
            <FiDownload className="w-4 h-4" />
            <span className="ms-1 text-sm">{t("expiryManagement.export")}</span>
          </Button>
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/stockReturn/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("expiryManagement.newReturn")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 my-6">
        {[
          {
            title: t("expiryManagement.stats.nearExpiryToday"),
            amount: 85,
            icon: Clock3,
            bgColor: "bg-blue-50 border border-blue-100 text-[#2563eb]",
          },
          {
            title: t("expiryManagement.stats.within7Days"),
            amount: 45,
            icon: AlertTriangle,
            bgColor: "bg-red-50 border border-red-100 text-[#ef4444]",
          },
          {
            title: t("expiryManagement.stats.within30Days"),
            amount: 78,
            icon: CalendarClock,
            bgColor: "bg-orange-50 border border-orange-100 text-[#f59e0b]",
          },
          {
            title: t("expiryManagement.stats.expired"),
            amount: 40,
            icon: CircleX,
            bgColor: "bg-red-50 border border-green-100 text-[red]",
          },
          {
            title: t("expiryManagement.stats.totalExpiredLoss"),
            amount: 60,
            icon: IndianRupee,
            bgColor: "bg-cyan-50 border border-cyan-100 text-[#0891b2]",
          },
        ].map((item, index) => {
          const Icon = item.icon;
          return (
            <div
              key={index}
              className="flex items-center gap-5 p-6 bg-white rounded-2xl border border-gray-100 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] transition-all duration-300 hover:shadow-md"
            >
              <div
                className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shrink-0 ${item.bgColor}`}
              >
                <Icon className="w-7 h-7 md:w-8 md:h-8" />
              </div>
              <div className="flex flex-col">
                <p className="lg:text-xs font-normal text-[#747474] mb-2">
                  {item.title}
                </p>
                <p className="text-primary text-sm md:text-xl font-semibold">
                  {item.amount}
                </p>
                <span className="text-[11px] md:text-xs text-gray-400 font-normal">
                  {item.subtext}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-[0_3px_14px_rgba(15,23,42,0.10)]">
        <div className="overflow-x-auto border-b border-gray-200 px-4 sm:px-5">
          <div className="flex min-w-max gap-7">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveTab(tab.value)}
                className={`border-b-2 px-1 py-4 text-xs font-medium transition-colors ${activeTab === tab.value ? "border-red-500 text-red-500" : "border-transparent text-gray-500 hover:text-gray-800"}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-4 sm:px-5">
          <h2 className="text-lg font-bold text-[#14293d]">
            {t("expiryManagement.register")}
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1120px] text-start text-xs">
            <thead className="bg-[#19293a] text-white">
              <tr>
                <th className="px-4 py-6">
                  <input
                    aria-label={t("expiryManagement.selectAll")}
                    type="checkbox"
                    checked={allSelected}
                    onChange={toggleAll}
                    className="h-4 w-4 rounded accent-red-600"
                  />
                </th>
                {[
                  t("expiryManagement.columns.batch"),
                  t("expiryManagement.columns.itemCode"),
                  t("expiryManagement.columns.item"),
                  t("expiryManagement.columns.store"),
                  t("expiryManagement.columns.vendor"),
                  t("expiryManagement.columns.mfgDate"),
                  t("expiryManagement.columns.expiry"),
                  t("expiryManagement.columns.days"),
                  t("expiryManagement.columns.availableQty"),
                  t("expiryManagement.columns.valueSar"),
                  t("expiryManagement.columns.status"),
                  t("expiryManagement.columns.actions"),
                ].map((heading) => (
                  <th
                    key={heading}
                    className="whitespace-nowrap px-3 py-3 text-md font-semibold"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredRows.map((row) => (
                <tr
                  key={row.batch}
                  className="text-gray-500 transition-colors hover:bg-slate-50"
                >
                  <td className="px-4 py-3">
                    <input
                      aria-label={t("expiryManagement.selectBatch", { batch: row.batch })}
                      type="checkbox"
                      checked={selectedRows.includes(row.batch)}
                      onChange={() => toggleRow(row.batch)}
                      className="h-4 w-4 rounded accent-red-600"
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <bdi>{row.batch}</bdi>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-gray-800">
                    <bdi>{row.code}</bdi>
                  </td>
                  <td
                    className="max-w-[145px] truncate px-3 py-3 text-[#446986]"
                    title={row.item}
                  >
                    {row.item}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">{row.store}</td>
                  <td className="whitespace-nowrap px-3 py-3">{row.vendor}</td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <bdi>{row.mfgDate}</bdi>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <bdi>{row.expiry}</bdi>
                  </td>
                  <td
                    className={`whitespace-nowrap px-3 py-3 ${row.days < 0 ? "text-red-500" : ""}`}
                  >
                    <bdi>{row.days}</bdi> {t("expiryManagement.dayUnit")}
                  </td>
                  <td className="px-3 py-3 text-center">
                    <bdi>{row.quantity}</bdi>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <bdi>{row.value}</bdi>
                  </td>
                  <td className="px-3 py-3">
                    <span
                      className={`inline-flex rounded border px-1.5 py-1 text-[10px] font-medium ${row.status === "OK" ? "border-green-200 bg-green-50 text-green-600" : row.status === "Critical" ? "border-red-200 bg-red-50 text-red-500" : "border-orange-200 bg-orange-50 text-orange-500"}`}
                    >
                      {t(`expiryManagement.status.${keySlug(row.status)}`, {
                        defaultValue: row.status,
                      })}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <button
                      type="button"
                      aria-label={t("expiryManagement.actionsFor", { batch: row.batch })}
                      className="rounded p-1 text-gray-500 hover:bg-gray-100"
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredRows.length === 0 && (
                <tr>
                  <td
                    colSpan={13}
                    className="px-4 py-10 text-center text-gray-500"
                  >
                    {t("expiryManagement.empty")}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {t("expiryManagement.showing", {
              to: filteredRows.length,
              total: filteredRows.length,
            })}
          </span>
          <div className="flex items-center justify-end gap-2">
            <span>{t("expiryManagement.rows")}</span>
            <select
              aria-label={t("expiryManagement.rowsPerPage")}
              className="rounded-md border border-gray-200 bg-white px-2 py-2 text-gray-700"
            >
              <option>10</option>
            </select>
            <button
              type="button"
              disabled
              className="rounded-md border border-gray-200 px-3 py-2 disabled:text-gray-300"
            >
              <span aria-hidden="true" className="inline-block rtl:rotate-180">
                ←
              </span>{" "}
              {t("common.previous")}
            </button>
            <button
              type="button"
              className="h-8 w-8 rounded-md bg-red-500 font-medium text-white"
            >
              1
            </button>
            <button
              type="button"
              disabled
              className="rounded-md border border-red-300 px-3 py-2 text-red-500 disabled:opacity-50"
            >
              {t("common.next")}{" "}
              <span aria-hidden="true" className="inline-block rtl:rotate-180">
                →
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
