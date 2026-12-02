"use client";

import { useTranslation } from "react-i18next";

// Dates and times are always Gregorian with Western digits, in both languages: clinical
// records, MRNs and invoices are cross-referenced by those digits, and Hijri / Arabic-Indic
// numerals would make the same encounter read differently on two screens. Only month names
// and AM/PM markers follow the UI language.
const LOCALES = {
  en: "en-GB",
  ar: "ar-SA-u-ca-gregory-nu-latn",
};

export const dateLocale = (lang) => LOCALES[lang] || LOCALES.en;

// English clocks keep the app's existing "08:30 AM" style (en-GB would give "am"/"pm").
export const timeLocale = (lang) => (lang === "ar" ? LOCALES.ar : "en-US");

export const EMPTY_VALUE = "—";

// 05 Oct 2026  /  05 أكتوبر 2026
export function formatDateShort(iso, lang = "en") {
  if (!iso) return EMPTY_VALUE;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return EMPTY_VALUE;
  return d.toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// 10:30 AM  /  10:30 ص. Timestamps without a zone are treated as UTC, matching the API.
export function formatTime12(date, lang = "en") {
  if (!date) return "-";
  const normalized = /(?:Z|[+-]\d{2}:\d{2})$/i.test(date) ? date : `${date}Z`;
  return new Intl.DateTimeFormat(timeLocale(lang), {
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(normalized));
}

// Component-side helper: formatters already bound to the current UI language.
export function useLocaleFormat() {
  const { i18n } = useTranslation();
  const lang = i18n.language;
  return {
    lang,
    date: (iso) => formatDateShort(iso, lang),
    time: (iso) => formatTime12(iso, lang),
  };
}
