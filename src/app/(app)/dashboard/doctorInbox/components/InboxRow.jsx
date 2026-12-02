"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { patientChartHref, timeAgo } from "./inboxUtils";

const TONES = {
  critical: "border-s-red-600 bg-red-50/60",
  warning: "border-s-amber-500 bg-white",
  normal: "border-s-slate-300 bg-white",
  done: "border-s-green-500 bg-white",
};

// One inbox item: patient header (name / Arabic name / MRN), a body slot for
// the item-specific content, an age stamp and an action bar. Critical items
// get a red start-edge and tinted background, mirroring Epic In Basket's
// red-flagged results.
export default function InboxRow({
  tone = "normal",
  patientName,
  patientNameArabic,
  mrn,
  patientId,
  timestamp,
  timestampIsLocal = false,
  badges = null,
  children,
  actions = null,
}) {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const chartHref = patientChartHref(patientId);

  return (
    <li
      className={`rounded-lg border border-s-4 border-slate-200 p-3 shadow-sm ${
        TONES[tone] || TONES.normal
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-sm font-semibold text-slate-800">
              <bdi>{patientName || t("doctorInbox.unknownPatient")}</bdi>
            </span>
            {patientNameArabic ? (
              <span className="text-sm text-slate-500" dir="rtl">
                <bdi>{patientNameArabic}</bdi>
              </span>
            ) : null}
            {mrn ? (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
                {t("doctorInbox.mrn")} <bdi>{mrn}</bdi>
              </span>
            ) : null}
            {badges}
          </div>
        </div>
        {timestamp ? (
          <span className="shrink-0 text-xs text-slate-500">
            <bdi>{timeAgo(timestamp, lang, { local: timestampIsLocal })}</bdi>
          </span>
        ) : null}
      </div>

      <div className="mt-2 text-sm text-slate-700">{children}</div>

      {actions || chartHref ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {actions}
          {chartHref ? (
            <Link
              href={chartHref}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              <ExternalLink size={12} className="rtl:-scale-x-100" />
              {t("doctorInbox.actions.openChart")}
            </Link>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export function Badge({ children, tone = "slate" }) {
  const tones = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    red: "bg-red-100 text-red-700 border-red-200",
    amber: "bg-amber-100 text-amber-800 border-amber-200",
    green: "bg-green-100 text-green-700 border-green-200",
    blue: "bg-blue-100 text-blue-700 border-blue-200",
  };
  return (
    <span
      className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
        tones[tone] || tones.slate
      }`}
    >
      {children}
    </span>
  );
}

export function ActionButton({
  children,
  onClick,
  tone = "green",
  disabled = false,
}) {
  const tones = {
    green: "border-green-300 bg-green-50 text-green-700 hover:bg-green-100",
    red: "border-red-300 bg-red-50 text-red-700 hover:bg-red-100",
    blue: "border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
        tones[tone] || tones.green
      }`}
    >
      {children}
    </button>
  );
}
