"use client";

import React from "react";
import { Button } from "@/components/ui/button";
import {
  FiPlus,
  FiEye,
  FiClock,
  FiCheckCircle,
  FiXCircle,
} from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useGetAllInventoryPurchaseOrderQuery } from "@/features/api/inventoryApi";
import { useMemo } from "react";
import { BsBox } from "react-icons/bs";
import { GiExitDoor } from "react-icons/gi";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";
import { getPurchaseOrderTable } from "./constants";
import { useT } from "@/lib/i18n/useT";

const DUMMY_PURCHASE_ORDERS = [
  {
    id: 1192,
    poNumber: "PO-26-1192",
    poDate: "2026-05-12",
    vendor: "MediCore Pharmaceuticals",
    indent: "IND-26-0042",
    department: "Emergency",
    type: "Emergency",
    priority: "Emergency",
    items: 8,
    netAmount: 58420,
    expectedDate: "2026-05-18",
    status: "Sent",
    isActive: true,
  },
  {
    id: 1191,
    poNumber: "PO-26-1191",
    poDate: "2026-05-15",
    vendor: "Sterling Surgical Supplies",
    indent: "IND-26-0041",
    department: "Operation Theatre",

    priority: "Urgent",
    items: 5,
    netAmount: 184200,
    expectedDate: "2026-05-22",
    status: "Approved",
    isActive: true,
  },
  {
    id: 1190,
    poNumber: "PO-26-1190",
    poDate: "2026-05-14",
    vendor: "BioLab Diagnostics Pvt Ltd",
    indent: "IND-26-0040",
    department: "Pathology Lab",

    priority: "Routine",
    items: 7,
    netAmount: 142800,
    expectedDate: "2026-05-19",
    status: "Partially Received",
    isActive: true,
  },
  {
    id: 1189,
    poNumber: "PO-26-1189",
    poDate: "2026-05-13",
    vendor: "Apex Healthcare Equipment",
    indent: "Direct",
    department: "ICU",
    type: "Direct",
    priority: "Urgent",
    items: 3,
    netAmount: 320000,
    expectedDate: "2026-05-20",
    status: "Approved",
    isActive: true,
  },
  {
    id: 1188,
    poNumber: "PO-26-1188",
    poDate: "2026-05-12",
    vendor: "Wellness Pharma Distributors",
    indent: "IND-26-0038",
    department: "Pharmacy",

    priority: "Routine",
    items: 12,
    netAmount: 268900,
    expectedDate: "2026-05-17",
    status: "Closed",
    isActive: false,
  },
  {
    id: 1197,
    poNumber: "PO-26-1197",
    poDate: "2026-05-11",
    vendor: "Reliance Medical Stores",
    indent: "IND-26-0037",
    department: "Central Store",

    priority: "Routine",
    items: 9,
    netAmount: 96400,
    expectedDate: "2026-05-20",
    status: "Sent",
    isActive: true,
  },
];

const PurchaseOrderPage = () => {
  const t = useT("stock");
  const router = useRouter();
  const columns = useMemo(
    () => getPurchaseOrderTable(router, Badge, t),
    [router, t]
  );
  const { searchPagination, handleSearchChange, getPaginationProps } =
    useDataTablePagination();
  const { data, isLoading } = useGetAllInventoryPurchaseOrderQuery(
    searchPagination,
    {
      refetchOnMountOrArgChange: true,
    }
  );
  const purchaseOrders = data?.data?.length ? data.data : DUMMY_PURCHASE_ORDERS;

  const tableData = purchaseOrders.map((item) => ({
    id: item.id,
    poNumber:
      item.poNumber && item.poNumber !== "[object Undefined]"
        ? item.poNumber
        : "-",
    poDate: item.poDate,
    expectedDate: item.expectedDate,
    status: item.status,
    netAmount: item.netAmount,
    isActive: item.isActive,
    vendor: item.vendor || item.supplierName || "-",
    indent: item.indent || item.indentNumber || "-",
    department: item.department || item.departmentName || "-",
    type: item.type || item.purchaseOrderType || "-",
    priority: item.priority || "Routine",
    items: item.items || item.itemCount || 0,
  }));

  const stats = useMemo(() => {
    const result = {
      approved: 0,
      pending: 0,
      received: 0,
      cancelled: 0,
    };

    purchaseOrders.forEach((p) => {
      const status = p.status?.toLowerCase();

      if (status === "approved") result.approved++;
      else if (status === "pending") result.pending++;
      else if (status === "received") result.received++;
      else if (status === "cancelled") result.cancelled++;
    });

    return result;
  }, [purchaseOrders]);

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl md:text-2xl text-primary font-bold">
          {t("purchaseOrder.list.title")}
        </h1>

        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() => router.push(`/dashboard/purchaseOrder/create`)}
          >
            <FiPlus className="w-5 h-5" /> {t("purchaseOrder.list.add")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("purchaseOrder.list.exit")}
          </Button>
        </div>
      </div>

      <div className="lg:flex lg:gap-6">
        {[
          {
            PurchaseOrderTitle: t("purchaseOrder.list.stats.approved"),
            amount: stats.approved,
            icon: <BsBox />,
            iconColor: "text-green-500",
            bgColor: "bg-green-100",
          },
          {
            PurchaseOrderTitle: t("purchaseOrder.list.stats.pending"),
            amount: stats.pending,
            icon: <FiClock />,
            iconColor: "text-orange-500",
            bgColor: "bg-orange-100",
          },
          {
            PurchaseOrderTitle: t("purchaseOrder.list.stats.received"),
            amount: stats.received,
            icon: <FiCheckCircle />,
            iconColor: "text-blue-500",
            bgColor: "bg-blue-100",
          },
          {
            PurchaseOrderTitle: t("purchaseOrder.list.stats.cancelled"),
            amount: stats.cancelled,
            icon: <FiXCircle />,
            iconColor: "text-red-500",
            bgColor: "bg-red-100",
          },
        ].map((item, index) => {
          return (
            <div
              key={index}
              className="w-full rounded-xl bg-white p-5 my-6 shadow-sm"
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div
                  className={`xl:w-16 xl:h-16 w-12 h-12 ${item.bgColor} rounded-full flex items-center justify-center`}
                >
                  <div className={`${item.iconColor} text-2xl`}>
                    {item.icon}
                  </div>
                </div>

                {/* Content */}
                <div>
                  <p className="text-xs text-gray-500 mb-1">
                    {item.PurchaseOrderTitle}
                  </p>
                  <p className="text-primary text-lg font-semibold">
                    <bdi>{item.amount}</bdi>
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4">
        <DataTable
          columns={columns}
          data={tableData}
          loading={isLoading}
          height="auto"
          pageName={t("purchaseOrder.list.tableName")}
          onSearchChange={handleSearchChange}
          pagination={getPaginationProps(data)}
        />
      </div>
    </div>
  );
};

export default PurchaseOrderPage;

function Badge({ children, className = "" }) {
  return (
    <span
      className={`inline-flex rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-xs text-gray-500 ${className || ""}`}
    >
      {children}
    </span>
  );
}
