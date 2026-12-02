"use client";

import React from "react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Shared by the BillingPanel sections and the Missing-charges panel, so every
// charge source renders its unbilled charges the same way.

export const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
export const labelClass = "block text-xs font-medium text-gray-700 mb-1";

export const asList = (r) => r?.data ?? (Array.isArray(r) ? r : []);

export { formatAmount, formatMoney } from "@/lib/billing/currency";

// Charges are shown grouped by the encounter they belong to, so an inpatient's
// admission (or an ED visit) is billed together — charges post to the
// encounter's account in Epic/Cerner, not as loose line items.
export const SOURCE_STYLES = {
  IPD: "bg-purple-50 text-purple-700 border-purple-200",
  ED: "bg-red-50 text-red-700 border-red-200",
  OPD: "bg-blue-50 text-blue-700 border-blue-200",
  WalkIn: "bg-gray-50 text-gray-600 border-gray-200",
};
export const SOURCE_LABELS = { IPD: "Inpatient", ED: "Emergency", OPD: "Outpatient", WalkIn: "Walk-in" }; // English fallbacks; shown via t(`labBilling.source.*`)
export const SOURCE_ORDER = { IPD: 0, ED: 1, OPD: 2, WalkIn: 3 };

export const groupByEncounter = (list) => {
  const groups = new Map();
  list.forEach((item) => {
    const s = item.source || { sourceType: "WalkIn" };
    const key = `${s.sourceType}|${s.encounterId || "none"}`;
    if (!groups.has(key)) groups.set(key, { key, source: s, items: [] });
    groups.get(key).items.push(item);
  });
  return Array.from(groups.values()).sort(
    (a, b) => (SOURCE_ORDER[a.source.sourceType] ?? 9) - (SOURCE_ORDER[b.source.sourceType] ?? 9)
  );
};

// Header strip of one encounter group: select-all checkbox (billing staff only),
// encounter type badge, encounter number, location and charge count.
export function EncounterGroupHeader({ source, count, allSelected, disabled, onToggle, selectable = true, compact = false }) {
  const t = useT("lab");
  const s = source;
  return (
    <div className={`flex items-center gap-3 border-b border-gray-100 bg-gray-50 px-3.5 ${compact ? "py-1" : "py-2"}`}>
      {selectable && (
        <input
          type="checkbox"
          disabled={disabled}
          checked={allSelected}
          onChange={onToggle}
          title={t("labBilling.selectGroupTitle")}
          className="h-4 w-4 accent-[#ED1B24]"
        />
      )}
      <span
        className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
          SOURCE_STYLES[s.sourceType] || SOURCE_STYLES.WalkIn
        }`}
      >
        {t(`labBilling.source.${keySlug(s.sourceType)}`, {
          defaultValue: SOURCE_LABELS[s.sourceType] || s.sourceType,
        })}
      </span>
      {s.sourceNumber && (
        <span className="text-xs font-medium text-gray-700">
          <bdi>{s.sourceNumber}</bdi>
        </span>
      )}
      {s.location && <span className="text-xs text-gray-500">{s.location}</span>}
      <span className="ms-auto text-xs text-gray-400">{t("labBilling.chargeCount", { count })}</span>
    </div>
  );
}
