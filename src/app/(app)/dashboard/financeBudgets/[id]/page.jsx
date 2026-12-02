"use client";

import React from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBudgetByIdQuery, useApproveBudgetMutation } from "@/features/api/financeBudgetApi";
import { useDimensionValuesQuery } from "@/features/api/financeSimpleMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { StatusBadge } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

// Month keys into financeBudgets.months.short.*
const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Field = ({ label, value }) => (
  <div>
    <div className="text-xs text-gray-500">{label}</div>
    <div className="font-medium">{value ?? "—"}</div>
  </div>
);

const BudgetDetailPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { id } = useParams();

  const { data: response, isLoading } = useBudgetByIdQuery(id, { skip: !id, refetchOnMountOrArgChange: true });
  const { data: dimensionValuesResponse } = useDimensionValuesQuery();
  const [approveBudget, { isLoading: isApproving }] = useApproveBudgetMutation();

  const budget = response?.data;

  const valueNameById = new Map((dimensionValuesResponse?.data ?? []).map((v) => [v.id, `${v.code} - ${v.name}`]));
  const allocationValueLabel = (a) => a.externalValueName || valueNameById.get(a.valueId) || "—";

  const handleApprove = async () => {
    const result = await approveBudget(id);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeBudgets.detail.approved"));
  };

  if (isLoading || !budget) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64"><p>{t("common.loading")}</p></div>
      </div>
    );
  }

  const monthByNumber = new Map(budget.months.map((m) => [m.monthNumber, m.amount]));

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link href="/dashboard/financeBudgets" className="mb-3 group flex items-center gap-2 text-sm duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-4 h-4" /> {t("common.back")}
      </Link>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">{budget.accountCode} - {budget.accountName}</h1>
          <StatusBadge status={budget.status} />
        </div>
        {budget.status === "Draft" && (
          <Button type="button" variant="danger" onClick={handleApprove} disabled={isApproving}>{t("financeBudgets.detail.approve")}</Button>
        )}
      </div>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeBudgets.detail.budgetDetails")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4">
          <Field label={t("financeBudgets.detail.account")} value={<bdi>{`${budget.accountCode} - ${budget.accountName}`}</bdi>} />
          <Field label={t("financeBudgets.detail.accountingPeriod")} value={<bdi>{`${budget.accountingPeriodCode} - ${budget.accountingPeriodName}`}</bdi>} />
          <Field label={t("financeBudgets.detail.annualAmount")} value={<bdi>{formatAmount(budget.annualAmount)}</bdi>} />
          {budget.approvedOn && <Field label={t("financeBudgets.detail.approvedOn")} value={<bdi>{new Date(budget.approvedOn).toLocaleString(dateLocale(lang))}</bdi>} />}
        </CardContent>
      </Card>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeBudgets.detail.monthlyBreakdown")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {MONTH_KEYS.map((m) => <th key={m} className="p-2.5 text-end">{t(`financeBudgets.months.short.${m}`)}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-200">
                {MONTH_KEYS.map((_, i) => (
                  <td key={i} className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(monthByNumber.get(i + 1))}</bdi></td>
                ))}
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      {budget.allocations?.length > 0 && (
        <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
          <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
            <CardTitle className="text-lg">{t("financeBudgets.detail.allocationTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2.5 text-start">{t("financeBudgets.detail.dimension")}</th>
                  <th className="p-2.5 text-start">{t("financeBudgets.detail.value")}</th>
                  <th className="p-2.5 text-end">{t("financeBudgets.detail.amount")}</th>
                  {MONTH_KEYS.map((m) => <th key={m} className="p-2.5 text-end">{t(`financeBudgets.months.short.${m}`)}</th>)}
                </tr>
              </thead>
              <tbody>
                {budget.allocations.map((a) => {
                  const allocMonthByNumber = new Map(a.months.map((m) => [m.monthNumber, m.amount]));
                  return (
                    <tr key={a.id} className="border-t border-gray-200">
                      <td className="p-2.5">{a.dimensionTypeName}</td>
                      <td className="p-2.5">{allocationValueLabel(a)}</td>
                      <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(a.amount)}</bdi></td>
                      {MONTH_KEYS.map((_, i) => (
                        <td key={i} className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(allocMonthByNumber.get(i + 1))}</bdi></td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default BudgetDetailPage;
