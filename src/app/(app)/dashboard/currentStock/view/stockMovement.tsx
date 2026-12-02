"use client";

import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const DEFAULT_MOVEMENTS = [
  {
    timestamp: "2026-06-28 · 10:24",
    type: "IN",
    description: "GRN-2026-0341",
    qtyChange: 120,
    actor: "R. Kumar",
  },
  {
    timestamp: "2026-06-25 · 15:12",
    type: "OUT",
    description: "Issue to ICU",
    qtyChange: -18,
    actor: "S. Menon",
  },
  {
    timestamp: "2026-06-22 · 09:48",
    type: "TRANSFER",
    description: "to OT Store",
    qtyChange: -40,
    actor: "Priya Anand",
  },
  {
    timestamp: "2026-06-18 · 14:30",
    type: "ADJUSTMENT",
    description: "Physical Count",
    qtyChange: -3,
    actor: "Auditor",
  },
];

function MovementRow({ movement, isLast }) {
  const t: any = useT("stock");
  const isPositive = movement.qtyChange > 0;
  const sign = isPositive ? "+" : "";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        padding: "16px 20px",
        borderBottom: isLast ? "none" : "1px solid #eef0f2",
      }}
    >
      <div style={{ flex: "0 0 150px", fontSize: 13, color: "#9ca3af" }}>
        <bdi>{movement.timestamp}</bdi>
      </div>
      <div
        style={{ flex: 1, fontSize: 13.5, fontWeight: 600, color: "#111827" }}
      >
        {t(`currentStock.view.movement.types.${keySlug(movement.type)}`, {
          defaultValue: movement.type,
        })}{" "}
        · {movement.description}
      </div>
      <div
        style={{
          flex: "0 0 80px",
          textAlign: "end",
          fontSize: 13.5,
          fontWeight: 600,
          color: isPositive ? "#16a34a" : "#dc2626",
        }}
      >
        <bdi>
          {sign}
          {movement.qtyChange}
        </bdi>
      </div>
      <div
        style={{
          flex: "0 0 140px",
          textAlign: "end",
          fontSize: 13,
          color: "#9ca3af",
        }}
      >
        {movement.actor}
      </div>
    </div>
  );
}

export default function StockMovement({ movements = DEFAULT_MOVEMENTS }) {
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
      {movements.map((movement, idx) => (
        <MovementRow
          key={idx}
          movement={movement}
          isLast={idx === movements.length - 1}
        />
      ))}
    </div>
  );
}
