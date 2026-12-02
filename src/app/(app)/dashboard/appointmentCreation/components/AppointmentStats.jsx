"use client";

import { useMemo } from "react";
import {
  CalendarDays,
  CalendarCheck,
  Clock,
  Hourglass,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { useGetAllAppointmentsWithDetailsQuery } from "@/features/api/appointmentApi";
import StatCard from "./StatCard";

// status codes from STATUS_MAP
const S = { SCHEDULED: 1, CONFIRMED: 2, CHECKED_IN: 3, IN_PROGRESS: 4, COMPLETED: 5, CANCELLED: 6, RESCHEDULED: 7 };

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

export default function AppointmentStats({ t, activeTab, onSelectTab }) {
  // Today's appointments only. Large page size so counts aren't limited by pagination.
  const { data, isLoading } = useGetAllAppointmentsWithDetailsQuery(
    { PageNumber: 1, PageSize: 1000, TodayOnly: true, UpcomingOnly: false },
    { pollingInterval: 60_000, refetchOnFocus: true }
  );

  const stats = useMemo(() => {
    const list = data?.data ?? data ?? [];
    const count = (...codes) => list.filter((a) => codes.includes(a.status)).length;
    const total = data?.totalRecords ?? list.length;

    return {
      total,
      checkedIn: count(S.CHECKED_IN),
      inProgress: count(S.IN_PROGRESS),
      waiting: count(S.SCHEDULED, S.CONFIRMED, S.RESCHEDULED),
      cancelled: count(S.CANCELLED),
      completed: count(S.COMPLETED),
    };
  }, [data]);

  const ofToday = (n) => t("list.stats.ofToday", { percent: pct(n, stats.total) });

  const cards = [
    { key: "total",      tone: "blue",  icon: CalendarDays,  value: stats.total,      caption: t("list.stats.today"), tab: "today" },
    { key: "checkedIn",  tone: "green", icon: CalendarCheck, value: stats.checkedIn },
    { key: "inProgress", tone: "sky",   icon: Clock,         value: stats.inProgress },
    { key: "waiting",    tone: "amber", icon: Hourglass,     value: stats.waiting },
    { key: "cancelled",  tone: "red",   icon: XCircle,       value: stats.cancelled,  tab: "cancelled" },
    { key: "completed",  tone: "slate", icon: CheckCircle2,  value: stats.completed,  tab: "completed" },
  ];

  return (
    <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {cards.map((c) => (
        <StatCard
          key={c.key}
          label={t(`list.stats.${c.key}`)}
          value={c.value}
          caption={c.caption ?? ofToday(c.value)}
          percent={c.key === "total" ? undefined : pct(c.value, stats.total)}
          icon={c.icon}
          tone={c.tone}
          loading={isLoading}
          active={c.tab && activeTab === c.tab}
          onClick={c.tab ? () => onSelectTab?.(c.tab) : undefined}
        />
      ))}
    </div>
  );
}