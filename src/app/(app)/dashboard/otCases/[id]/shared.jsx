"use client";

import i18n from "@/lib/i18n/config";
import { dateLocale, timeLocale } from "@/lib/i18n/format";

export const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
export const textareaClass = `${inputClass} min-h-20`;

export const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  // English keeps the browser default (as before); Arabic = Gregorian + Western digits.
  if (i18n.language !== "ar") return d.toLocaleString();
  return `${d.toLocaleDateString(dateLocale("ar"), { day: "2-digit", month: "short", year: "numeric" })} ${d.toLocaleTimeString(timeLocale("ar"), { hour: "2-digit", minute: "2-digit", hour12: true })}`;
};

export const toLocalInputValue = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const SectionCard = ({ title, children, headerExtra }) => (
  <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6">
    <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
      <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
      {headerExtra}
    </div>
    {children}
  </div>
);

export const Field = ({ label, children }) => (
  <div>
    <label className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:normal-case rtl:tracking-normal block mb-1">{label}</label>
    {children}
  </div>
);
