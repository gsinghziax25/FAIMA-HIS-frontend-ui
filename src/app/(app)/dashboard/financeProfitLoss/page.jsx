"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useLazyProfitLossQuery } from "@/features/api/financeReportsApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const startOfYearIso = () => toLocalIso(new Date(new Date().getFullYear(), 0, 1));
const todayIso = () => toLocalIso(new Date());

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso, lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "numeric" });

// One classification's worth of the statement: every AccountGroup as its own sub-block with a
// subtotal, then the section total. Grouping comes pre-computed from the backend — a P&L is only
// readable grouped, so the shape is decided there rather than re-derived here.
// `kind` = "income" | "expense" (selects the translated heading / empty text / total label)
const Section = ({ kind, groups, total, t }) => (
  <div className="mb-6">
    <div className="font-semibold text-sm uppercase tracking-wide rtl:tracking-normal text-gray-600 border-b border-gray-300 pb-1 mb-2">{t(`financeProfitLoss.sections.${kind}.title`)}</div>
    {groups.length === 0 ? (
      <div className="py-2 text-sm text-gray-400">{t(`financeProfitLoss.sections.${kind}.empty`)}</div>
    ) : (
      groups.map((group) => (
        <div key={group.accountGroupName} className="mb-3">
          <div className="text-xs font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-0.5">{group.accountGroupName}</div>
          <table className="w-full text-sm border-collapse">
            <tbody>
              {group.rows.map((row) => (
                <tr key={row.accountId} className="border-t border-gray-100">
                  <td className="py-1 pe-2 ps-3 text-gray-700"><bdi>{row.accountCode}</bdi> - {row.accountName}</td>
                  <td className="py-1 ps-2 text-end tabular-nums text-gray-800 w-32"><bdi>{formatAmount(row.amount)}</bdi></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-between border-t border-gray-300 mt-0.5 pt-0.5 text-sm text-gray-600">
            <span className="ps-3">{t("financeProfitLoss.groupTotal", { name: group.accountGroupName })}</span>
            <span className="tabular-nums"><bdi>{formatAmount(group.subtotal)}</bdi></span>
          </div>
        </div>
      ))
    )}
    <div className="flex justify-between border-t-2 border-gray-800 mt-1 pt-1 font-semibold text-sm">
      <span>{t(`financeProfitLoss.sections.${kind}.total`)}</span>
      <span className="tabular-nums"><bdi>{formatAmount(total)}</bdi></span>
    </div>
  </div>
);

// Legacy REMS had no Income Statement at all — same situation as the Balance Sheet (a
// hand-maintained Crystal Report over hardcoded account ranges). This is driven by each
// AccountGroup's Classification, and its Net Profit is computed by the same rules the Balance
// Sheet uses for Current Earnings, so a full-year P&L ties exactly to the year-end Balance Sheet.
const FinanceProfitLossPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [dateFrom, setDateFrom] = useState(startOfYearIso());
  const [dateTill, setDateTill] = useState(todayIso());
  const [hasGenerated, setHasGenerated] = useState(false);

  const [triggerReport, { data: response, isFetching }] = useLazyProfitLossQuery();

  const handleGetReport = () => {
    setHasGenerated(true);
    triggerReport({ dateFrom, dateTill });
  };

  const result = hasGenerated ? response?.data : undefined;
  const netProfit = Number(result?.netProfit ?? 0);
  const isProfit = netProfit >= 0;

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
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeProfitLoss.title")}</h1>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeProfitLoss.from")}
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeProfitLoss.to")}
            <input
              type="date"
              value={dateTill}
              onChange={(e) => setDateTill(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching}>
            <FiFileText className="w-5 h-5" /> {t("financeProfitLoss.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeProfitLoss.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeProfitLoss.prompt" components={{ b: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] mt-2 text-gray-800 rtl:tracking-normal">{t("financeProfitLoss.title")}</div>
              <div className="text-sm text-gray-500">{t("financeProfitLoss.periodFrom")} <bdi>{formatDate(dateFrom, lang)}</bdi> {t("financeProfitLoss.periodTo")} <bdi>{formatDate(dateTill, lang)}</bdi></div>
            </div>

            <div className="max-w-3xl mx-auto">
              <Section kind="income" t={t} groups={result?.incomeGroups ?? []} total={result?.totalIncome} />
              <Section kind="expense" t={t} groups={result?.expenseGroups ?? []} total={result?.totalExpense} />

              <div className={`flex justify-between items-center border-t-4 border-double border-gray-800 mt-2 pt-2 text-base font-bold ${isProfit ? "text-emerald-700" : "text-red-700"}`}>
                <span>{isProfit ? t("financeProfitLoss.netProfit") : t("financeProfitLoss.netLoss")}</span>
                <span className="tabular-nums"><bdi>{formatAmount(Math.abs(netProfit))}</bdi></span>
              </div>
            </div>

            <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeProfitLoss.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi></div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceProfitLossPage;
