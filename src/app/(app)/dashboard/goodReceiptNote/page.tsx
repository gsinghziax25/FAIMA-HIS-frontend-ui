"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { FiDownload, FiPlus } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import {
  ArrowRightLeft,
  CheckCircle2,
  CircleCheckBig,
  Clock3,
  FileClock,
  XCircle,
} from "lucide-react";
import { GiExitDoor } from "react-icons/gi";
import { getGoodReceiptTableColumns } from "./constants";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";

type GrnRecord = {
  id: number;
  grnNumber: string;
  poNumber: string;
  vendor: string;
  invoiceNumber: string;
  receivedOn: string;
  store: string;
  ordered: number;
  received: number;
  accepted: number;
  rejected: number;
  value: number;
  qcStatus: "Draft" | "Pending" | "Verified" | "Rejected";
  status: "Pending" | "Partially Received" | "Completed" | "Rejected";
};

// Fallback data until the GRN list endpoint is available.
const GRN_RECORDS: GrnRecord[] = [
  {
    id: 1,
    grnNumber: "GRN-1",
    poNumber: "PO-26-07",
    vendor: "MediCore Pharmaceuticals",
    invoiceNumber: "MC/26-27/1184 DC-88210",
    receivedOn: "2026-05-18",
    store: "Central Pharmacy",
    ordered: 1060,
    received: 1040,
    accepted: 1023,
    rejected: 17,
    value: 42604,
    qcStatus: "Draft",
    status: "Pending",
  },
  {
    id: 2,
    grnNumber: "GRN-2",
    poNumber: "PO-26-08",
    vendor: "Sterling Surgical Supplies",
    invoiceNumber: "SS/26/4402",
    receivedOn: "2026-05-20",
    store: "Central Store",
    ordered: 500,
    received: 500,
    accepted: 500,
    rejected: 0,
    value: 184200,
    qcStatus: "Verified",
    status: "Completed",
  },
];

const GoodReceiptNote = () => {
  const router = useRouter();
  const t = useT("stock");
  const { direction } = useDirection();

  const stats = useMemo(() => {
    return GRN_RECORDS.reduce(
      (result, grn) => {
        result.total += 1;
        result.receiptValue += grn.value;
        if (grn.qcStatus === "Pending" || grn.qcStatus === "Draft")
          result.pendingQc += 1;
        if (grn.status === "Partially Received") result.partiallyReceived += 1;
        if (grn.status === "Completed") result.completed += 1;
        if (grn.status !== "Completed" && grn.received === 0)
          result.inTransit += 1;
        return result;
      },
      {
        total: 0,
        pendingQc: 0,
        partiallyReceived: 0,
        completed: 0,
        inTransit: 0,
        receiptValue: 0,
      }
    );
  }, []);

  const columns = useMemo(
    () => getGoodReceiptTableColumns(router, t, direction),
    [router, t, direction]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between">
          <div>
            <h1 className="text-xl md:text-2xl text-primary font-bold mb-1">
              {t("goodReceiptNote.list.title")}
            </h1>
            <p className="mt-0 text-sm text-slate-500">
              {t("goodReceiptNote.list.subtitle")}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5" /> {t("goodReceiptNote.list.exit")}
            </Button>
            <Button
              // onClick={onExport}
              // disabled={isExporting}
              variant="outline"
              className="border-gray-300 hover:border-red-500 hover:bg-red-500 hover:text-white"
            >
              <FiDownload className="w-4 h-4" />
              <span className="ms-1 text-sm">{t("goodReceiptNote.list.export")}</span>
            </Button>
            <Button
              variant="danger"
              onClick={() => router.push(`/dashboard/purchaseOrder`)}
            >
              <FiPlus className="w-5 h-5" /> {t("goodReceiptNote.list.newGrn")}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 my-6">
          {[
            {
              title: t("goodReceiptNote.list.stats.total"),
              amount: <bdi>{stats.total}</bdi>,
              icon: ArrowRightLeft,
              bgColor: "bg-blue-50 border border-blue-100 text-[#2563eb]",
            },
            {
              title: t("goodReceiptNote.list.stats.pendingQc"),
              amount: <bdi>{stats.pendingQc}</bdi>,
              icon: FileClock,
              bgColor: "bg-gray-50 border border-gray-200 text-[#6b7280]",
            },
            {
              title: t("goodReceiptNote.list.stats.partiallyReceived"),
              amount: <bdi>{stats.partiallyReceived}</bdi>,
              icon: Clock3,
              bgColor: "bg-amber-50 border border-amber-100 text-[#eab308]",
            },
            {
              title: t("goodReceiptNote.list.stats.completed"),
              amount: <bdi>{stats.completed}</bdi>,
              icon: CheckCircle2,
              bgColor: "bg-green-50 border border-green-100 text-[#16a34a]",
            },
            {
              title: t("goodReceiptNote.list.stats.inTransit"),
              amount: <bdi>{stats.inTransit}</bdi>,
              icon: CircleCheckBig,
              bgColor: "bg-slate-50 border border-slate-200 text-[#4b6b8a]",
            },
            {
              title: t("goodReceiptNote.list.stats.receiptValue"),
              amount: (
                <>
                  {t("goodReceiptNote.list.currency")}{" "}
                  <bdi>{stats.receiptValue.toLocaleString("en-US")}</bdi>
                </>
              ),
              icon: XCircle,
              bgColor: "bg-red-50 border border-red-100 text-[#ef4444]",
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
        <div className="bg-white rounded-md mt-6 grid grid-cols-1">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-4">
              <h1 className="text-xl font-bold text-primary whitespace-nowrap">
                {t("goodReceiptNote.list.register")}
              </h1>
            </div>
          </div>

          {/* <TableSkeleton rows={6} columns={5} /> */}

          <DataTable
            columns={columns}
            data={GRN_RECORDS}
            height="auto"
            cardShow="true"
            showGlobalSearch={false}
            showSearchAndFilter={false}
            // onSearchChange={handleSearchChange}
          />
        </div>
      </div>
    </>
  );
};

export default GoodReceiptNote;
