"use client";

import React from "react";

import i18n from "@/lib/i18n/config";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale } from "@/lib/i18n/format";

export const inputSectionClass =
  "bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6";

export const SectionCard = ({ icon, title, children }) => (
  <div className={inputSectionClass}>
    <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2 mb-3">
      {icon}
      {title}
    </h2>

    {children}
  </div>
);

export const Badge = ({ children, styles }) => (
  <span
    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles}`}
  >
    {children}
  </span>
);

export const STATUS_STYLES = {
  Admitted: "bg-green-50 text-green-700 border-green-200",
  Discharged: "bg-gray-100 text-gray-600 border-gray-300",
  Active: "bg-green-50 text-green-700 border-green-200",
  Discontinued: "bg-red-50 text-red-700 border-red-200",
  Completed: "bg-gray-100 text-gray-600 border-gray-300",
};

export const StatusBadge = ({ status }) => {
  const t = useT("chart");

  return (
    <Badge
      styles={
        STATUS_STYLES[status] ||
        "bg-gray-100 text-gray-600 border-gray-300"
      }
    >
      {status
        ? t(`encShared.status.${keySlug(status)}`, { defaultValue: status })
        : "-"}
    </Badge>
  );
};

export const NEWS_RISK_STYLES = {
  Low: "bg-green-50 text-green-700 border-green-300",
  "Low-Medium": "bg-yellow-50 text-yellow-700 border-yellow-300",
  Medium: "bg-orange-50 text-orange-700 border-orange-300",
  High: "bg-red-50 text-red-700 border-red-300",
};

export const NewsScoreBadge = ({ score, riskLevel }) => {
  const t = useT("chart");

  const hasScore =
    score !== null &&
    score !== undefined &&
    riskLevel;

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold whitespace-nowrap px-2.5 py-0.5 text-xs gap-1 ${
        hasScore
          ? NEWS_RISK_STYLES[riskLevel] ||
            "bg-gray-100 text-gray-600 border-gray-300"
          : "bg-gray-100 text-gray-500 border-gray-300"
      }`}
    >
      {hasScore ? (
        <>
          <span className="font-bold">{score}</span>
          <span>
            {t(`encShared.newsRisk.${keySlug(riskLevel)}`, {
              defaultValue: riskLevel,
            })}
          </span>
        </>
      ) : (
        t("encShared.notCalculated")
      )}
    </span>
  );
};

// Plain (non-hook) helpers: callers keep the one-argument signature, the UI
// language is read from the global i18n instance at render time. Gregorian
// calendar + Western digits in both languages; local-time semantics as before.
export const formatDateTime = (value) => {
  if (!value) return "-";

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return "-";

  const lang = i18n.language;

  const datePart = d.toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const timePart = d.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  return `${datePart}, ${timePart}`;
};

export const formatDate = (value) => {
  if (!value) return "-";

  const d = new Date(value);

  if (Number.isNaN(d.getTime())) return "-";

  return d.toLocaleDateString(dateLocale(i18n.language), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const DocField = ({ label, value }) =>
  value ? (
    <div>
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:normal-case rtl:tracking-normal">
        {label}
      </p>

      <p className="text-sm text-gray-800 whitespace-pre-wrap mt-0.5">
        {value}
      </p>
    </div>
  ) : null;

export const EmptyNote = ({ children }) => (
  <p className="text-sm text-gray-400">{children}</p>
);