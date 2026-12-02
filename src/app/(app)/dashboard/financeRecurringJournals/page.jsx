"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiPlus, FiPlay, FiRotateCcw, FiTrash2, FiEdit2 } from "react-icons/fi";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  useRecurringJournalsQuery,
  useDeleteRecurringJournalMutation,
  useGenerateRecurringJournalMutation,
  useGenerateDueRecurringJournalsMutation,
  useAutoReverseCandidatesQuery,
  useRunAutoReversalsMutation,
} from "@/features/api/financeRecurringJournalApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { keySlug } from "@/lib/i18n/slug";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Shows the outcome of a bulk run without a wall of toasts — a run can succeed for some templates
// and fail for others (locked period, deactivated account), and each needs its own line.
// `t` = useT("finance")
const showRunSummary = (t, title, results) => {
  const rows = results
    .map((r) => {
      const detail = r.success ? (r.voucherNumber ?? t("financeRecurringJournals.run.created")) : (r.message ?? t("financeRecurringJournals.run.failed"));
      const colour = r.success ? "#047857" : "#b45309";
      return `<tr><td style="padding:3px 8px;text-align:start">${r.name}</td><td style="padding:3px 8px;text-align:start;color:${colour}">${detail}</td></tr>`;
    })
    .join("");

  return Swal.fire({
    title,
    html: results.length
      ? `<table style="width:100%;font-size:13px;border-collapse:collapse">${rows}</table>`
      : `<p style='font-size:13px'>${t("financeRecurringJournals.run.nothingDue")}</p>`,
    icon: results.some((r) => !r.success) ? "warning" : "success",
    confirmButtonText: t("common.close"),
  });
};

const FinanceRecurringJournalsPage = () => {
  const t = useT("finance");
  const { date: formatDate } = useLocaleFormat();
  const router = useRouter();
  const [asOfDate, setAsOfDate] = useState("");

  const { data: response, isLoading } = useRecurringJournalsQuery(undefined, { refetchOnMountOrArgChange: true });
  const { data: candidatesResponse } = useAutoReverseCandidatesQuery(asOfDate || undefined, {
    refetchOnMountOrArgChange: true,
  });

  const [deleteTemplate] = useDeleteRecurringJournalMutation();
  const [generateOne, { isLoading: isGeneratingOne }] = useGenerateRecurringJournalMutation();
  const [generateDue, { isLoading: isGeneratingDue }] = useGenerateDueRecurringJournalsMutation();
  const [runAutoReversals, { isLoading: isReversing }] = useRunAutoReversalsMutation();

  const templates = useMemo(() => response?.data ?? [], [response]);
  const candidates = useMemo(() => candidatesResponse?.data ?? [], [candidatesResponse]);
  const dueCount = templates.filter((tpl) => tpl.isDue).length;

  const handleGenerateOne = async (template) => {
    const result = await generateOne(template.id);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);

    const data = result.data?.data;
    if (data?.success) handleApiSuccess(t("financeRecurringJournals.messages.generatedDraft", { voucher: data.voucherNumber }));
    else handleApiError(data?.message ?? t("financeRecurringJournals.messages.generationFailed"));
  };

  const handleGenerateDue = async () => {
    const confirmed = await Swal.fire({
      title: t("financeRecurringJournals.generateDueConfirm.title", { count: dueCount }),
      text: t("financeRecurringJournals.generateDueConfirm.text"),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("financeRecurringJournals.generateDueConfirm.confirm"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await generateDue(asOfDate || undefined);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    await showRunSummary(t, t("financeRecurringJournals.run.generationComplete"), result.data?.data?.results ?? []);
  };

  const handleRunReversals = async () => {
    const confirmed = await Swal.fire({
      title: t("financeRecurringJournals.reverseConfirm.title", { count: candidates.length }),
      text: t("financeRecurringJournals.reverseConfirm.text"),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("financeRecurringJournals.reverseConfirm.confirm"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await runAutoReversals(asOfDate || undefined);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    await showRunSummary(t, t("financeRecurringJournals.run.reversalsComplete"), result.data?.data?.results ?? []);
  };

  const handleDelete = async (template) => {
    const confirmed = await Swal.fire({
      title: t("financeRecurringJournals.deleteConfirm.title", { name: template.name }),
      text: t("financeRecurringJournals.deleteConfirm.text"),
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: t("common.delete"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await deleteTemplate(template.id);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);
    handleApiSuccess(t("financeRecurringJournals.messages.deleted"));
  };

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between mb-3 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeRecurringJournals.list.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeRecurringJournals.list.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("financeRecurringJournals.list.asOf")}
            <input
              type="date"
              value={asOfDate}
              onChange={(e) => setAsOfDate(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none"
            />
          </label>
          <Button variant="danger" onClick={() => router.push(`/dashboard/financeRecurringJournals/create`)}>
            <FiPlus className="w-5 h-5" /> {t("financeRecurringJournals.list.newTemplate")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeRecurringJournals.list.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4 mt-3">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-600">{t("financeRecurringJournals.list.templates")}</h2>
          <Button variant="primary" size="sm" onClick={handleGenerateDue} disabled={isGeneratingDue || dueCount === 0}>
            <FiPlay className="w-4 h-4" /> {t("financeRecurringJournals.list.generateDue")} (<bdi>{dueCount}</bdi>)
          </Button>
        </div>

        {isLoading ? (
          <div className="py-10 text-center text-sm text-gray-400">{t("common.loading")}</div>
        ) : templates.length === 0 ? (
          <div className="py-10 text-center text-sm text-gray-400">
            {t("financeRecurringJournals.list.empty")}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.name")}</th>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.dayBook")}</th>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.frequency")}</th>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.nextRun")}</th>
                  <th className="p-2.5 text-end">{t("financeRecurringJournals.columns.amount")}</th>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.autoReverse")}</th>
                  <th className="p-2.5 text-end">{t("financeRecurringJournals.columns.generated")}</th>
                  <th className="p-2.5 text-end">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody>
                {templates.map((tpl) => (
                  <tr key={tpl.id} className="border-t border-gray-200">
                    <td className="p-2.5">
                      <div className="font-medium text-gray-800">{tpl.name}</div>
                      {tpl.narration && <div className="text-xs text-gray-500">{tpl.narration}</div>}
                    </td>
                    <td className="p-2.5">{tpl.dayBookTypeCode}</td>
                    <td className="p-2.5">{t(`financeRecurringJournals.frequency.${keySlug(tpl.frequency)}`, { defaultValue: tpl.frequency })}</td>
                    <td className="p-2.5">
                      <span className="flex items-center gap-2">
                        <bdi>{formatDate(tpl.nextRunDate)}</bdi>
                        {tpl.isDue && (
                          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">{t("financeRecurringJournals.list.due")}</span>
                        )}
                      </span>
                    </td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(tpl.totalDebit)}</bdi></td>
                    <td className="p-2.5">{tpl.autoReverseAfterDays ? t("financeRecurringJournals.list.afterDays", { count: tpl.autoReverseAfterDays }) : "—"}</td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{tpl.generatedCount}</bdi></td>
                    <td className="p-2.5">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => handleGenerateOne(tpl)}
                          disabled={isGeneratingOne}
                          title={t("financeRecurringJournals.list.generateNow")}
                          className="text-gray-400 hover:text-primary"
                        >
                          <FiPlay className="w-4 h-4" />
                        </button>
                        <Link
                          href={`/dashboard/financeRecurringJournals/create?id=${tpl.id}`}
                          title={t("common.edit")}
                          className="text-gray-400 hover:text-primary"
                        >
                          <FiEdit2 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(tpl)}
                          title={t("common.delete")}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white border border-gray-200 rounded-md p-4 mt-4">
        <div className="flex items-center justify-between gap-3 flex-wrap mb-3">
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-600">{t("financeRecurringJournals.list.accruals")}</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {t("financeRecurringJournals.list.accrualsHint")}
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={handleRunReversals} disabled={isReversing || candidates.length === 0}>
            <FiRotateCcw className="w-4 h-4" /> {t("financeRecurringJournals.list.runReversals")} (<bdi>{candidates.length}</bdi>)
          </Button>
        </div>

        {candidates.length === 0 ? (
          <div className="py-8 text-center text-sm text-gray-400">{t("financeRecurringJournals.list.nothingToReverse")}</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.voucher")}</th>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.dated")}</th>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.reversesOn")}</th>
                  <th className="p-2.5 text-end">{t("financeRecurringJournals.columns.amount")}</th>
                  <th className="p-2.5 text-start">{t("financeRecurringJournals.columns.narration")}</th>
                </tr>
              </thead>
              <tbody>
                {candidates.map((c) => (
                  <tr key={c.voucherId} className="border-t border-gray-200">
                    <td className="p-2.5">
                      <Link href={`/dashboard/financeVouchers/${c.voucherId}`} className="font-medium text-primary hover:underline">
                        <bdi>{c.voucherNumber}</bdi>
                      </Link>
                    </td>
                    <td className="p-2.5"><bdi>{formatDate(c.voucherDate)}</bdi></td>
                    <td className="p-2.5"><bdi>{formatDate(c.autoReverseOn)}</bdi></td>
                    <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(c.amount)}</bdi></td>
                    <td className="p-2.5 text-gray-600">{c.narration}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default FinanceRecurringJournalsPage;
