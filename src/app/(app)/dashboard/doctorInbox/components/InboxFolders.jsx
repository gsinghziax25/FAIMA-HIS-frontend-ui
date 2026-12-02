"use client";

import {
  ArrowRightLeft,
  CalendarClock,
  CalendarX,
  FlaskConical,
  Forward,
  TriangleAlert,
} from "lucide-react";
import { useT } from "@/lib/i18n/useT";

export const FOLDERS = [
  { id: "results", icon: FlaskConical, countKey: "results" },
  { id: "critical", icon: TriangleAlert, countKey: "criticalAlerts", urgent: true },
  { id: "referrals", icon: Forward, countKey: "referrals" },
  { id: "handoffs", icon: ArrowRightLeft, countKey: "handoffs" },
  { id: "followUps", icon: CalendarClock, countKey: "followUps" },
  { id: "overdue", icon: CalendarX, countKey: "overdueFollowUps", urgent: true },
];

// Left-hand folder list (Epic In Basket style): one row per attention source
// with a pending-count badge; urgent folders turn red when non-empty.
export default function InboxFolders({
  folders = FOLDERS,
  selected,
  onSelect,
  summary,
}) {
  const t = useT("opd");

  return (
    <nav
      aria-label={t("doctorInbox.foldersLabel")}
      className="flex gap-2 overflow-x-auto rounded-lg border border-slate-200 bg-white p-2 shadow-sm lg:flex-col lg:overflow-visible"
    >
      {folders.map(({ id, icon: Icon, countKey, urgent }) => {
        const count = summary?.[countKey] ?? 0;
        const active = selected === id;
        const hot = urgent && count > 0;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelect(id)}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center justify-between gap-3 rounded-md px-3 py-2 text-sm transition lg:w-full ${
              active
                ? "bg-red-500 font-semibold text-white"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-2">
              <Icon
                size={16}
                className={hot && !active ? "text-red-600" : undefined}
              />
              <span className="whitespace-nowrap">
                {t(`doctorInbox.folders.${id}`)}
              </span>
            </span>
            {count > 0 ? (
              <span
                className={`min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-bold ${
                  hot
                    ? "bg-red-600 text-white"
                    : active
                    ? "bg-white text-slate-800"
                    : "bg-slate-200 text-slate-700"
                }`}
              >
                <bdi>{count}</bdi>
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}
