"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiCheckCircle, FiAlertTriangle, FiLock } from "react-icons/fi";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  usePeriodClosePreviewQuery,
  usePreparePeriodCloseMutation,
  useFinalizePeriodCloseMutation,
  useCancelPeriodCloseMutation,
} from "@/features/api/financePeriodCloseApi";
import { useAccountingPeriodsQuery, useDayBookTypesQuery } from "@/features/api/financeVouchersMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const Stat = ({ label, value, tone = "default" }) => (
  <div className="border border-gray-200 rounded-md px-3 py-2">
    <div className="text-xs text-gray-500">{label}</div>
    <div
      className={`text-lg font-semibold tabular-nums ${
        tone === "profit" ? "text-emerald-700" : tone === "loss" ? "text-red-700" : "text-gray-800"
      }`}
    >
      <bdi>{value}</bdi>
    </div>
  </div>
);

// Closing a fiscal year is two steps on purpose: Prepare writes the closing journal and sends it
// through the normal approval route, then Finalize locks the year once that journal is Posted.
// The lock is what makes the year closed, and a locked period refuses posting — so the journal has
// to land first or it could never be completed.
const FinanceYearEndClosePage = () => {
  const t = useT("finance");
  const { date: formatDate } = useLocaleFormat();
  const router = useRouter();
  const [periodId, setPeriodId] = useState("");
  const [dayBookTypeId, setDayBookTypeId] = useState("");

  const { data: periodsResponse } = useAccountingPeriodsQuery();
  const { data: dayBookTypesResponse } = useDayBookTypesQuery();
  const { data: previewResponse, isFetching } = usePeriodClosePreviewQuery(periodId, {
    skip: !periodId,
    refetchOnMountOrArgChange: true,
  });

  const [prepareClose, { isLoading: isPreparing }] = usePreparePeriodCloseMutation();
  const [finalizeClose, { isLoading: isFinalizing }] = useFinalizePeriodCloseMutation();
  const [cancelClose, { isLoading: isCancelling }] = useCancelPeriodCloseMutation();

  const periods = useMemo(() => periodsResponse?.data ?? [], [periodsResponse]);
  const journalDayBooks = useMemo(
    () => (dayBookTypesResponse?.data ?? []).filter((d) => d.isActive && d.category === "Journal"),
    [dayBookTypesResponse]
  );

  useEffect(() => {
    if (!periodId && periods.length > 0) setPeriodId(periods[0].id);
  }, [periods, periodId]);

  useEffect(() => {
    if (!dayBookTypeId && journalDayBooks.length > 0) setDayBookTypeId(journalDayBooks[0].id);
  }, [journalDayBooks, dayBookTypeId]);

  const preview = previewResponse?.data;
  const existing = preview?.existingClose;
  const isClosed = existing?.status === "Completed";
  const netProfit = Number(preview?.netProfit ?? 0);

  const handlePrepare = async () => {
    if (!dayBookTypeId) return handleApiError(t("financeYearEndClose.messages.pickDayBook"));

    const confirmed = await Swal.fire({
      title: t("financeYearEndClose.prepare.title", { period: preview?.accountingPeriodCode }),
      html: t(netProfit >= 0 ? "financeYearEndClose.prepare.htmlProfit" : "financeYearEndClose.prepare.htmlLoss", {
        amount: formatAmount(Math.abs(netProfit)),
      }),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("financeYearEndClose.prepare.confirm"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await prepareClose({ accountingPeriodId: periodId, dayBookTypeId });
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeYearEndClose.messages.prepared"));
  };

  const handleFinalize = async () => {
    const confirmed = await Swal.fire({
      title: t("financeYearEndClose.finalize.title", { period: preview?.accountingPeriodCode }),
      text: t("financeYearEndClose.finalize.text"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("financeYearEndClose.finalize.confirm"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await finalizeClose(periodId);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeYearEndClose.messages.closed"));
  };

  const handleCancel = async () => {
    const confirmed = await Swal.fire({
      title: t("financeYearEndClose.cancelClose.title"),
      text: t("financeYearEndClose.cancelClose.text"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("financeYearEndClose.cancelClose.confirm"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await cancelClose(periodId);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeYearEndClose.messages.cancelled"));
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeYearEndClose.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeYearEndClose.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeYearEndClose.fiscalYear")}
            <select
              value={periodId}
              onChange={(e) => setPeriodId(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none"
            >
              {periods.map((p) => (
                <option key={p.id} value={p.id}>{p.code} - {p.name}</option>
              ))}
            </select>
          </label>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeYearEndClose.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4 mt-3 max-w-4xl">
        {!periodId ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("financeYearEndClose.pickYear")}</div>
        ) : isFetching || !preview ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : (
          <>
            <div className="flex items-center gap-3 flex-wrap mb-4">
              <h2 className="text-lg font-semibold text-gray-800">
                {preview.accountingPeriodCode} — {preview.accountingPeriodName}
              </h2>
              <span className="text-xs text-gray-500">
                {t("financeYearEndClose.dateRange", { from: formatDate(preview.startDate), to: formatDate(preview.endDate) })}
              </span>
              {isClosed ? (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-gray-800 text-white flex items-center gap-1">
                  <FiLock className="w-3 h-3" /> {t("financeYearEndClose.state.closed")}
                </span>
              ) : preview.isLocked ? (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">{t("financeYearEndClose.state.locked")}</span>
              ) : (
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">{t("financeYearEndClose.state.open")}</span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <Stat label={t("financeYearEndClose.stats.totalIncome")} value={formatAmount(preview.totalIncome)} />
              <Stat label={t("financeYearEndClose.stats.totalExpense")} value={formatAmount(preview.totalExpense)} />
              <Stat
                label={netProfit >= 0 ? t("financeYearEndClose.stats.netProfit") : t("financeYearEndClose.stats.netLoss")}
                value={formatAmount(Math.abs(netProfit))}
                tone={netProfit >= 0 ? "profit" : "loss"}
              />
              <Stat label={t("financeYearEndClose.stats.unpostedVouchers")} value={preview.unpostedVoucherCount} />
            </div>

            <div className="border border-gray-200 rounded-md px-3 py-2 mb-5">
              <div className="text-xs text-gray-500">{t("financeYearEndClose.retainedEarnings.label")}</div>
              <div className="text-sm font-medium text-gray-800">
                {preview.retainedEarningsAccountCode
                  ? <><bdi>{preview.retainedEarningsAccountCode}</bdi> - {preview.retainedEarningsAccountName}</>
                  : (
                    <span className="text-amber-700">
                      {t("financeYearEndClose.retainedEarnings.notConfigured")} —{" "}
                      <Link href="/dashboard/financeSystemAccounts" className="underline">
                        {t("financeYearEndClose.retainedEarnings.setUp")}
                      </Link>
                    </span>
                  )}
              </div>
            </div>

            <div className="mb-5">
              <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">{t("financeYearEndClose.checklist.title")}</div>
              {preview.blockers.length === 0 ? (
                <div className="flex items-center gap-2 text-sm text-emerald-700">
                  <FiCheckCircle className="w-4 h-4" /> {t("financeYearEndClose.checklist.ready")}
                </div>
              ) : (
                <ul className="space-y-1.5">
                  {preview.blockers.map((b) => (
                    <li key={b.code} className="flex items-start gap-2 text-sm text-amber-700">
                      <FiAlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>{b.message}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {existing && (
              <div className="border border-gray-200 rounded-md p-3 mb-5 bg-gray-50">
                <div className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">{t("financeYearEndClose.closingEntry.title")}</div>
                <div className="flex items-center gap-3 flex-wrap text-sm">
                  <Link
                    href={`/dashboard/financeVouchers/${existing.closingVoucherId}`}
                    className="font-medium text-primary hover:underline"
                  >
                    {existing.closingVoucherControlNumber ? <bdi>{existing.closingVoucherControlNumber}</bdi> : t("financeYearEndClose.closingEntry.viewVoucher")}
                  </Link>
                  <span className="text-gray-500">{t("financeYearEndClose.closingEntry.status")}: <b className="text-gray-800">{t(`financeYearEndClose.voucherStatus.${keySlug(existing.closingVoucherStatus)}`, { defaultValue: existing.closingVoucherStatus })}</b></span>
                  <span className="text-gray-500">{t("financeYearEndClose.closingEntry.prepared", { date: formatDate(existing.preparedOn) })}</span>
                  {existing.completedOn && <span className="text-gray-500">{t("financeYearEndClose.closingEntry.closedOn", { date: formatDate(existing.completedOn) })}</span>}
                </div>
                {!isClosed && existing.closingVoucherStatus !== "Posted" && (
                  <p className="text-xs text-gray-500 mt-2">
                    {t("financeYearEndClose.closingEntry.approveHint")}
                  </p>
                )}
              </div>
            )}

            {!isClosed && (
              <div className="flex items-center gap-2 flex-wrap border-t border-gray-200 pt-4">
                {!existing && (
                  <>
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      {t("financeYearEndClose.dayBook.label")}
                      <select
                        value={dayBookTypeId}
                        onChange={(e) => setDayBookTypeId(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none"
                      >
                        {journalDayBooks.length === 0 && <option value="">{t("financeYearEndClose.dayBook.none")}</option>}
                        {journalDayBooks.map((d) => (
                          <option key={d.id} value={d.id}>{d.code} - {d.name}</option>
                        ))}
                      </select>
                    </label>
                    <Button
                      variant="danger"
                      onClick={handlePrepare}
                      disabled={isPreparing || !preview.canPrepare || !dayBookTypeId}
                    >
                      {t("financeYearEndClose.prepare.confirm")}
                    </Button>
                  </>
                )}

                {existing && (
                  <>
                    <Button
                      variant="danger"
                      onClick={handleFinalize}
                      disabled={isFinalizing || existing.closingVoucherStatus !== "Posted"}
                    >
                      {t("financeYearEndClose.finalize.button")}
                    </Button>
                    <Button variant="outline" onClick={handleCancel} disabled={isCancelling}>
                      {t("financeYearEndClose.cancelClose.button")}
                    </Button>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default FinanceYearEndClosePage;
