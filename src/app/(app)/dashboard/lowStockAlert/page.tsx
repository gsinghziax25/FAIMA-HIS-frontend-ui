"use client";

import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import {
  PackageSearch,
  PackageX,
  RotateCcw,
  ShoppingCart,
  TriangleAlert,
} from "lucide-react";
import { FiDownload, FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { getLowStockAlertTable } from "./constants";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";

export default function LowStockAlert() {
  const t: any = useT("stock");
  const router = useRouter();
  const columns = getLowStockAlertTable(router, t);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-1">
            {t("lowStockAlert.list.title")}
          </h1>
          <p className="mt-0 text-sm text-slate-500">
            {t("lowStockAlert.list.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("lowStockAlert.list.exit")}
          </Button>
          <Button
            // onClick={onExport}
            // disabled={isExporting}
            variant="outline"
            className="border-gray-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
          >
            <FiDownload className="w-4 h-4" />
            <span className="ms-1 text-sm">{t("lowStockAlert.list.export")}</span>
          </Button>
          <Button
            variant="danger"
            // onClick={() => router.push(`/dashboard/stockReturn/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("lowStockAlert.list.bulkCreateIndent")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4 my-6">
        {[
          {
            title: t("lowStockAlert.stats.lowStockItems"),
            amount: 85,
            icon: PackageSearch,
            bgColor: "bg-blue-50 border border-blue-100 text-[#2563eb]",
          },
          {
            title: t("lowStockAlert.stats.criticalStock"),
            amount: 45,
            icon: TriangleAlert,
            bgColor: "bg-red-50 border border-red-100 text-[#ef4444]",
          },
          {
            title: t("lowStockAlert.stats.outOfStock"),
            amount: 78,
            icon: PackageX,
            bgColor: "bg-orange-50 border border-orange-100 text-[#f59e0b]",
          },
          {
            title: t("lowStockAlert.stats.reorderPending"),
            amount: 40,
            icon: RotateCcw,
            gColor: "bg-green-50 border border-green-100 text-[#16a34a]",
          },
          {
            title: t("lowStockAlert.stats.purchasePending"),
            amount: 60,
            icon: ShoppingCart,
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
                  <bdi>{item.amount}</bdi>
                </p>
                <span className="text-[11px] md:text-xs text-gray-400 font-normal">
                  {item.subtext}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="bg-white rounded-md mt-6 grid grid-cols-1">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold text-primary whitespace-nowrap">
              {t("lowStockAlert.list.tableTitle")}
            </h1>
          </div>
        </div>

        {/* <TableSkeleton rows={6} columns={5} /> */}

        <DataTable
          columns={columns}
          data={[]}
          height="auto"
          cardShow="true"
          showGlobalSearch={false}
          showSearchAndFilter={false}
          // onSearchChange={handleSearchChange}
        />
      </div>
    </div>
  );
}
