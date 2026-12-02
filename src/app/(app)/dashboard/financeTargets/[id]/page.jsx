"use client";

import React from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTargetByIdQuery, useApproveTargetMutation } from "@/features/api/financeTargetApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { StatusBadge } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const MONTH_KEYS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Field = ({ label, value }) => (
  <div>
    <div className="text-xs text-gray-500">{label}</div>
    <div className="font-medium">{value ?? "—"}</div>
  </div>
);

const TargetDetailPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { id } = useParams();

  const { data: response, isLoading } = useTargetByIdQuery(id, { skip: !id, refetchOnMountOrArgChange: true });
  const [approveTarget, { isLoading: isApproving }] = useApproveTargetMutation();

  const target = response?.data;

  const handleApprove = async () => {
    const result = await approveTarget(id);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeTargets.detail.messages.approved"));
  };

  if (isLoading || !target) {
    return (
      <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
        <div className="flex justify-center items-center h-64"><p>{t("common.loading")}</p></div>
      </div>
    );
  }

  const amountByMonth = new Map(target.months.map((m) => [m.monthNumber, m.amount]));
  const quantityByMonth = new Map(target.months.map((m) => [m.monthNumber, m.quantity]));

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link href="/dashboard/financeTargets" className="mb-3 group flex items-center gap-2 text-sm duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-4 h-4" /> {t("common.back")}
      </Link>

      <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold">{target.accountCode} - {target.accountName}</h1>
          <StatusBadge status={target.status} />
        </div>
        {target.status === "Draft" && (
          <Button type="button" variant="danger" onClick={handleApprove} disabled={isApproving}>{t("financeTargets.detail.approve")}</Button>
        )}
      </div>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeTargets.detail.details")}</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4">
          <Field label={t("financeTargets.detail.fields.account")} value={`${target.accountCode} - ${target.accountName}`} />
          <Field label={t("financeTargets.detail.fields.accountingPeriod")} value={`${target.accountingPeriodCode} - ${target.accountingPeriodName}`} />
          <Field label={t("financeTargets.detail.fields.annualAmount")} value={<bdi>{formatAmount(target.annualAmount)}</bdi>} />
          <Field label={t("financeTargets.detail.fields.annualQuantity")} value={<bdi>{formatAmount(target.annualQuantity)}</bdi>} />
          {target.approvedOn && <Field label={t("financeTargets.detail.fields.approvedOn")} value={<bdi>{new Date(target.approvedOn).toLocaleString(dateLocale(lang))}</bdi>} />}
        </CardContent>
      </Card>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeTargets.detail.breakdownAmount")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {MONTH_KEYS.map((m) => <th key={m} className="p-2.5 text-end">{t(`financeTargets.months.short.${m}`)}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-200">
                {MONTH_KEYS.map((_, i) => (
                  <td key={i} className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(amountByMonth.get(i + 1))}</bdi></td>
                ))}
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeTargets.detail.breakdownQuantity")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                {MONTH_KEYS.map((m) => <th key={m} className="p-2.5 text-end">{t(`financeTargets.months.short.${m}`)}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-200">
                {MONTH_KEYS.map((_, i) => (
                  <td key={i} className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(quantityByMonth.get(i + 1))}</bdi></td>
                ))}
              </tr>
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
};

export default TargetDetailPage;
