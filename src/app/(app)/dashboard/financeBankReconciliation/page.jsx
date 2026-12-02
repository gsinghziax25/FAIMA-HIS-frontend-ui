"use client";

import React, { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import { GiExitDoor } from "react-icons/gi";
import { FiRefreshCw, FiPlus, FiPrinter } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useAuth } from "@/hooks/useAuth";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import {
  useLazyMatchedEntriesQuery,
  useLazyUnmatchedBookEntriesQuery,
  useLazyUnmatchedStatementEntriesQuery,
  useAddStatementLineMutation,
  useAutoMatchMutation,
  useManualMatchMutation,
  useUnmatchEntryMutation,
} from "@/features/api/financeBankReconciliationApi";

// Deliberately not toISOString() — see financeLedger/financeTrialBalance for the timezone
// rollback bug that convention avoids.
const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const todayIso = () => toLocalIso(new Date());

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso, lang) =>
  iso ? new Date(iso).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "numeric" }) : "—";

const emptyStatementLine = { statementDate: todayIso(), instrumentType: "Transfer", instrumentNumber: "", amount: "", entryType: "Payment", description: "" };

// Bank Reconciliation workspace — scoped to one bank/cash Account (a DayBookType's
// ControlAccountId, e.g. Petty Cash / a real bank account) at a time. Replicates legacy REMS
// RemsBankRecon's matching MODEL as closely as possible per explicit user decision: matching
// physically merges a book row + a statement row into one Matched row, with residuals on
// partial amounts. See BankReconciliationService (HIS_Finance_Core) for the mechanics and the
// real legacy bugs deliberately not ported (stale direction flags, double-add on unmatch).
const FinanceBankReconciliationPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [bankAccountId, setBankAccountId] = useState("");
  const [bankAccountLabel, setBankAccountLabel] = useState("");
  const [till, setTill] = useState(todayIso());
  const [hasLoaded, setHasLoaded] = useState(false);

  const [selectedBookId, setSelectedBookId] = useState("");
  const [selectedStatementId, setSelectedStatementId] = useState("");
  const [showAddLine, setShowAddLine] = useState(false);
  const [newLine, setNewLine] = useState(emptyStatementLine);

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

  const [triggerMatched, { data: matchedResp, isFetching: isFetchingMatched }] = useLazyMatchedEntriesQuery();
  const [triggerUnmatchedBook, { data: bookResp, isFetching: isFetchingBook }] = useLazyUnmatchedBookEntriesQuery();
  const [triggerUnmatchedStatement, { data: statementResp, isFetching: isFetchingStatement }] = useLazyUnmatchedStatementEntriesQuery();
  const [addStatementLine, { isLoading: isAdding }] = useAddStatementLineMutation();
  const [autoMatch, { isLoading: isAutoMatching }] = useAutoMatchMutation();
  const [manualMatch, { isLoading: isMatching }] = useManualMatchMutation();
  const [unmatchEntry] = useUnmatchEntryMutation();

  const refreshAll = useCallback(() => {
    if (!bankAccountId) return;
    triggerMatched({ bankAccountId, till });
    triggerUnmatchedBook({ bankAccountId, till });
    triggerUnmatchedStatement({ bankAccountId, till });
    setSelectedBookId("");
    setSelectedStatementId("");
  }, [bankAccountId, till, triggerMatched, triggerUnmatchedBook, triggerUnmatchedStatement]);

  const handleLoad = () => {
    if (!bankAccountId) return;
    setHasLoaded(true);
    refreshAll();
  };

  const handleAddLine = async () => {
    if (!newLine.instrumentNumber.trim() || !newLine.amount) {
      return handleApiError(t("financeBankReconciliation.messages.lineRequired"));
    }
    try {
      const result = await addStatementLine({ bankAccountId, ...newLine, amount: Number(newLine.amount) });
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeBankReconciliation.messages.lineAdded"));
      setNewLine(emptyStatementLine);
      setShowAddLine(false);
      refreshAll();
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleAutoMatch = async () => {
    try {
      const result = await autoMatch({ bankAccountId, till });
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(result?.data?.message || t("financeBankReconciliation.messages.autoMatchComplete"));
      refreshAll();
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleManualMatch = async () => {
    if (!selectedBookId || !selectedStatementId) return;
    try {
      const result = await manualMatch({ bookEntryId: selectedBookId, statementEntryId: selectedStatementId });
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeBankReconciliation.messages.matched"));
      refreshAll();
    } catch (error) {
      handleApiError(error);
    }
  };

  const handleUnmatch = async (id) => {
    try {
      const result = await unmatchEntry(id);
      if (result?.error) return handleApiError(result.error?.data?.message || result.error);
      handleApiSuccess(t("financeBankReconciliation.messages.unmatched"));
      refreshAll();
    } catch (error) {
      handleApiError(error);
    }
  };

  const matched = matchedResp?.data ?? [];
  const unmatchedBook = bookResp?.data ?? [];
  const unmatchedStatement = statementResp?.data ?? [];
  const isBusy = isFetchingMatched || isFetchingBook || isFetchingStatement;

  const tenantName = user?.userData?.user?.tenantName;
  const entityName = user?.userData?.user?.entityName;

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 print:mt-0 print:bg-white pt-4 print:pt-0 w-full">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 14mm;
          }
        }
      `}</style>

      <div className="flex items-center gap-2 justify-between flex-wrap mb-3 print:hidden">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeBankReconciliation.title")}</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="w-64">
            <Select
              loadOptions={loadAccountOptions}
              defaultOptions={bankAccountId ? [{ value: bankAccountId, label: bankAccountLabel }] : []}
              value={bankAccountId}
              onChange={(val, raw) => {
                setBankAccountId(val);
                setBankAccountLabel(raw?.label ?? "");
                setHasLoaded(false);
              }}
              placeholder={t("financeBankReconciliation.selectAccount")}
              searchPlaceholder={t("financeBankReconciliation.searchAccount")}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeBankReconciliation.till")}
            <input
              type="date"
              value={till}
              onChange={(e) => setTill(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleLoad} disabled={!bankAccountId || isBusy}>
            {t("financeBankReconciliation.load")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasLoaded || isBusy}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeBankReconciliation.exit")}
          </Button>
        </div>
      </div>

      {hasLoaded && (
        <div className="hidden print:block text-center border-b-2 border-gray-800 pb-3 mb-4">
          {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
          {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
          <div className="text-base font-semibold uppercase tracking-[0.2em] mt-2 text-gray-800">{t("financeBankReconciliation.print.bankStatement")}</div>
          <div className="text-sm text-gray-700 font-medium mt-1">{bankAccountLabel}</div>
          <div className="text-sm text-gray-500">{t("financeBankReconciliation.print.asOn")} <bdi>{new Date(`${till}T00:00:00`).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "numeric" })}</bdi></div>
        </div>
      )}

      {!hasLoaded ? (
        <div className="bg-white border border-gray-200 rounded-md p-16 text-center text-sm text-gray-400">
          <Trans
            t={t}
            i18nKey="financeBankReconciliation.emptyState"
            components={{ strong: <span className="font-medium text-gray-600" /> }}
          />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 justify-end flex-wrap mb-3 print:hidden">
            <Button variant="outline" size="sm" onClick={() => setShowAddLine((s) => !s)}>
              <FiPlus className="w-4 h-4" /> {t("financeBankReconciliation.addStatementLine")}
            </Button>
            <Button variant="outline" size="sm" onClick={handleAutoMatch} disabled={isAutoMatching}>
              <FiRefreshCw className="w-4 h-4" /> {t("financeBankReconciliation.autoMatch")}
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleManualMatch}
              disabled={!selectedBookId || !selectedStatementId || isMatching}
            >
              {t("financeBankReconciliation.matchSelected")}
            </Button>
          </div>

          {showAddLine && (
            <div className="bg-white border border-gray-200 rounded-md p-4 mb-3 grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
              <label className="text-xs text-gray-500 flex flex-col gap-1">
                {t("financeBankReconciliation.form.statementDate")}
                <input
                  type="date"
                  value={newLine.statementDate}
                  onChange={(e) => setNewLine((p) => ({ ...p, statementDate: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
                />
              </label>
              <label className="text-xs text-gray-500 flex flex-col gap-1">
                {t("financeBankReconciliation.form.instrumentType")}
                <input
                  type="text"
                  value={newLine.instrumentType}
                  onChange={(e) => setNewLine((p) => ({ ...p, instrumentType: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
                />
              </label>
              <label className="text-xs text-gray-500 flex flex-col gap-1">
                {t("financeBankReconciliation.form.instrumentNumber")}
                <input
                  type="text"
                  value={newLine.instrumentNumber}
                  onChange={(e) => setNewLine((p) => ({ ...p, instrumentNumber: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
                />
              </label>
              <label className="text-xs text-gray-500 flex flex-col gap-1">
                {t("financeBankReconciliation.form.amount")}
                <input
                  type="number"
                  step="any"
                  value={newLine.amount}
                  onChange={(e) => setNewLine((p) => ({ ...p, amount: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
                />
              </label>
              <label className="text-xs text-gray-500 flex flex-col gap-1">
                {t("financeBankReconciliation.form.type")}
                <select
                  value={newLine.entryType}
                  onChange={(e) => setNewLine((p) => ({ ...p, entryType: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
                >
                  <option value="Payment">{t("financeBankReconciliation.entryType.payment")}</option>
                  <option value="Deposit">{t("financeBankReconciliation.entryType.deposit")}</option>
                </select>
              </label>
              <div className="flex gap-2">
                <Button variant="primary" size="sm" onClick={handleAddLine} disabled={isAdding}>
                  {t("common.add")}
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowAddLine(false)}>
                  {t("common.cancel")}
                </Button>
              </div>
              <label className="text-xs text-gray-500 flex flex-col gap-1 col-span-2 md:col-span-6">
                {t("financeBankReconciliation.form.description")}
                <input
                  type="text"
                  value={newLine.description}
                  onChange={(e) => setNewLine((p) => ({ ...p, description: e.target.value }))}
                  className="px-2 py-1.5 border border-gray-300 rounded text-sm outline-none"
                />
              </label>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 mb-3">
            <div className="bg-white border border-gray-200 rounded-md p-4">
              <h2 className="text-sm font-semibold text-gray-700 mb-2">{t("financeBankReconciliation.sections.unmatchedBook")}</h2>
              <EntryTable
                rows={unmatchedBook}
                loading={isFetchingBook}
                selectable
                selectedId={selectedBookId}
                onSelect={setSelectedBookId}
                dateField="bookDate"
                refField="bookInstrumentNumber"
                descField="bookDescription"
                extra={(row) => row.bookVoucherNumber}
              />
            </div>
            <div className="bg-white border border-gray-200 rounded-md p-4">
              <h2 className="text-sm font-semibold text-gray-700 mb-2">{t("financeBankReconciliation.sections.unmatchedStatement")}</h2>
              <EntryTable
                rows={unmatchedStatement}
                loading={isFetchingStatement}
                selectable
                selectedId={selectedStatementId}
                onSelect={setSelectedStatementId}
                dateField="statementDate"
                refField="statementInstrumentNumber"
                descField="statementDescription"
                extra={(row) => row.statementInstrumentType}
              />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-md p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-2">{t("financeBankReconciliation.sections.matched")}</h2>
            <EntryTable
              rows={matched}
              loading={isFetchingMatched}
              dateField="bookDate"
              refField="bookInstrumentNumber"
              descField="bookDescription"
              extra={(row) => row.bookVoucherNumber}
              renderAction={(row) => (
                <button
                  type="button"
                  onClick={() => handleUnmatch(row.id)}
                  className="text-xs font-medium text-red-600 hover:underline"
                >
                  {t("financeBankReconciliation.unmatch")}
                </button>
              )}
            />
          </div>
        </>
      )}
    </div>
  );
};

const EntryTable = ({ rows, loading, selectable, selectedId, onSelect, dateField, refField, descField, extra, renderAction }) => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  if (loading) return <div className="py-8 text-center text-sm text-gray-400">{t("common.loading")}</div>;
  if (!rows.length) return <div className="py-8 text-center text-sm text-gray-400">{t("financeBankReconciliation.noEntries")}</div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr className="border-b border-gray-200 text-start text-xs uppercase tracking-wide text-gray-500">
            {selectable && <th className="py-2 pe-2 w-8"></th>}
            <th className="py-2 pe-2">{t("financeBankReconciliation.table.date")}</th>
            <th className="py-2 pe-2">{t("financeBankReconciliation.table.type")}</th>
            <th className="py-2 pe-2">{t("financeBankReconciliation.table.refVoucherNo")}</th>
            <th className="py-2 pe-2">{t("financeBankReconciliation.table.description")}</th>
            <th className="py-2 ps-2 text-end">{t("financeBankReconciliation.table.amount")}</th>
            {renderAction && <th className="py-2 ps-2 w-20"></th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-t border-gray-100">
              {selectable && (
                <td className="py-1.5 pe-2">
                  <input
                    type="radio"
                    checked={selectedId === row.id}
                    onChange={() => onSelect(row.id)}
                    className="cursor-pointer"
                  />
                </td>
              )}
              <td className="py-1.5 pe-2 text-gray-700 whitespace-nowrap"><bdi>{formatDate(row[dateField], lang)}</bdi></td>
              <td className="py-1.5 pe-2 text-gray-700">{row.entryType ? t(`financeBankReconciliation.entryType.${keySlug(row.entryType)}`, { defaultValue: row.entryType }) : row.entryType}</td>
              <td className="py-1.5 pe-2 text-gray-700"><bdi>{row[refField] || extra?.(row) || "—"}</bdi></td>
              <td className="py-1.5 pe-2 text-gray-700">{row[descField] || "—"}</td>
              <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800"><bdi>{formatAmount(row.amount)}</bdi></td>
              {renderAction && <td className="py-1.5 ps-2 text-end">{renderAction(row)}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default FinanceBankReconciliationPage;
