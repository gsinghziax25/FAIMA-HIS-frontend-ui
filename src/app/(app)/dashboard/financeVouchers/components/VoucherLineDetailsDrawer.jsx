"use client";

import React, { useState } from "react";
import { Trans } from "react-i18next";
import Select from "@/components/ui/Select";
import { useT } from "@/lib/i18n/useT";
import { FiPlus, FiTrash2, FiX } from "react-icons/fi";
import { PiBankBold, PiChartBarBold, PiCoinsBold, PiFileTextBold, PiPercentBold, PiTagBold } from "react-icons/pi";
import { useBudgetPositionQuery } from "@/features/api/financeBudgetApi";

const sum = (rows) => rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);

// `label` is a key under financeVouchersA.drawer.tabs — resolved with t() at render time.
const BASE_TABS = [
  { key: "costCentre", label: "costCentre", icon: PiChartBarBold },
  { key: "analysisCode", label: "analysisCode", icon: PiFileTextBold },
  { key: "cashAllocation", label: "cashAllocation", icon: PiCoinsBold },
  { key: "cheque", label: "cheque", icon: PiBankBold },
  { key: "vat", label: "vat", icon: PiPercentBold },
];

const idKeyFor = (kind) => (kind === "costCentre" ? "costCentreId" : kind === "analysisCode" ? "analysisCodeId" : "cashAllocationCodeId");

const tabCount = (line, kind) => {
  if (kind === "costCentre") return line.costCentreSplits.length || (line.costCentreId ? 1 : 0);
  if (kind === "analysisCode") return line.analysisCodeSplits.length || (line.analysisCodeId ? 1 : 0);
  if (kind === "cashAllocation") return line.cashAllocationSplits.length;
  if (kind === "otherDimensions") return line.dimensions?.length || 0;
  if (kind === "vat") return line.vatMasterId ? 1 : 0;
  return line.cheques.length;
};

// A single side panel covering every breakup dimension for one line, tabbed instead of one
// modal per dimension — this is the shape enterprise ledger screens (NetSuite/SAP/Oracle
// Financials line-item drawers) actually use: open the line once, move between its
// dimensions without closing and reopening a dialog each time.
const VoucherLineDetailsDrawer = ({
  line, onChange, onClose,
  costCentreOptions, analysisCodeOptions, cashAllocationOptions,
  extraDimensionTypes = [], extraDimensionValueOptionsByType = {},
  vatOptions = [], vatRateById = {},
  accountLabel, voucherDate,
}) => {
  const t = useT("finance");
  const [tab, setTab] = useState("costCentre");
  const amount = Number(line.amount) || 0;

  // Any Finance-native dimension type beyond the three legacy ones gets one combined "Other"
  // tab rather than one tab each — these are always single-value-per-line (no split UI), so a
  // stacked list of selects is all the screen real estate they need.
  // VAT belongs on the line that IS the tax — the one posting to the VAT account — not on the
  // goods line it was computed from. That mirrors the backend rule exactly (VoucherService rejects
  // a VAT code on any other account), so the drawer states it plainly rather than letting someone
  // tag the wrong line and only find out on save.
  const VatTab = () => {
    const rate = line.vatMasterId ? Number(vatRateById[line.vatMasterId] ?? 0) : 0;
    const base = Number(line.taxBaseAmount) || 0;
    const expected = Math.round(base * rate) / 100;
    const declared = Number(line.amount) || 0;
    const drift = line.vatMasterId && base > 0 ? Math.abs(expected - declared) : 0;

    return (
      <div className="space-y-3">
        <p className="text-xs text-gray-500">
          {t("financeVouchersA.drawer.vat.note")}
        </p>

        <div>
          <label className="text-xs text-gray-600">{t("financeVouchersA.drawer.vat.code")}</label>
          <Select
            value={line.vatMasterId || ""}
            onChange={(val) => onChange({ vatMasterId: val, ...(val ? {} : { taxBaseAmount: "" }) })}
            options={[{ label: t("financeVouchersA.drawer.none"), value: "" }, ...vatOptions]}
            placeholder={t("financeVouchersA.drawer.vat.noVat")}
          />
        </div>

        {line.vatMasterId && (
          <>
            <div>
              <label className="text-xs text-gray-600">{t("financeVouchersA.drawer.vat.taxableBase")}</label>
              <input
                type="number"
                step="any"
                value={line.taxBaseAmount ?? ""}
                onChange={(e) => onChange({ taxBaseAmount: e.target.value })}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none tabular-nums"
              />
            </div>

            <div className="text-xs text-gray-500 border border-gray-200 rounded-md px-3 py-2">
              <div className="flex justify-between">
                <span>{t("financeVouchersA.drawer.vat.rate")}</span>
                <span className="tabular-nums"><bdi>{rate}%</bdi></span>
              </div>
              <div className="flex justify-between">
                <span>{t("financeVouchersA.drawer.vat.expected")}</span>
                <span className="tabular-nums"><bdi>{expected.toFixed(2)}</bdi></span>
              </div>
              <div className="flex justify-between">
                <span>{t("financeVouchersA.drawer.vat.thisLineAmount")}</span>
                <span className="tabular-nums"><bdi>{declared.toFixed(2)}</bdi></span>
              </div>
              {drift > 0.009 && (
                <div className="mt-1 text-amber-600">
                  <Trans
                    t={t}
                    i18nKey="financeVouchersA.drawer.vat.drift"
                    values={{ drift: drift.toFixed(2) }}
                    components={{ bdi: <bdi /> }}
                  />
                </div>
              )}
            </div>
          </>
        )}
      </div>
    );
  };

  const TABS = extraDimensionTypes.length > 0
    ? [...BASE_TABS, { key: "otherDimensions", label: "other", icon: PiTagBold }]
    : BASE_TABS;

  // Budget control hint. Shown in the header rather than as its own tab because it is a fact about
  // the line as a whole, and the point is to see the limit *while* keying — finding out at submit
  // that the voucher is refused means redoing work. Skipped entirely for a line with no account or
  // no amount, and the API returns nothing for accounts that aren't controlled, which is most of
  // them — so this stays invisible unless it has something to say.
  //
  // voucherDate is optional: the header date lives inside the form component's own state, and
  // lifting it out just to date this hint isn't worth the churn. Left undefined the API assumes
  // today, which is the right period for essentially every voucher being keyed. It only matters for
  // a Cumulative rule on a back-dated voucher, and the authoritative check at submit uses the real
  // date either way — so the worst case is an advisory figure being a month out, never a wrong
  // decision.
  const BudgetHint = () => {
    const { data } = useBudgetPositionQuery(
      { accountId: line.accountId, voucherDate, pendingAmount: amount },
      { skip: !line.accountId || amount <= 0 },
    );
    const position = data?.data;
    if (!position?.hasApprovedBudget) return null;

    const blocked = position.isOverBudget && position.mode === "Block";
    const tone = !position.isOverBudget
      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
      : blocked
        ? "bg-red-50 text-red-800 border-red-200"
        : "bg-amber-50 text-amber-800 border-amber-200";

    const money = (v) => Number(v || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    return (
      <div className={`mx-4 mt-3 border rounded-md px-3 py-2 text-xs ${tone}`}>
        <div className="flex justify-between font-medium">
          <span>
            {t("financeVouchersA.drawer.budget.title")}{" "}
            {position.basis === "Cumulative"
              ? t("financeVouchersA.drawer.budget.yearToDate")
              : t("financeVouchersA.drawer.budget.wholeYear")}
          </span>
          <span className="tabular-nums"><bdi>{money(position.allowedAmount)}</bdi></span>
        </div>
        <div className="flex justify-between mt-0.5 opacity-80">
          <span>{t("financeVouchersA.drawer.budget.alreadySpent")}</span>
          <span className="tabular-nums"><bdi>{money(position.actualAmount)}</bdi></span>
        </div>
        {position.isOverBudget ? (
          <div className="mt-1 font-medium">
            <Trans
              t={t}
              i18nKey="financeVouchersA.drawer.budget.over"
              values={{ amount: money(position.excessAmount) }}
              components={{ bdi: <bdi /> }}
            />{" "}
            {blocked ? t("financeVouchersA.drawer.budget.refused") : t("financeVouchersA.drawer.budget.recorded")}
          </div>
        ) : (
          <div className="flex justify-between mt-0.5 opacity-80">
            <span>{t("financeVouchersA.drawer.budget.leftAfter")}</span>
            <span className="tabular-nums"><bdi>{money(position.remainingAmount - amount)}</bdi></span>
          </div>
        )}
      </div>
    );
  };

  const BreakupTab = ({ kind, options }) => {
    const idKey = idKeyFor(kind);
    const allowSingle = kind === "costCentre" || kind === "analysisCode";
    const singleValue = kind === "costCentre" ? line.costCentreId : kind === "analysisCode" ? line.analysisCodeId : null;
    const splitsKey = kind === "costCentre" ? "costCentreSplits" : kind === "analysisCode" ? "analysisCodeSplits" : "cashAllocationSplits";
    const splits = line[splitsKey];
    const [useSplit, setUseSplit] = useState(!allowSingle || splits.length > 0);

    const setSingle = (val) => {
      if (kind === "costCentre") onChange({ costCentreId: val, costCentreSplits: [] });
      else if (kind === "analysisCode") onChange({ analysisCodeId: val, analysisCodeSplits: [] });
    };
    const setSplits = (rows) => {
      const patch = { [splitsKey]: rows };
      if (kind === "costCentre") patch.costCentreId = "";
      if (kind === "analysisCode") patch.analysisCodeId = "";
      onChange(patch);
    };

    const updateRow = (i, p) => setSplits(splits.map((r, idx) => (idx === i ? { ...r, ...p } : r)));
    const addRow = () => setSplits([...splits, { [idKey]: "", amount: "" }]);
    const removeRow = (i) => setSplits(splits.filter((_, idx) => idx !== i));

    const total = sum(splits);
    const matches = total === amount;

    return (
      <div className="space-y-3">
        {allowSingle && (
          <div className="flex gap-1.5 border-b border-gray-200 pb-3">
            <button
              type="button"
              onClick={() => { setUseSplit(false); setSplits([]); }}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${!useSplit ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {t("financeVouchersA.drawer.breakup.single")}
            </button>
            <button
              type="button"
              onClick={() => { setUseSplit(true); if (splits.length === 0) setSplits([{ [idKey]: "", amount: "" }]); }}
              className={`px-2.5 py-1 rounded text-xs font-medium transition ${useSplit ? "bg-gray-900 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              {t("financeVouchersA.drawer.breakup.split")}
            </button>
          </div>
        )}

        {allowSingle && !useSplit ? (
          <Select options={[{ label: t("financeVouchersA.drawer.none"), value: "" }, ...options]} value={singleValue} onChange={setSingle} placeholder={t("common.select")} />
        ) : (
          <div className="space-y-2">
            {(kind === "cheque" ? line.cheques : splits).length === 0 && kind !== "cheque" && (
              <button type="button" onClick={addRow} className="text-xs text-primary hover:underline">{t("financeVouchersA.drawer.breakup.addRow")}</button>
            )}
            {kind !== "cheque" &&
              splits.map((row, i) => (
                <div key={i} className="flex items-center gap-1.5">
                  <div className="flex-1 min-w-0">
                    <Select options={options} value={row[idKey]} onChange={(val) => updateRow(i, { [idKey]: val })} placeholder={t("common.select")} />
                  </div>
                  <input
                    type="number"
                    step="any"
                    value={row.amount}
                    onChange={(e) => updateRow(i, { amount: e.target.value })}
                    className="w-24 px-2 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
                    placeholder="0.00"
                  />
                  <button type="button" onClick={() => removeRow(i)} className="text-red-500 hover:text-red-700 shrink-0" title={t("common.remove")} aria-label={t("common.remove")}>
                    <FiTrash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            {kind !== "cheque" && splits.length > 0 && (
              <button type="button" onClick={addRow} className="text-xs text-primary hover:underline">{t("financeVouchersA.drawer.breakup.addRow")}</button>
            )}
            {kind !== "cheque" && (
              <div className="flex justify-end">
                <span className={`text-xs font-medium ${matches ? "text-emerald-600" : "text-red-500"}`}>
                  <bdi>{total.toLocaleString("en-US", { minimumFractionDigits: 2 })} / {amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</bdi>
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const OtherDimensionsTab = () => {
    const dims = line.dimensions || [];
    const getValue = (dimensionTypeId) => dims.find((d) => d.dimensionTypeId === dimensionTypeId)?.valueId || "";
    const setValue = (dimensionTypeId, valueId) => {
      const rest = dims.filter((d) => d.dimensionTypeId !== dimensionTypeId);
      onChange({ dimensions: valueId ? [...rest, { dimensionTypeId, valueId }] : rest });
    };

    return (
      <div className="space-y-3">
        {extraDimensionTypes.map((dt) => (
          <div key={dt.id}>
            <label className="block text-xs font-medium text-gray-500 mb-1">{dt.name}</label>
            <Select
              options={[{ label: t("financeVouchersA.drawer.none"), value: "" }, ...(extraDimensionValueOptionsByType[dt.id] || [])]}
              value={getValue(dt.id)}
              onChange={(val) => setValue(dt.id, val)}
              placeholder={t("common.select")}
            />
          </div>
        ))}
      </div>
    );
  };

  const ChequeTab = () => {
    const cheques = line.cheques;
    const updateRow = (i, p) => onChange({ cheques: cheques.map((r, idx) => (idx === i ? { ...r, ...p } : r)) });
    const addRow = () => onChange({ cheques: [...cheques, { instrumentType: "Cheque", instrumentNumber: "", instrumentDate: "", drawnOnBank: "", amount: "" }] });
    const removeRow = (i) => onChange({ cheques: cheques.filter((_, idx) => idx !== i) });
    const total = sum(cheques);
    const matches = total === amount;

    return (
      <div className="space-y-2">
        {cheques.map((c, i) => (
          <div key={i} className="rounded-md border border-gray-200 p-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <input type="text" value={c.instrumentType} onChange={(e) => updateRow(i, { instrumentType: e.target.value })} placeholder={t("financeVouchersA.drawer.cheque.type")} className="px-2 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary" />
              <input type="text" value={c.instrumentNumber} onChange={(e) => updateRow(i, { instrumentNumber: e.target.value })} placeholder={t("financeVouchersA.drawer.cheque.number")} className="px-2 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary" />
              <input type="date" value={c.instrumentDate} onChange={(e) => updateRow(i, { instrumentDate: e.target.value })} className="px-2 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary" />
              <input type="text" value={c.drawnOnBank} onChange={(e) => updateRow(i, { drawnOnBank: e.target.value })} placeholder={t("financeVouchersA.drawer.cheque.drawnOnBank")} className="px-2 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary" />
            </div>
            <div className="flex items-center gap-2">
              <input type="number" step="any" value={c.amount} onChange={(e) => updateRow(i, { amount: e.target.value })} placeholder="0.00" className="flex-1 px-2 py-1.5 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary" />
              <button type="button" onClick={() => removeRow(i)} className="text-red-500 hover:text-red-700 shrink-0" title={t("common.remove")} aria-label={t("common.remove")}>
                <FiTrash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
        <button type="button" onClick={addRow} className="text-xs text-primary hover:underline">{t("financeVouchersA.drawer.cheque.addCheque")}</button>
        <div className="flex justify-end">
          <span className={`text-xs font-medium ${matches ? "text-emerald-600" : "text-red-500"}`}>
            <bdi>{total.toLocaleString("en-US", { minimumFractionDigits: 2 })} / {amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</bdi>
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100000] flex justify-end bg-black/30" onClick={onClose}>
      <div className="w-full max-w-sm h-full bg-white shadow-2xl flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 shrink-0">
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">{accountLabel || t("financeVouchersA.drawer.lineDetails")}</div>
            <div className="text-xs text-gray-500">{t("financeVouchersA.drawer.amount")} <bdi>{amount.toLocaleString("en-US", { minimumFractionDigits: 2 })}</bdi></div>
          </div>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600 shrink-0" title={t("common.close")} aria-label={t("common.close")}>
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <BudgetHint />

        <div className="flex border-b border-gray-200 shrink-0 mt-3">
          {TABS.map(({ key, label, icon: Icon }) => {
            const count = tabCount(line, key);
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`flex-1 flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium border-b-2 transition ${
                  tab === key ? "border-primary text-primary" : "border-transparent text-gray-400 hover:text-gray-600"
                }`}
              >
                <span className="relative">
                  <Icon className="w-4 h-4" />
                  {count > 0 && (
                    <span className="absolute -top-1 -end-2 bg-primary text-white text-[9px] rounded-full w-3.5 h-3.5 flex items-center justify-center">{count}</span>
                  )}
                </span>
                {t(`financeVouchersA.drawer.tabs.${label}`)}
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {tab === "costCentre" && <BreakupTab kind="costCentre" options={costCentreOptions} />}
          {tab === "analysisCode" && <BreakupTab kind="analysisCode" options={analysisCodeOptions} />}
          {tab === "cashAllocation" && <BreakupTab kind="cashAllocation" options={cashAllocationOptions} />}
          {tab === "otherDimensions" && <OtherDimensionsTab />}
          {tab === "vat" && <VatTab />}
          {tab === "cheque" && <ChequeTab />}
        </div>

        <div className="p-4 border-t border-gray-200 shrink-0">
          <button type="button" onClick={onClose} className="w-full py-2 rounded-md bg-primary text-white text-sm font-medium hover:bg-primary/90 transition">
            {t("financeVouchersA.drawer.done")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoucherLineDetailsDrawer;
