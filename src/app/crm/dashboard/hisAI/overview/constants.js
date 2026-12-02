import {
  CalendarCheck,
  Clock3,
  Phone,
  PhoneIncoming,
  PhoneMissed,
  Target,
} from "lucide-react";

export const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-US");

export const formatPercent = (value, digits = 1) =>
  `${Number(value || 0).toFixed(digits)}%`;

// "3m 12s" / "45s"
export const formatCompactDuration = (seconds, t) => {
  const total = Math.max(0, Math.round(Number(seconds) || 0));
  const min = Math.floor(total / 60);
  const sec = total % 60;
  if (!min) return t("hisAIC.overview.duration.sec", { sec });
  return t("hisAIC.overview.duration.minSec", { min, sec });
};

export const cards = [
  {
    key: "total_calls",
    label: "Total Calls",
    icon: Phone,
    tone: "blue",
  },
  {
    key: "answered",
    label: "Answered Calls",
    icon: PhoneIncoming,
    tone: "green",
  },
  {
    key: "missed",
    label: "Missed Calls",
    icon: PhoneMissed,
    tone: "red",
  },
  {
    key: "appointments_booked",
    label: "Appointments Booked",
    icon: CalendarCheck,
    tone: "blue",
  },
  {
    key: "conversion_percentage",
    label: "Conversion Rate",
    icon: Target,
    tone: "primary",
    format: "percent",
  },
  {
    key: "avg_call_duration_seconds",
    label: "Avg Call Duration",
    icon: Clock3,
    tone: "violet",
    format: "duration",
  },
];

export const KPI_TONES = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  red: "bg-red-50 text-red-500",
  violet: "bg-violet-50 text-violet-600",
  amber: "bg-amber-50 text-amber-600",
  primary: "bg-primary/10 text-primary",
};
