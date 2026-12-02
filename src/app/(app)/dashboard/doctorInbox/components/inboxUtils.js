import { dateLocale } from "@/lib/i18n/format";

// API timestamps without a zone are UTC (same rule as lib/i18n/format.js).
export function parseUtc(value) {
  if (!value) return null;
  const s = String(value);
  const normalized = /(?:Z|[+-]\d{2}:\d{2})$/i.test(s) ? s : `${s}Z`;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

// "2 hours ago" / "قبل ساعتين" — Intl does the wording, no hard-coded English.
export function timeAgo(value, lang = "en", { local = false } = {}) {
  const d = local ? (value ? new Date(value) : null) : parseUtc(value);
  if (!d || Number.isNaN(d.getTime())) return "";
  const rtf = new Intl.RelativeTimeFormat(dateLocale(lang), {
    numeric: "auto",
    style: "short",
  });
  const diffSec = Math.round((d.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 60) return rtf.format(0, "second");
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diffSec / 86400), "day");
  return rtf.format(Math.round(diffSec / (86400 * 30)), "month");
}

export const unwrapList = (response) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

export const patientChartHref = (patientId) =>
  patientId ? `/dashboard/patientChart?patientId=${patientId}` : null;

// Local midnight today (follow-up dates are local calendar dates).
export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
