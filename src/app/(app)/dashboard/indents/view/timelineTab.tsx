import React from "react";
import { useT } from "@/lib/i18n/useT";

const getDefaultEvents = (t: any) => [
  {
    title: t("indentsB.timeline.events.created"),
    actor: "S. Khan",
    timestamp: "2026-05-12 · 09:42",
    status: "done",
  },
  {
    title: t("indentsB.timeline.events.approvedByHead"),
    actor: "Dr. K. Rao",
    timestamp: "2026-05-12 · 11:08",
    status: "done",
  },
  {
    title: t("indentsB.timeline.events.rfqSent", { count: 4 }),
    actor: t("indentsB.timeline.actors.purchase", { name: "Priya Anand" }),
    timestamp: "2026-05-13 · 10:15",
    status: "done",
  },
  {
    title: t("indentsB.timeline.events.quotationsReceived", {
      received: 3,
      total: 4,
    }),
    actor: "—",
    timestamp: "2026-05-15 · 14:30",
    status: "pending",
  },
  {
    title: t("indentsB.timeline.events.rateComparison"),
    actor: "—",
    timestamp: t("indentsB.timeline.pending"),
    status: "pending",
  },
  {
    title: t("indentsB.timeline.events.vendorSelection"),
    actor: "—",
    timestamp: t("indentsB.timeline.pending"),
    status: "pending",
  },
];

function TimelineDot({ status }) {
  const isDone = status === "done";
  return (
    <span
      style={{
        position: "relative",
        zIndex: 1,
        display: "inline-block",
        width: 14,
        height: 14,
        borderRadius: "50%",
        flexShrink: 0,
        marginTop: 3,
        background: isDone ? "#22c55e" : "#ffffff",
        border: isDone ? "none" : "2px solid #d1d5db",
        boxSizing: "border-box",
      }}
    />
  );
}

export default function TimelineTab({ thBase, events }: any) {
  const t = useT("stock");
  const timelineEvents = events ?? getDefaultEvents(t);
  return (
    <div
      style={{
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        background: "#ffffff",
        borderRadius: 12,
        padding: "28px 32px",
        maxWidth: 720,
        // ...(thBase || {}),
      }}
    >
      <div style={{ position: "relative" }}>
        {/* connecting line */}
        <div
          style={{
            position: "absolute",
            insetInlineStart: 6,
            top: 6,
            bottom: 6,
            width: 2,
            background: "#e5e7eb",
          }}
        />

        {timelineEvents.map((event, idx) => (
          <div
            key={idx}
            style={{
              display: "flex",
              gap: 16,
              paddingBottom: idx === timelineEvents.length - 1 ? 0 : 28,
            }}
          >
            <TimelineDot status={event.status} />
            <div>
              <div
                style={{
                  fontSize: 14.5,
                  fontWeight: 600,
                  color: "#111827",
                  lineHeight: 1.4,
                }}
              >
                {event.title}
              </div>
              <div
                style={{
                  fontSize: 12.5,
                  color: "#9ca3af",
                  marginTop: 2,
                }}
              >
                <bdi>{event.actor}</bdi>
                {event.actor !== "—" ? " · " : "· "}
                <bdi>{event.timestamp}</bdi>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
