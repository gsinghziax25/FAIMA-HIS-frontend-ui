import React from "react";

/**
 * AuditHistory
 *
 * List of audit log entries, each in its own bordered card: a red
 * dot marker, bold change description, and a muted date · actor line.
 */

const DEFAULT_ENTRIES = [
  {
    description: "Reorder level updated: 200 → 250",
    timestamp: "2026-06-28",
    actor: "Priya Anand",
  },
  {
    description: "Preferred vendor changed to MediCore",
    timestamp: "2026-06-15",
    actor: "Admin",
  },
  {
    description: "Item unit renamed Strip → Strip (10)",
    timestamp: "2026-05-30",
    actor: "S. Iyer",
  },
  {
    description: "Batch expired: OLD-2201 · 40 units disposed",
    timestamp: "2026-04-12",
    actor: "System",
  },
];

function AuditRow({ entry }) {
  return (
    <div
      style={{
        display: "flex",
        gap: 10,
        alignItems: "flex-start",
        background: "#ffffff",
        border: "1px solid #eef0f2",
        borderRadius: 10,
        padding: "14px 18px",
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: "#ef4444",
          flexShrink: 0,
          marginTop: 6,
        }}
      />
      <div>
        <div style={{ fontSize: 13.5, fontWeight: 600, color: "#111827" }}>
          {entry.description}
        </div>
        <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 4 }}>
          <bdi>{entry.timestamp}</bdi> · {entry.actor}
        </div>
      </div>
    </div>
  );
}

export default function AuditHistory({ entries = DEFAULT_ENTRIES }) {
  return (
    <div
      style={{
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      {entries.map((entry, idx) => (
        <AuditRow key={idx} entry={entry} />
      ))}
    </div>
  );
}
