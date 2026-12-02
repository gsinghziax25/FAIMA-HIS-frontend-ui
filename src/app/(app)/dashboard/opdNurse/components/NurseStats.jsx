"use client";

import { Users, Hourglass, DoorOpen, PauseCircle, Stethoscope, CheckCircle2 } from "lucide-react";
import StatCard from "../../appointmentCreation/components/StatCard";

// TODO: replace with nurse-station stats API response (same shape)
const STATIC_STATS = {
  total: 76,
  waiting: 12,
  inRoom: 6,
  onHold: 3,
  inConsultation: 5,
  completed: 22,
};

const pct = (n, total) => (total ? Math.round((n / total) * 100) : 0);

export default function NurseStats({ t, stats = STATIC_STATS, loading = false }) {
  const cards = [
    { key: "total",          tone: "blue",  icon: Users,        value: stats.total },
    { key: "waiting",        tone: "amber", icon: Hourglass,    value: stats.waiting },
    { key: "inRoom",         tone: "sky",   icon: DoorOpen,     value: stats.inRoom },
    { key: "onHold",         tone: "red",   icon: PauseCircle,  value: stats.onHold },
    { key: "inConsultation", tone: "green", icon: Stethoscope,  value: stats.inConsultation },
    { key: "completed",      tone: "slate", icon: CheckCircle2, value: stats.completed },
  ];

  return (
    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
      {cards.map((c) => (
        <StatCard
          key={c.key}
          label={t(`nurseList.stats.${c.key}`)}
          value={c.value}
          caption={
            c.key === "total"
              ? t("nurseList.stats.today")
              : t("nurseList.stats.ofToday", { percent: pct(c.value, stats.total) })
          }
          percent={c.key === "total" ? undefined : pct(c.value, stats.total)}
          icon={c.icon}
          tone={c.tone}
          loading={loading}
        />
      ))}
    </div>
  );
}