"use client";

import React, { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import { GiExitDoor } from "react-icons/gi";
import { FiPrinter, FiFileText } from "react-icons/fi";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useLazyBudgetVarianceQuery } from "@/features/api/financeReportsApi";
import { useAccountingPeriodsQuery } from "@/features/api/financeVouchersMastersApi";
import { useLazySearchAccountsQuery } from "@/features/api/financeAccountApi";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Budget vs actual, broken down by calendar month — see BudgetVarianceReportService
// (HIS_Finance_Core) for why the months are calendar-based (matches Budget's own storage,
// per the explicit user decision to replicate legacy's calendar-month semantics) and why
// Actual is signed by the account's NormalBalance rather than a raw Dr/Cr split. Same
// on-demand "Get Report" + print-style pattern as Trial Balance/Ledger.
const FinanceBudgetVariancePage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const [accountId, setAccountId] = useState("");
  const [accountLabel, setAccountLabel] = useState("");
  const [accountingPeriodId, setAccountingPeriodId] = useState("");
  const [hasGenerated, setHasGenerated] = useState(false);

  const { data: periodsResponse } = useAccountingPeriodsQuery();
  const periodOptions = useMemo(
    () => (periodsResponse?.data ?? []).map((p) => ({ label: `${p.code} - ${p.name}`, value: p.id })),
    [periodsResponse]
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

  const [triggerReport, { data: response, isFetching }] = useLazyBudgetVarianceQuery();

  const handleGetReport = () => {
    if (!accountId || !accountingPeriodId) return;
    setHasGenerated(true);
    triggerReport({ accountId, accountingPeriodId });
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
        <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeBudgetVariance.title")}</h1>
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
              placeholder={t("financeBudgetVariance.selectAccount")}
              searchPlaceholder={t("financeBudgetVariance.searchAccount")}
            />
          </div>
          <div className="w-56">
            <Select
              options={periodOptions}
              value={accountingPeriodId}
              onChange={(val) => {
                setAccountingPeriodId(val);
                setHasGenerated(false);
              }}
              placeholder={t("financeBudgetVariance.selectPeriod")}
            />
          </div>
          <Button variant="primary" onClick={handleGetReport} disabled={isFetching || !accountId || !accountingPeriodId}>
            <FiFileText className="w-5 h-5" /> {t("financeBudgetVariance.getReport")}
          </Button>
          <Button variant="danger" onClick={() => window.print()} disabled={!hasGenerated || isFetching}>
            <FiPrinter className="w-5 h-5" /> {t("common.print")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeBudgetVariance.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-6 print:border-none print:rounded-none print:p-0 print:shadow-none">
        {!hasGenerated ? (
          <div className="py-16 text-center text-sm text-gray-400 print:hidden">
            <Trans t={t} i18nKey="financeBudgetVariance.prompt" components={{ b: <span className="font-medium text-gray-600" /> }} />
          </div>
        ) : isFetching ? (
          <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="text-center border-b-2 border-gray-800 pb-3 mb-4">
              {tenantName && <div className="text-lg font-bold uppercase tracking-wide text-gray-900">{tenantName}</div>}
              {entityName && <div className="text-sm text-gray-600">{entityName}</div>}
              <div className="text-base font-semibold uppercase tracking-[0.2em] mt-2 text-gray-800 rtl:tracking-normal">{t("financeBudgetVariance.title")}</div>
              <div className="text-sm text-gray-700 font-medium mt-1">
                <bdi>{result?.accountCode}</bdi> - {result?.accountName}
              </div>
              <div className="text-sm text-gray-500"><bdi>{result?.accountingPeriodCode}</bdi></div>
              {!result?.hasBudget && (
                <div className="text-xs text-amber-600 mt-1">{t("financeBudgetVariance.noBudget")}</div>
              )}
            </div>

            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-gray-800 text-start text-xs uppercase tracking-wide rtl:tracking-normal text-gray-600">
                  <th className="py-2 pe-2">{t("financeBudgetVariance.columns.month")}</th>
                  <th className="py-2 ps-2 text-end w-28">{t("financeBudgetVariance.columns.budget")}</th>
                  <th className="py-2 ps-2 text-end w-28">{t("financeBudgetVariance.columns.actual")}</th>
                  <th className="py-2 ps-2 text-end w-28">{t("financeBudgetVariance.columns.variance")}</th>
                  <th className="py-2 ps-2 text-end w-24">{t("financeBudgetVariance.columns.consumption")}</th>
                </tr>
              </thead>
              <tbody>
                {(result?.months ?? []).map((m) => (
                  <tr key={m.monthNumber} className="border-t border-gray-100">
                    <td className="py-1.5 pe-2 text-gray-700">{m.monthName}</td>
                    <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800"><bdi>{formatAmount(m.budgetAmount)}</bdi></td>
                    <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800"><bdi>{formatAmount(m.actualAmount)}</bdi></td>
                    <td className={`py-1.5 ps-2 text-end tabular-nums ${m.variance < 0 ? "text-red-600" : "text-gray-800"}`}>
                      <bdi>{formatAmount(m.variance)}</bdi>
                    </td>
                    <td className="py-1.5 ps-2 text-end tabular-nums text-gray-800">
                      {m.consumptionPercent === null || m.consumptionPercent === undefined ? "—" : <bdi>{`${m.consumptionPercent}%`}</bdi>}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-gray-800 font-bold text-base">
                  <td className="pt-2 pe-2">{t("financeBudgetVariance.annualTotal")}</td>
                  <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.annualBudget)}</bdi></td>
                  <td className="pt-2 ps-2 text-end tabular-nums"><bdi>{formatAmount(result?.annualActual)}</bdi></td>
                  <td className={`pt-2 ps-2 text-end tabular-nums ${result?.annualVariance < 0 ? "text-red-600" : ""}`}>
                    <bdi>{formatAmount(result?.annualVariance)}</bdi>
                  </td>
                  <td className="pt-2 ps-2 text-end tabular-nums">
                    {result?.annualConsumptionPercent === null || result?.annualConsumptionPercent === undefined
                      ? "—"
                      : <bdi>{`${result.annualConsumptionPercent}%`}</bdi>}
                  </td>
                </tr>
              </tfoot>
            </table>

            <div className="mt-10 text-center text-[11px] text-gray-400">{t("financeBudgetVariance.printedOn")} <bdi>{new Date().toLocaleString(dateLocale(lang))}</bdi></div>
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceBudgetVariancePage;
