"use client";

import { useState } from "react";
import { Search, LogOut, ShoppingCart, Link } from "lucide-react";
import VendorNegotiationModal from "./vendorNegotiationModal";
import ConfirmationModal from "../../ConfirmationModal/page";
import { GoArrowLeft, GoArrowUpLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const STATUS_STYLES = {
  Critical: { bg: "#fee2e2", text: "#dc2626" },
  Low: { bg: "#fef3c7", text: "#b45309" },
  OK: { bg: "#dcfce7", text: "#16a34a" },
};

const DEFAULT_ITEMS = [
  {
    itemName: "Paracetamol 500mg Tablet",
    indentNo: "IND-26-42",
    indentDate: "2026-05-12",
    category: "Medicines",
    unit: "Strip",
    minStock: 200,
    available: 45,
    required: 300,
    status: "Critical",
  },
  {
    itemName: "Amoxicillin 250mg Capsule",
    indentNo: "IND-26-42",
    indentDate: "2026-05-12",
    category: "Medicines",
    unit: "Box",
    minStock: 100,
    available: 78,
    required: 150,
    status: "Low",
  },
  {
    itemName: "Insulin Glargine 100IU",
    indentNo: "IND-26-42",
    indentDate: "2026-05-12",
    category: "Medicines",
    unit: "Vial",
    minStock: 50,
    available: 22,
    required: 80,
    status: "Low",
  },
  {
    itemName: "Pantoprazole 40mg Injection",
    indentNo: "IND-26-42",
    indentDate: "2026-05-12",
    category: "Medicines",
    unit: "Vial",
    minStock: 80,
    available: 110,
    required: 60,
    status: "OK",
  },
];

const DEFAULT_QUOTES = [
  {
    rank: "L1",
    rankColor: "#16a34a",
    vendor: "MediCore Pharma...",
    availableQty: 300,
    rate: "11.20",
    gst: 12,
    disc: 4,
    freight: 250,
    landedRate: "12.04",
    total: "3,525",
    payDays: "45d",
    dispatch: "2026-05-22",
    expiry: "2028-03-31",
    lastPoRate: "SAR 10.95",
  },
  {
    rank: "L2",
    rankColor: "#9ca3af",
    vendor: "Wellness Pharma",
    availableQty: 250,
    rate: "11.85",
    gst: 12,
    disc: 2,
    freight: 300,
    landedRate: "13.01",
    total: "3,742",
    payDays: "45d",
    dispatch: "2026-05-22",
    expiry: "2028-03-31",
    lastPoRate: "SAR 10.95",
  },
  {
    rank: "L3",
    rankColor: "#9ca3af",
    vendor: "Reliance Medical",
    availableQty: 300,
    rate: "12.10",
    gst: 12,
    disc: 0,
    freight: 200,
    landedRate: "13.55",
    total: "3,830",
    payDays: "30d",
    dispatch: "2026-05-22",
    expiry: "2028-03-31",
    lastPoRate: "SAR 10.95",
  },
];

function StatusPill({ status }) {
  const t: any = useT("stock");
  const style = STATUS_STYLES[status] || { bg: "#f3f4f6", text: "#374151" };
  return (
    <span
      style={{
        display: "inline-block",
        fontSize: 11.5,
        fontWeight: 600,
        color: style.text,
        background: style.bg,
        padding: "2px 10px",
        borderRadius: 5,
      }}
    >
      {t(`quotationRfq.generate.status.${keySlug(status)}`, {
        defaultValue: status,
      })}
    </span>
  );
}

export default function GeneratePO({
  items = DEFAULT_ITEMS,
  quotes = DEFAULT_QUOTES,
  selectedItem = DEFAULT_ITEMS[0],
  indentNo = "IND-26-42",
}) {
  const [selectedVendorIdx, setSelectedVendorIdx] = useState(0);
  const [search, setSearch] = useState("");
  const [isModalOpen, setModalOpen] = useState({
    isVendorNegotiateModal: false,
    isGeneratePOModal: false,
  });

  const router = useRouter();
  const t: any = useT("stock");

  return (
    <>
      <div
        style={{
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          background: "#f3f4f6",
          minHeight: "100%",
          marginTop: 70,
        }}
      >
        {/* Header */}

        <div
          style={{
            background: "#ffffff",
            borderBottom: "1px solid #e5e7eb",
            padding: "18px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="cursor-pointer"
              aria-label={t("common.back")}
            >
              <GoArrowLeft className="h-5 w-5 transition-transform hover:-translate-x-1 rtl:rotate-180 rtl:hover:translate-x-1" />
            </button>

            <h1 className="text-xl md:text-2xl text-primary font-bold mb-1">
              {t("quotationRfq.generate.title")}
            </h1>
          </div>

          <button
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              fontSize: 12.5,
              fontWeight: 600,
              color: "#374151",
              background: "#ffffff",
              border: "1px solid #d1d5db",
              borderRadius: 6,
              padding: "6px 14px",
              cursor: "pointer",
            }}
          >
            <LogOut size={14} className="rtl:-scale-x-100" />
            {t("quotationRfq.generate.exit")}
          </button>
        </div>

        <div
          style={{
            padding: 24,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          {/* Search box */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 10,
              padding: "14px 18px",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                border: "1px solid #e5e7eb",
                borderRadius: 8,
                padding: "8px 14px",
                maxWidth: 320,
              }}
            >
              <Search size={15} color="#9ca3af" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={indentNo}
                style={{
                  border: "none",
                  outline: "none",
                  fontSize: 13,
                  color: "#374151",
                  width: "100%",
                }}
              />
            </div>
          </div>

          {/* Items table */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#2d3f52" }}>
                  {[
                    t("quotationRfq.generate.itemCols.no"),
                    t("quotationRfq.generate.itemCols.itemName"),
                    t("quotationRfq.generate.itemCols.indentNo"),
                    t("quotationRfq.generate.itemCols.indentDate"),
                    t("quotationRfq.generate.itemCols.category"),
                    t("quotationRfq.generate.itemCols.unit"),
                    t("quotationRfq.generate.itemCols.minStock"),
                    t("quotationRfq.generate.itemCols.available"),
                    t("quotationRfq.generate.itemCols.required"),
                    t("quotationRfq.generate.itemCols.batchStatus"),
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: "start",
                        color: "#ffffff",
                        fontSize: 13,
                        fontWeight: 600,
                        padding: "14px 16px",
                        whiteSpace: "nowrap",
                        letterSpacing: "0.3px",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => (
                  <tr
                    key={idx}
                    style={{
                      background: "#ffffff",
                      borderBottom: "1px solid #f0f0f0",
                      transition: "background-color 0.2s ease",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#f9fafb")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "#ffffff")
                    }
                  >
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#6b7280",
                        fontWeight: 500,
                      }}
                    >
                      {idx + 1}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#2563eb",
                        cursor: "pointer",
                      }}
                    >
                      {item.itemName}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{item.indentNo}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{item.indentDate}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      {item.category}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      {item.unit}
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#374151",
                        fontWeight: 500,
                      }}
                    >
                      <bdi>{item.minStock}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#374151",
                        fontWeight: 500,
                      }}
                    >
                      <bdi>{item.available}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "12px 16px",
                        fontSize: 13,
                        color: "#374151",
                        fontWeight: 500,
                      }}
                    >
                      <bdi>{item.required}</bdi>
                    </td>
                    <td style={{ padding: "12px 16px" }}>
                      <StatusPill status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Vendor comparison card */}
          <div
            style={{
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              borderRadius: 12,
              overflow: "hidden",
              boxShadow: "0 1px 3px rgba(0, 0, 0, 0.1)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "18px 24px",
                borderBottom: "1px solid #f0f0f0",
              }}
            >
              <div>
                <h2
                  style={{
                    fontSize: 15,
                    fontWeight: 700,
                    color: "#111827",
                    margin: 0,
                  }}
                >
                  {selectedItem.itemName}
                </h2>
                <p
                  style={{ fontSize: 12, color: "#9ca3af", margin: "4px 0 0" }}
                >
                  {t("quotationRfq.generate.quotedItems")} |{" "}
                  <bdi>{indentNo}</bdi>
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  onClick={() => {
                    setModalOpen((prev) => ({
                      ...prev,
                      isVendorNegotiateModal: true,
                    }));
                  }}
                  style={{
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#374151",
                    background: "#ffffff",
                    border: "1px solid #d1d5db",
                    borderRadius: 8,
                    padding: "8px 18px",
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "#f9fafb";
                    e.currentTarget.style.borderColor = "#9ca3af";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "#ffffff";
                    e.currentTarget.style.borderColor = "#d1d5db";
                  }}
                >
                  {t("quotationRfq.generate.negotiate")}
                </button>
                <button
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#ffffff",
                    background: "#dc2626",
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 18px",
                    cursor: "pointer",
                    transition: "background 0.2s ease",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "#b91c1c")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "#dc2626")
                  }
                  onClick={() =>
                    setModalOpen((prev) => ({
                      ...prev,
                      isGeneratePOModal: true,
                    }))
                  }
                >
                  <ShoppingCart size={15} />
                  {t("quotationRfq.generate.generatePo")}
                </button>
              </div>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#2d3f52" }}>
                  {[
                    t("quotationRfq.generate.quoteCols.select"),
                    t("quotationRfq.generate.quoteCols.rank"),
                    t("quotationRfq.generate.quoteCols.vendor"),
                    t("quotationRfq.generate.quoteCols.availableQty"),
                    t("quotationRfq.generate.quoteCols.rate"),
                    t("quotationRfq.generate.quoteCols.gst"),
                    t("quotationRfq.generate.quoteCols.disc"),
                    t("quotationRfq.generate.quoteCols.freight"),
                    t("quotationRfq.generate.quoteCols.landedRate"),
                    t("quotationRfq.generate.quoteCols.total"),
                    t("quotationRfq.generate.quoteCols.payDays"),
                    t("quotationRfq.generate.quoteCols.dispatch"),
                    t("quotationRfq.generate.quoteCols.expiry"),
                    t("quotationRfq.generate.quoteCols.lastPoRate"),
                    t("quotationRfq.generate.quoteCols.action"),
                  ].map((h) => (
                    <th
                      key={h}
                      style={{
                        textAlign: "start",
                        color: "#ffffff",
                        fontSize: 12,
                        fontWeight: 600,
                        padding: "14px 14px",
                        whiteSpace: "nowrap",
                        letterSpacing: "0.3px",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {quotes.map((q, idx) => (
                  <tr
                    key={idx}
                    style={{
                      background: "#ffffff",
                      borderBottom: "1px solid #f0f0f0",
                      transition: "background-color 0.2s ease",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "#f9fafb")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "#ffffff")
                    }
                  >
                    <td style={{ padding: "14px 14px" }}>
                      <input
                        type="radio"
                        name="vendorSelect"
                        checked={selectedVendorIdx === idx}
                        onChange={() => setSelectedVendorIdx(idx)}
                        style={{
                          accentColor: "#dc2626",
                          width: 16,
                          height: 16,
                          cursor: "pointer",
                        }}
                      />
                    </td>
                    <td style={{ padding: "14px 14px" }}>
                      <span
                        style={{
                          display: "inline-block",
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#ffffff",
                          background: q.rankColor,
                          borderRadius: 6,
                          padding: "4px 10px",
                        }}
                      >
                        {q.rank}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        fontWeight: 600,
                        color: "#111827",
                      }}
                    >
                      {q.vendor}
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.availableQty}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        fontWeight: 700,
                        color: idx === 0 ? "#16a34a" : "#111827",
                      }}
                    >
                      <bdi>{q.rate}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.gst}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.disc}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.freight}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.landedRate}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        fontWeight: 700,
                        color: "#111827",
                      }}
                    >
                      <bdi>{q.total}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.payDays}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.dispatch}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.expiry}</bdi>
                    </td>
                    <td
                      style={{
                        padding: "14px 14px",
                        fontSize: 13,
                        color: "#374151",
                      }}
                    >
                      <bdi>{q.lastPoRate}</bdi>
                    </td>
                    <td style={{ padding: "14px 14px" }}>
                      <button
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#111827",
                          background: "#f3f4f6",
                          border: "1px solid #d1d5db",
                          borderRadius: 6,
                          padding: "6px 14px",
                          cursor: "pointer",
                          whiteSpace: "nowrap",
                          transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = "#e5e7eb";
                          e.currentTarget.style.borderColor = "#9ca3af";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#f3f4f6";
                          e.currentTarget.style.borderColor = "#d1d5db";
                        }}
                      >
                        {t("quotationRfq.generate.negotiate")}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {isModalOpen.isVendorNegotiateModal && (
          <VendorNegotiationModal setModalOpen={setModalOpen} />
        )}
        {isModalOpen.isGeneratePOModal && (
          <ConfirmationModal
            title={t("quotationRfq.generate.confirm.title")}
            description={
              <Trans
                t={t}
                i18nKey="quotationRfq.generate.confirm.description"
                values={{ approver: "Dr. K. Rao" }}
                components={{ b: <b />, bdi: <bdi />, br: <br /> }}
              />
            }
            confirmText={t("quotationRfq.generate.confirm.confirmText")}
            // onConfirm={handleGeneratePO}
            onClose={() =>
              setModalOpen((prev) => ({
                ...prev,
                isGeneratePOModal: false,
              }))
            }
            onConfirm={undefined} // loading={isGenerating}
          />
        )}
      </div>
    </>
  );
}
