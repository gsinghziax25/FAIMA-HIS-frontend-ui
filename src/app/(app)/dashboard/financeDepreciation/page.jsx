"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { GoArrowLeft } from "react-icons/go";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRunDepreciationMutation, useDepreciationHistoryQuery } from "@/features/api/financeFixedAssetApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const FinanceDepreciationPage = () => {
  const t = useT("finance");
  const { lang } = useLocaleFormat();
  const router = useRouter();
  const { user } = useAuth();
  const isFinanceUser = user?.userData?.user?.role === "Finance";

  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [lastResult, setLastResult] = useState(null);

  const [runDepreciation, { isLoading: isRunning }] = useRunDepreciationMutation();
  const { data: historyResponse, isLoading: isHistoryLoading } = useDepreciationHistoryQuery(undefined, { refetchOnMountOrArgChange: true });

  const history = useMemo(() => historyResponse?.data ?? [], [historyResponse]);

  // Gregorian month names in the UI language (index 0 = January); the select still submits month 1-12.
  const monthNames = useMemo(
    () => Array.from({ length: 12 }, (_, i) => new Date(2000, i, 1).toLocaleDateString(dateLocale(lang), { month: "long" })),
    [lang]
  );
  // Voucher status comes from the API; only the label is translated.
  const statusLabel = (status) => t(`financeDepreciation.voucherStatus.${keySlug(status)}`, { defaultValue: status });

  const yearOptions = useMemo(() => {
    const start = now.getFullYear() - 3;
    return Array.from({ length: 6 }, (_, i) => start + i);
  }, [now]);

  const handleRun = async () => {
    const result = await runDepreciation({ year, month });
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    const data = result.data?.data;
    setLastResult(data);
    if (data?.noEligibleAssets) {
      handleApiSuccess(t("financeDepreciation.messages.noEligible"));
    } else {
      handleApiSuccess(t("financeDepreciation.messages.runComplete", { count: Number(data.assetsProcessed) || 0, total: formatAmount(data.totalDepreciation) }));
    }
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <Link href="/dashboard" className="mb-3 group flex items-center gap-2 text-sm duration-300 hover:text-(--primary-red) w-fit">
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 rtl:rotate-180 rtl:group-hover:translate-x-1 w-4 h-4" /> {t("common.back")}
      </Link>

      <h1 className="text-xl md:text-2xl text-primary font-bold mb-4">{t("financeDepreciation.title")}</h1>

      <Card className="border-2 border-primary shadow-lg pt-0 mb-4">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeDepreciation.monthlyRun")}</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="flex items-end gap-3 flex-wrap">
            <div>
              <label className="block text-xs text-gray-500 mb-1">{t("financeDepreciation.year")}</label>
              <select className="border border-gray-300 rounded-md px-3 py-2 text-sm" value={year} onChange={(e) => setYear(Number(e.target.value))}>
                {yearOptions.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">{t("financeDepreciation.month")}</label>
              <select className="border border-gray-300 rounded-md px-3 py-2 text-sm" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
                {monthNames.map((name, i) => <option key={i} value={i + 1}>{name}</option>)}
              </select>
            </div>
            {isFinanceUser ? (
              <Button type="button" variant="danger" onClick={handleRun} disabled={isRunning}>
                {isRunning ? t("financeDepreciation.running") : t("financeDepreciation.title")}
              </Button>
            ) : (
              <span className="text-sm text-gray-500">{t("financeDepreciation.financeOnly")}</span>
            )}
          </div>

          {lastResult && (
            <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 p-4 text-sm">
              {lastResult.noEligibleAssets ? (
                <p>{t("financeDepreciation.noEligibleFor", { month: monthNames[lastResult.month - 1], year: lastResult.year })}</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div><div className="text-xs text-gray-500">{t("financeDepreciation.columns.period")}</div><div className="font-medium">{monthNames[lastResult.month - 1]} <bdi>{lastResult.year}</bdi></div></div>
                  <div><div className="text-xs text-gray-500">{t("financeDepreciation.assetsProcessed")}</div><div className="font-medium"><bdi>{lastResult.assetsProcessed}</bdi></div></div>
                  <div><div className="text-xs text-gray-500">{t("financeDepreciation.totalDepreciation")}</div><div className="font-medium"><bdi>{formatAmount(lastResult.totalDepreciation)}</bdi></div></div>
                  <div>
                    <div className="text-xs text-gray-500">{t("financeDepreciation.columns.voucher")}</div>
                    {lastResult.voucherId ? (
                      <button className="font-medium text-primary hover:underline" onClick={() => router.push(`/dashboard/financeVouchers/${lastResult.voucherId}`)}>
                        <bdi>{lastResult.voucherControlNumber}</bdi> ({statusLabel(lastResult.voucherStatus)})
                      </button>
                    ) : "—"}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="border-2 border-primary shadow-lg pt-0">
        <CardHeader className="rounded-t-lg overflow-hidden p-4 px-4 border-b border-gray-300">
          <CardTitle className="text-lg">{t("financeDepreciation.history")}</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {isHistoryLoading ? (
            <div className="p-4 text-sm text-gray-500">{t("common.loading")}</div>
          ) : history.length === 0 ? (
            <div className="p-4 text-sm text-gray-500">{t("financeDepreciation.historyEmpty")}</div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2.5 text-start">{t("financeDepreciation.columns.asset")}</th>
                  <th className="p-2.5 text-start">{t("financeDepreciation.columns.period")}</th>
                  <th className="p-2.5 text-end">{t("financeDepreciation.columns.openingNbv")}</th>
                  <th className="p-2.5 text-end">{t("financeDepreciation.columns.depreciation")}</th>
                  <th className="p-2.5 text-end">{t("financeDepreciation.columns.closingNbv")}</th>
                  <th className="p-2.5 text-start">{t("financeDepreciation.columns.voucher")}</th>
                </tr>
              </thead>
              <tbody>
                {history.map((h) => (
                  <tr key={h.id} className="border-t border-gray-200">
                    <td className="p-2.5"><bdi>{h.fixedAssetCode}</bdi> - {h.fixedAssetName}</td>
                    <td className="p-2.5">{monthNames[h.month - 1]} <bdi>{h.year}</bdi></td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(h.openingNBV)}</bdi></td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(h.depreciationAmount)}</bdi></td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(h.closingNBV)}</bdi></td>
                    <td className="p-2.5">
                      <button className="text-primary hover:underline" onClick={() => router.push(`/dashboard/financeVouchers/${h.voucherId}`)}>
                        <bdi>{h.voucherControlNumber || h.voucherNumber}</bdi>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default FinanceDepreciationPage;
