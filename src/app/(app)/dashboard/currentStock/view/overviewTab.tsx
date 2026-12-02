"use client";

import React from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const DEFAULT_ITEM = {
  itemCode: "MED-0142",
  category: "Medicines",
  unit: "Strip",
  store: "Central Pharmacy",
  location: "Rack A-12",
  preferredVendor: "MediCore Pharmaceuticals",
  currentQty: "45 Strip",
  reservedQty: "12 Strip",
  reorderLevel: "250 Strip",
  minStock: "200",
  maxStock: "800",
  status: "Critical",
};

const STATUS_STYLES = {
  Critical: { bg: "#fee2e2", text: "#dc2626" },
  Low: { bg: "#fef3c7", text: "#b45309" },
  Normal: { bg: "#dcfce7", text: "#16a34a" },
  "In Stock": { bg: "#dcfce7", text: "#16a34a" },
};

function Field({ label, value }) {
  return (
    <div style={{ padding: "18px 22px" }}>
      <div
        style={{
          fontSize: 12.5,
          color: "#9ca3af",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 600,
          color: "#111827",
        }}
      >
        <bdi>{value}</bdi>
      </div>
    </div>
  );
}

function StatusField({ label, value }) {
  const t: any = useT("stock");
  const style = STATUS_STYLES[value] || { bg: "#f3f4f6", text: "#374151" };
  return (
    <div style={{ padding: "18px 22px" }}>
      <div
        style={{
          fontSize: 12.5,
          color: "#9ca3af",
          marginBottom: 6,
        }}
      >
        {label}
      </div>
      <span
        style={{
          display: "inline-block",
          fontSize: 12.5,
          fontWeight: 600,
          color: style.text,
          background: style.bg,
          padding: "3px 12px",
          borderRadius: 6,
        }}
      >
        {t(`currentStock.view.overview.status.${keySlug(value)}`, {
          defaultValue: value,
        })}
      </span>
    </div>
  );
}

export default function OverviewTab({ item = DEFAULT_ITEM }) {
  const t: any = useT("stock");
  const rows = [
    [
      { label: t("currentStock.view.overview.fields.itemCode"), value: item.itemCode },
      { label: t("currentStock.view.overview.fields.category"), value: item.category },
      { label: t("currentStock.view.overview.fields.unit"), value: item.unit },
      { label: t("currentStock.view.overview.fields.store"), value: item.store },
    ],
    [
      { label: t("currentStock.view.overview.fields.location"), value: item.location },
      { label: t("currentStock.view.overview.fields.preferredVendor"), value: item.preferredVendor },
      { label: t("currentStock.view.overview.fields.currentQty"), value: item.currentQty },
      { label: t("currentStock.view.overview.fields.reservedQty"), value: item.reservedQty },
    ],
    [
      { label: t("currentStock.view.overview.fields.reorderLevel"), value: item.reorderLevel },
      { label: t("currentStock.view.overview.fields.minStock"), value: item.minStock },
      { label: t("currentStock.view.overview.fields.maxStock"), value: item.maxStock },
      { label: t("currentStock.view.overview.fields.status"), value: item.status, isStatus: true },
    ],
  ];

  return (
    <div
      style={{
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        background: "#ffffff",
        borderRadius: 12,
        border: "1px solid #eef0f2",
        overflow: "hidden",
      }}
    >
      {rows.map((row, rowIdx) => (
        <div
          key={rowIdx}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            borderBottom:
              rowIdx === rows.length - 1 ? "none" : "1px solid #eef0f2",
          }}
        >
          {row.map((cell, colIdx) => (
            <div
              key={colIdx}
              style={{
                borderInlineEnd:
                  colIdx === row.length - 1 ? "none" : "1px solid #eef0f2",
              }}
            >
              {cell.isStatus ? (
                <StatusField label={cell.label} value={cell.value} />
              ) : (
                <Field label={cell.label} value={cell.value} />
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
