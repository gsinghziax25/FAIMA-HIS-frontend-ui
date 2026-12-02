"use client";

import React, { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useLazyLedgerQuery } from "@/features/api/financeReportsApi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

// Deliberately not toISOString() — that converts to UTC first, which silently rolls the date
// back (or forward) a day whenever the local timezone offset isn't zero.
const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const startOfMonthIso = () => {
  const d = new Date();
  return toLocalIso(new Date(d.getFullYear(), d.getMonth(), 1));
};
const todayIso = () => toLocalIso(new Date());

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Amount stays LTR/Western digits inside Arabic text; the Dr/Cr suffix is translated.
const formatBalance = (value, t) => (
  <>
    <bdi>{formatAmount(Math.abs(value || 0))}</bdi> {Number(value || 0) < 0 ? t("financeLedger.cr") : t("financeLedger.dr")}
  </>
);

const formatDate = (iso, lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "numeric" });

// Same pattern as the Trial Balance report (see financeTrialBalance/page.jsx): legacy REMS
// printed this off a Crystal Report (RptLedger.rpt) with an opening balance, chronological
// voucher entries, and a running balance per account — reproduced here as a plain printable
// HTML document, generated on demand rather than on page load (matching the legacy "Get
// Report" button flow).
const FinanceLedgerPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [accountId, setAccountId] = useState("");
  const [accountLabel, setAccountLabel] = useState("");
  const [dateFrom, setDateFrom] = useState(startOfMonthIso());
  const [dateTill, setDateTill] = useState(todayIso());
  const [hasGenerated, setHasGenerated] = useState(false);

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

  const [triggerReport, { data: response, isFetching }] = useLazyLedgerQuery();

  const handleGetReport = () => {
    if (!accountId) return;
    setHasGenerated(true);
    triggerReport({ accountId, dateFrom, dateTill });
  };

  const result = hasGenerated ? response?.data : undefined;

  const tenantName = user?.userData?.user?.tenantName;
  const entityName = user?.userData?.user?.entityName;

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 print:mt-0 print:bg-white w-full p-4 md:p-6 print:p-0">
      <style jsx global>{`
        @media print {
          @page {
            size: A4;
            margin: 14mm;
          }
        }
      `}</style>

      <div className="flex items-center gap-2 justify-between flex-wrap mb-6 print:hidden">
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeLedger.title")}</h1>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="w-64">
            <Select
              loadOptions={loadAccountOptions}
              defaultOptions={accountId ? [{ value: accountId, label: accountLabel }] : []}
              value={accountId}
              onChange={(val, raw) => {
                setAccountId(val);
                setAccountLabel(raw?.label ?? "");
                setHasGenerated(false);
              }}
              placeholder={t("financeLedger.selectAccount")}
              searchPlaceholder={t("financeLedger.searchAccount")}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeLedger.from")}
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeLedger.till")}
            <input
              type="date"
              value={dateTill}
              onChange={(e) => setDateTill(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching || !accountId}>
            <FiFileText className="w-5 h-5" /> {t("financeLedger.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeLedger.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeLedger.prompt" components={{ strong: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] rtl:tracking-normal mt-2 text-gray-800">{t("financeLedger.title")}</div>
              <div className="text-sm text-gray-700 font-medium mt-1">
                <bdi>{result?.accountCode} - {result?.accountName}</bdi>
              </div>
              <div className="text-sm text-gray-500">
                {t("financeLedger.dateRange", { from: formatDate(dateFrom, lang), to: formatDate(dateTill, lang) })}
              </div>
            </div>

            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-800 text-start text-xs uppercase tracking-wide rtl:tracking-normal text-gray-600">
                  <th className="py-2 pe-2 w-24">{t("financeLedger.columns.date")}</th>
                  <th className="py-2 pe-2">{t("financeLedger.columns.voucherNo")}</th>
                  <th className="py-2 pe-2">{t("financeLedger.columns.type")}</th>
                  <th className="py-2 pe-2">{t("financeLedger.columns.narration")}</th>
                  <th className="py-2 ps-2 text-end w-28">{t("financeLedger.columns.debit")}</th>
                  <th className="py-2 ps-2 text-end w-28">{t("financeLedger.columns.credit")}</th>
                  <th className="py-2 ps-2 text-end w-32">{t("financeLedger.columns.balance")}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-gray-200 italic text-gray-500">
                  <td colSpan={6} className="py-1.5 pe-2 text-end">
                    {t("financeLedger.openingBalance")}
                  </td>
                  <td className="py-1.5 ps-2 text-end tabular-nums">{formatBalance(result?.openingBalance, t)}</td>
                </tr>
                {(result?.entries ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-sm text-gray-400">
                      {t("financeLedger.noTransactions")}
                    </td>
                  </tr>
                ) : (
                  result.entries.map((entry, i) => (
                    <tr key={i} className="border-t border-gray-100">
                      <td className="py-1.5 pe-2 text-gray-700 whitespace-nowrap">
                        {new Date(entry.voucherDate).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "2-digit" })}
                      </td>
                      <td className="py-1.5 pe-2 text-gray-700"><bdi>{entry.voucherNumber || entry.controlNumber}</bdi></td>
                      <td className="py-1.5 pe-2 text-gray-700">{entry.dayBookTypeName}</td>
                      <td className="py-1.5 pe-2 text-gray-700">{entry.narration}</td>
                      <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                        {entry.debit > 0 ? <bdi>{formatAmount(entry.debit)}</bdi> : ""}
                      </td>
                      <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                        {entry.credit > 0 ? <bdi>{formatAmount(entry.credit)}</bdi> : ""}
                      </td>
                      <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">{formatBalance(entry.runningBalance, t)}</td>
                    </tr>
                  ))
                )}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-gray-800 font-medium">
                  <td colSpan={4} className="pt-2 pe-2 text-end text-xs uppercase tracking-wide rtl:tracking-normal text-gray-500">
                    {t("financeLedger.periodTotal")}
                  </td>
                  <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.totalDebit)}</bdi></td>
                  <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.totalCredit)}</bdi></td>
                  <td />
                </tr>
                <tr className="font-bold text-base">
                  <td colSpan={6} className="pt-1 pe-2 text-end">
                    {t("financeLedger.closingBalance")}
                  </td>
                  <td className="pt-1 ps-2 text-end tabular-nums">{formatBalance(result?.closingBalance, t)}</td>
                </tr>
              </tfoot>
            </table>

            <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeLedger.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi></div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceLedgerPage;
