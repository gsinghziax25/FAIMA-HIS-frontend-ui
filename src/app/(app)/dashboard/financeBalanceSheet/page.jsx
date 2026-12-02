"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useLazyBalanceSheetQuery } from "@/features/api/financeReportsApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const todayIso = () => toLocalIso(new Date());

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso, lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "numeric" });

// `kind` = "assets" | "liabilities" | "equity" (selects the translated heading / total label)
const Section = ({ kind, rows, total, extraRow, t }) => (
  <div className="mb-6">
    <div className="font-semibold text-sm uppercase tracking-wide rtl:tracking-normal text-gray-600 border-b border-gray-300 pb-1 mb-1">{t(`financeBalanceSheet.sections.${kind}.title`)}</div>
    {rows.length === 0 && !extraRow ? (
      <div className="py-2 text-sm text-gray-400">{t("financeBalanceSheet.noAccounts")}</div>
    ) : (
      <table className="w-full text-sm border-collapse">
        <tbody>
          {rows.map((row) => (
            <tr key={row.accountId} className="border-t border-gray-100">
              <td className="py-1 pe-2 text-gray-700"><bdi>{row.accountCode}</bdi> - {row.accountName}</td>
              <td className="py-1 ps-2 text-end tabular-nums text-gray-800 w-32"><bdi>{formatAmount(row.amount)}</bdi></td>
            </tr>
          ))}
          {extraRow && (
            <tr className="border-t border-gray-100 italic">
              <td className="py-1 pe-2 text-gray-700">{extraRow.label}</td>
              <td className="py-1 ps-2 text-end tabular-nums text-gray-800 w-32"><bdi>{formatAmount(extraRow.amount)}</bdi></td>
            </tr>
          )}
        </tbody>
      </table>
    )}
    <div className="flex justify-between border-t-2 border-gray-800 mt-1 pt-1 font-semibold text-sm">
      <span>{t(`financeBalanceSheet.sections.${kind}.total`)}</span>
      <span className="tabular-nums"><bdi>{formatAmount(total)}</bdi></span>
    </div>
  </div>
);

// Legacy REMS had no Balance Sheet at all — it was a hand-maintained Crystal Report with
// hardcoded account ranges, not driven by any stored classification. This report (and the
// Account Group Classification field it depends on) is a standard-accounting-practice addition
// per explicit user decision (2026-07-27), not a ported business rule. Same on-demand "Get
// Report" + print-style pattern as Trial Balance/Ledger.
const FinanceBalanceSheetPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [asOfDate, setAsOfDate] = useState(todayIso());
  const [hasGenerated, setHasGenerated] = useState(false);

  const [triggerReport, { data: response, isFetching }] = useLazyBalanceSheetQuery();

  const handleGetReport = () => {
    setHasGenerated(true);
    triggerReport({ asOfDate });
  };

  const result = hasGenerated ? response?.data : undefined;
  const balanced = result ? Math.abs(Number(result.outOfBalanceAmount || 0)) < 0.01 : true;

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
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeBalanceSheet.title")}</h1>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeBalanceSheet.asOf")}
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching}>
            <FiFileText className="w-5 h-5" /> {t("financeBalanceSheet.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeBalanceSheet.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeBalanceSheet.prompt" components={{ b: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] mt-2 text-gray-800 rtl:tracking-normal">{t("financeBalanceSheet.title")}</div>
              <div className="text-sm text-gray-500">{t("financeBalanceSheet.asOn")} <bdi>{formatDate(asOfDate, lang)}</bdi></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
              <div>
                <Section kind="assets" t={t} rows={result?.assets ?? []} total={result?.totalAssets} />
              </div>
              <div>
                <Section kind="liabilities" t={t} rows={result?.liabilities ?? []} total={result?.totalLiabilities} />
                <Section
                  kind="equity"
                  t={t}
                  rows={result?.equity ?? []}
                  total={result?.totalEquity}
                  extraRow={{ label: t("financeBalanceSheet.currentEarnings"), amount: result?.currentEarnings ?? 0 }}
                />
              </div>
            </div>

            <div className={`mt-3 text-end text-sm font-medium ${balanced ? "text-emerald-600" : "text-amber-600"}`}>
              {balanced
                ? t("financeBalanceSheet.balanced")
                : <>{t("financeBalanceSheet.outOfBalanceBy")} <bdi>{formatAmount(result?.outOfBalanceAmount)}</bdi></>}
            </div>

            <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeBalanceSheet.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi></div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceBalanceSheetPage;
