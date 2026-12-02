"use client";

import React, { useCallback, useMemo, useState } from "react";
import Select from "@/components/ui/Select";
import { FiPlus, FiTrash2, FiSliders, FiCheck } from "react-icons/fi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import VoucherLineDetailsDrawer from "./VoucherLineDetailsDrawer";
import { useT } from "@/lib/i18n/useT";

const newLineId = () => (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

const emptyLine = () => ({
  id: newLineId(),
  accountId: "", accountLabel: "", drCr: "Dr", amount: "", narration: "",
  costCentreId: "", analysisCodeId: "",
  costCentreSplits: [], analysisCodeSplits: [], cashAllocationSplits: [], cheques: [],
  // Any Finance-native dimension type beyond Cost Centre/Analysis Code/Cash Allocation
  // (e.g. Product Category) — single-value-per-line only, no splitting, per the Financial
  // Dimension framework's design. Each entry is { dimensionTypeId, valueId }.
  dimensions: [],
  // VAT tagging — set only on a tax line. See VoucherLine.VatMasterId (backend) for why the tag
  // lives on the tax leg rather than the goods line.
  vatMasterId: "",
  taxBaseAmount: "",
});

export { emptyLine };

// Values (Dr / Cr) are sent to the API; labels are translated at render time.
const DRCR_VALUES = ["Dr", "Cr"];

const detailCount = (line) =>
  (line.costCentreSplits.length || (line.costCentreId ? 1 : 0)) +
  (line.analysisCodeSplits.length || (line.analysisCodeId ? 1 : 0)) +
  line.cashAllocationSplits.length +
  line.cheques.length +
  (line.dimensions?.length || 0);

// A real inline-editable ledger grid — Account/Dr-Cr/Amount/Narration are edited directly in
// the row, matching how enterprise GL screens (NetSuite, SAP FI, Oracle Financials journal
// entry) actually work: type across cells, don't fill a separate form and click "add" for
// every line. The four breakup dimensions (Cost Centre/Analysis/Cash Allocation/Cheques) still
// need real estate they can't get in a table cell, so those open a single tabbed side panel
// per row instead of stacking more columns or more modals.
//
// The Account column is a real ajax/search-as-you-type picker, not a preloaded list — a chart
// of accounts can easily run into the thousands, so every row searches the server directly
// instead of the app fetching every account up front.
// voucherDate is only used to work out which budget period a line falls in for the budget-control
// hint — the grid itself doesn't care about the date.
const VoucherLinesGrid = ({ lines, onChange, costCentreOptions, analysisCodeOptions, cashAllocationOptions, extraDimensionTypes, extraDimensionValueOptionsByType, vatOptions, vatRateById, voucherDate }) => {
  const t = useT("finance");
  const [detailIndex, setDetailIndex] = useState(null);
  const drCrOptions = useMemo(
    () => DRCR_VALUES.map((v) => ({ value: v, label: t(`financeVouchersB.grid.${v === "Dr" ? "dr" : "cr"}`) })),
    [t]
  );
  const [triggerSearchAccounts] = useLazySearchAccountsQuery();

  const loadAccountOptions = useCallback(
    async (term, page) => {
      const result = await triggerSearchAccounts({ search: term, page, pageSize: 20 }).unwrap();
      const items = result?.data?.items ?? [];
      return {
        options: items.map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` })),
        hasMore: Boolean(result?.data?.hasMore),
      };
    },
    [triggerSearchAccounts]
  );

  const updateLine = (index, patch) => onChange(lines.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  const addLine = () => onChange([...lines, emptyLine()]);
  const removeLine = (index) => onChange(lines.filter((_, i) => i !== index));

  const totals = useMemo(() => {
    let dr = 0, cr = 0;
    for (const l of lines) {
      const amt = Number(l.amount) || 0;
      if (l.drCr === "Dr") dr += amt; else cr += amt;
    }
    return { dr, cr, balanced: Math.round((dr - cr) * 100) === 0 };
  }, [lines]);

  const detailLine = detailIndex !== null ? lines[detailIndex] : null;

  return (
    <div className="w-full">
      <div className="w-full overflow-x-auto rounded-md border border-gray-200">
        <table className="w-full text-[13px]">
          <thead className="bg-gray-50 text-gray-500">
            <tr className="text-start">
              <th className="px-2 py-2 font-medium w-8">#</th>
              <th className="px-2 py-2 font-medium min-w-[200px]">{t("financeVouchersB.grid.account")}</th>
              <th className="px-2 py-2 font-medium w-16">{t("financeVouchersB.grid.drCr")}</th>
              <th className="px-2 py-2 font-medium w-28 text-end">{t("financeVouchersB.grid.amount")}</th>
              <th className="px-2 py-2 font-medium min-w-[160px]">{t("financeVouchersB.grid.narration")}</th>
              <th className="px-2 py-2 font-medium w-20 text-center">{t("financeVouchersB.grid.details")}</th>
              <th className="px-2 py-2 w-8"></th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line, index) => {
              const count = detailCount(line);
              return (
                <tr key={line.id} className="border-t border-gray-100 hover:bg-gray-50/60">
                  <td className="px-2 py-1 text-gray-400 tabular-nums">{index + 1}</td>
                  <td className="px-2 py-1">
                    <Select
                      loadOptions={loadAccountOptions}
                      defaultOptions={line.accountId ? [{ value: line.accountId, label: line.accountLabel }] : []}
                      value={line.accountId}
                      onChange={(val, raw) => updateLine(index, { accountId: val, accountLabel: raw?.label ?? "" })}
                      placeholder={t("financeVouchersB.grid.selectAccount")}
                      searchPlaceholder={t("financeVouchersB.grid.searchAccount")}
                    />
                  </td>
                  <td className="px-2 py-1">
                    <Select options={drCrOptions} value={line.drCr} onChange={(val) => updateLine(index, { drCr: val })} searchable={false} />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="number"
                      step="any"
                      value={line.amount}
                      onChange={(e) => updateLine(index, { amount: e.target.value })}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-md text-end outline-none focus:ring-1 focus:ring-primary tabular-nums"
                      placeholder="0.00"
                    />
                  </td>
                  <td className="px-2 py-1">
                    <input
                      type="text"
                      value={line.narration}
                      onChange={(e) => updateLine(index, { narration: e.target.value })}
                      className="w-full px-2 py-1.5 border border-gray-300 rounded-md outline-none focus:ring-1 focus:ring-primary"
                      placeholder={t("financeVouchersB.grid.optionalPlaceholder")}
                    />
                  </td>
                  <td className="px-2 py-1 text-center">
                    <button
                      type="button"
                      onClick={() => setDetailIndex(index)}
                      title={t("financeVouchersB.grid.detailsTitle")}
                      aria-label={t("financeVouchersB.grid.detailsTitle")}
                      className={`relative inline-flex items-center justify-center w-8 h-8 rounded-md border transition ${
                        count > 0 ? "border-primary text-primary bg-primary/5" : "border-gray-300 text-gray-400 hover:text-gray-600 hover:border-gray-400"
                      }`}
                    >
                      <FiSliders className="w-3.5 h-3.5" />
                      {count > 0 && (
                        <span className="absolute -top-1.5 -end-1.5 bg-primary text-white text-[9px] rounded-full w-4 h-4 flex items-center justify-center">
                          {count}
                        </span>
                      )}
                    </button>
                  </td>
                  <td className="px-2 py-1 text-center">
                    <button
                      type="button"
                      title={t("financeVouchersB.grid.removeLine")}
                      aria-label={t("financeVouchersB.grid.removeLine")}
                      onClick={() => removeLine(index)}
                      disabled={lines.length <= 1}
                      className="text-red-400 hover:text-red-600 disabled:opacity-25 disabled:cursor-not-allowed"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-gray-200 bg-gray-50/80">
              <td colSpan={7} className="px-2 py-2">
                <button type="button" onClick={addLine} className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  <FiPlus className="w-3.5 h-3.5" /> {t("financeVouchersB.grid.addLine")}
                </button>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="flex items-center justify-end gap-4 mt-2 px-1 text-xs">
        <span className="text-gray-500">{t("financeVouchersB.grid.debit")} <b className="text-gray-700 tabular-nums"><bdi>{totals.dr.toLocaleString("en-US", { minimumFractionDigits: 2 })}</bdi></b></span>
        <span className="text-gray-500">{t("financeVouchersB.grid.credit")} <b className="text-gray-700 tabular-nums"><bdi>{totals.cr.toLocaleString("en-US", { minimumFractionDigits: 2 })}</bdi></b></span>
        <span className={`flex items-center gap-1 font-medium ${totals.balanced ? "text-emerald-600" : "text-amber-600"}`}>
          {totals.balanced && <FiCheck className="w-3.5 h-3.5" />}
          {t("financeVouchersB.grid.balance")} <span className="tabular-nums"><bdi>{(totals.dr - totals.cr).toLocaleString("en-US", { minimumFractionDigits: 2 })}</bdi></span>
        </span>
      </div>

      {detailLine && (
        <VoucherLineDetailsDrawer
          line={detailLine}
          onChange={(patch) => updateLine(detailIndex, patch)}
          onClose={() => setDetailIndex(null)}
          costCentreOptions={costCentreOptions}
          analysisCodeOptions={analysisCodeOptions}
          cashAllocationOptions={cashAllocationOptions}
          extraDimensionTypes={extraDimensionTypes}
          extraDimensionValueOptionsByType={extraDimensionValueOptionsByType}
          vatOptions={vatOptions}
          vatRateById={vatRateById}
          accountLabel={detailLine.accountLabel || t("financeVouchersB.grid.lineN", { n: detailIndex + 1 })}
          voucherDate={voucherDate}
        />
      )}
    </div>
  );
};

export default VoucherLinesGrid;
