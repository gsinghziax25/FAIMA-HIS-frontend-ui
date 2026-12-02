"use client";

import React, { useMemo, useState } from "react";
import { Trans } from "react-i18next";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { useLazyTrialBalanceQuery } from "@/features/api/financeReportsApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

// Deliberately not toISOString() — that converts to UTC first, which silently rolls the date
// back (or forward) a day whenever the local timezone offset isn't zero.
const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const todayIso = () => toLocalIso(new Date());

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const formatDate = (iso, lang) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), { day: "2-digit", month: "short", year: "numeric" });

// Legacy REMS printed this off a Crystal Report (RptTrialBal.rpt) grouped by account category
// with per-category subtotals and a grand total — this reproduces that same shape (group
// header / rows / subtotal / grand total) as a plain HTML document instead, since there's no
// Crystal Report runtime here. window.print() + the browser's own "Save as PDF" is the modern
// equivalent of the legacy report viewer's print/export.
const FinanceTrialBalancePage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [asOfDate, setAsOfDate] = useState(todayIso());
  const [hasGenerated, setHasGenerated] = useState(false);

  const [triggerReport, { data: response, isFetching }] = useLazyTrialBalanceQuery();

  const handleGetReport = () => {
    setHasGenerated(true);
    triggerReport({ asOfDate });
  };

  const result = hasGenerated ? response?.data : undefined;
  const balanced = result ? Number(result.totalDebit).toFixed(2) === Number(result.totalCredit).toFixed(2) : true;

  const groups = useMemo(() => {
    const rows = result?.rows ?? [];
    const byGroup = new Map();
    for (const row of rows) {
      const key = row.accountGroupName || t("financeTrialBalance.ungrouped");
      if (!byGroup.has(key)) byGroup.set(key, []);
      byGroup.get(key).push(row);
    }
    return Array.from(byGroup.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, groupRows]) => ({
        name,
        rows: groupRows,
        debit: groupRows.reduce((sum, r) => sum + Number(r.debit || 0), 0),
        credit: groupRows.reduce((sum, r) => sum + Number(r.credit || 0), 0),
      }));
  }, [result, t]);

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
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeTrialBalance.title")}</h1>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeTrialBalance.asOf")}
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
            />
          </label>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching}>
            <FiFileText className="w-5 h-5" /> {t("financeTrialBalance.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeTrialBalance.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeTrialBalance.prompt" components={{ b: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] mt-2 text-gray-800 rtl:tracking-normal">{t("financeTrialBalance.title")}</div>
              <div className="text-sm text-gray-500">{t("financeTrialBalance.asOn")} <bdi>{formatDate(asOfDate, lang)}</bdi></div>
            </div>

            {groups.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400">{t("financeTrialBalance.empty")}</div>
            ) : (
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="border-b-2 border-gray-800 text-start text-xs uppercase tracking-wide rtl:tracking-normal text-gray-600">
                    <th className="py-2 pe-2">{t("financeTrialBalance.columns.accountCode")}</th>
                    <th className="py-2 pe-2">{t("financeTrialBalance.columns.accountName")}</th>
                    <th className="py-2 ps-2 text-end w-32">{t("financeTrialBalance.columns.debit")}</th>
                    <th className="py-2 ps-2 text-end w-32">{t("financeTrialBalance.columns.credit")}</th>
                  </tr>
                </thead>
                <tbody>
                  {groups.map((group) => (
                    <React.Fragment key={group.name}>
                      <tr>
                        <td colSpan={4} className="pt-4 pb-1 font-semibold uppercase text-xs tracking-wide rtl:tracking-normal text-gray-500">
                          {group.name}
                        </td>
                      </tr>
                      {group.rows.map((row) => (
                        <tr key={row.accountId} className="border-t border-gray-100">
                          <td className="py-1.5 pe-2 text-gray-700"><bdi>{row.accountCode}</bdi></td>
                          <td className="py-1.5 pe-2 text-gray-700">{row.accountName}</td>
                          <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                            {row.debit > 0 ? <bdi>{formatAmount(row.debit)}</bdi> : ""}
                          </td>
                          <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                            {row.credit > 0 ? <bdi>{formatAmount(row.credit)}</bdi> : ""}
                          </td>
                        </tr>
                      ))}
                      <tr className="border-t border-gray-300 font-medium">
                        <td colSpan={2} className="py-1.5 pe-2 text-end text-gray-500 text-xs uppercase tracking-wide rtl:tracking-normal">
                          {t("financeTrialBalance.subtotal")}
                        </td>
                        <td className="py-1.5 ps-2 text-end tabular-nums"><bdi>{formatAmount(group.debit)}</bdi></td>
                        <td className="py-1.5 ps-2 text-end tabular-nums"><bdi>{formatAmount(group.credit)}</bdi></td>
                      </tr>
                    </React.Fragment>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-800 font-bold text-base">
                    <td colSpan={2} className="pt-2 pe-2 text-end">
                      {t("financeTrialBalance.grandTotal")}
                    </td>
                    <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.totalDebit)}</bdi></td>
                    <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.totalCredit)}</bdi></td>
                  </tr>
                </tfoot>
              </table>
            )}

            <div className={`mt-3 text-end text-sm font-medium ${balanced ? "text-emerald-600" : "text-amber-600"}`}>
              {balanced ? t("financeTrialBalance.balanced") : t("financeTrialBalance.outOfBalance")}
            </div>

            <div className="mt-10 text-center text-[11px] text-gray-400">
              {t("financeTrialBalance.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceTrialBalancePage;
