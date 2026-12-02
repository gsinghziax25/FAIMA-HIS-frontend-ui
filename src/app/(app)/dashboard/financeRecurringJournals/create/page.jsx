"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GoArrowLeft } from "react-icons/go";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useRecurringJournalByIdQuery,
  useCreateRecurringJournalMutation,
  useUpdateRecurringJournalMutation,
} from "@/features/api/financeRecurringJournalApi";
import { useDayBookTypesQuery } from "@/features/api/financeVouchersMastersApi";
import { useAccountsQuery } from "@/features/api/financeAccountApi";
import { useCostCentresQuery, useAnalysisCodesQuery } from "@/features/api/financeSimpleMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const FREQUENCY_VALUES = ["Monthly", "Quarterly", "Yearly"];

const toIso = (value) => (value ? new Date(value).toISOString().slice(0, 10) : "");

let lineSeq = 0;
const emptyLine = () => ({ key: `l-${++lineSeq}`, accountId: "", drCr: "Dr", amount: "", narration: "", costCentreId: "", analysisCodeId: "" });

const FinanceRecurringJournalCreatePage = () => {
  const t = useT("finance");
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const isEditMode = Boolean(id);

  const { data: existingResponse } = useRecurringJournalByIdQuery(id, { skip: !id, refetchOnMountOrArgChange: true });
  const { data: dayBookTypesResponse } = useDayBookTypesQuery();
  const { data: accountsResponse } = useAccountsQuery();
  const { data: costCentresResponse } = useCostCentresQuery();
  const { data: analysisCodesResponse } = useAnalysisCodesQuery();

  const [createTemplate, { isLoading: isCreating }] = useCreateRecurringJournalMutation();
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateRecurringJournalMutation();

  const [header, setHeader] = useState({
    name: "",
    dayBookTypeId: "",
    narration: "",
    frequency: "Monthly",
    nextRunDate: "",
    endDate: "",
    autoReverseAfterDays: "",
  });
  const [lines, setLines] = useState(() => [emptyLine(), emptyLine()]);
  const [loaded, setLoaded] = useState(false);

  const dayBookOptions = useMemo(
    () => (dayBookTypesResponse?.data ?? []).filter((d) => d.isActive).map((d) => ({ value: d.id, label: `${d.code} - ${d.name}` })),
    [dayBookTypesResponse]
  );
  const accountOptions = useMemo(
    () => (accountsResponse?.data ?? []).filter((a) => a.isActive).map((a) => ({ value: a.id, label: `${a.code} - ${a.name}` })),
    [accountsResponse]
  );
  const costCentreOptions = useMemo(
    () => (costCentresResponse?.data ?? []).filter((c) => c.isActive).map((c) => ({ value: c.id, label: `${c.code} - ${c.name}` })),
    [costCentresResponse]
  );
  const analysisCodeOptions = useMemo(
    () => (analysisCodesResponse?.data ?? []).filter((c) => c.isActive).map((c) => ({ value: c.id, label: `${c.code} - ${c.name}` })),
    [analysisCodesResponse]
  );

  // Populate once when editing; guarded so typing isn't overwritten by a background refetch.
  useEffect(() => {
    const existing = existingResponse?.data;
    if (!existing || loaded) return;

    setHeader({
      name: existing.name ?? "",
      dayBookTypeId: existing.dayBookTypeId ?? "",
      narration: existing.narration ?? "",
      frequency: existing.frequency ?? "Monthly",
      nextRunDate: toIso(existing.nextRunDate),
      endDate: toIso(existing.endDate),
      autoReverseAfterDays: existing.autoReverseAfterDays ?? "",
    });
    setLines(
      (existing.lines ?? []).map((l) => ({
        key: `l-${++lineSeq}`,
        accountId: l.accountId ?? "",
        drCr: l.drCr ?? "Dr",
        amount: l.amount ?? "",
        narration: l.narration ?? "",
        costCentreId: l.costCentreId ?? "",
        analysisCodeId: l.analysisCodeId ?? "",
      }))
    );
    setLoaded(true);
  }, [existingResponse, loaded]);

  useEffect(() => {
    if (!isEditMode && !header.dayBookTypeId && dayBookOptions.length > 0) {
      setHeader((prev) => ({ ...prev, dayBookTypeId: dayBookOptions[0].value }));
    }
  }, [dayBookOptions, header.dayBookTypeId, isEditMode]);

  const setField = (field, value) => setHeader((prev) => ({ ...prev, [field]: value }));
  const setLine = (key, field, value) => setLines((prev) => prev.map((l) => (l.key === key ? { ...l, [field]: value } : l)));
  const addLine = () => setLines((prev) => [...prev, emptyLine()]);
  const removeLine = (key) => setLines((prev) => (prev.length <= 2 ? prev : prev.filter((l) => l.key !== key)));

  const totalDebit = lines.filter((l) => l.drCr === "Dr").reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const totalCredit = lines.filter((l) => l.drCr === "Cr").reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const balanced = Math.round(totalDebit * 100) === Math.round(totalCredit * 100) && totalDebit > 0;

  const handleSave = async () => {
    if (!header.name.trim()) return handleApiError(t("financeRecurringJournals.create.messages.nameRequired"));
    if (!header.dayBookTypeId) return handleApiError(t("financeRecurringJournals.create.messages.dayBookRequired"));
    if (!header.nextRunDate) return handleApiError(t("financeRecurringJournals.create.messages.nextRunRequired"));
    if (lines.some((l) => !l.accountId)) return handleApiError(t("financeRecurringJournals.create.messages.lineAccountRequired"));
    if (lines.some((l) => !(Number(l.amount) > 0))) return handleApiError(t("financeRecurringJournals.create.messages.lineAmountRequired"));
    if (!balanced) {
      return handleApiError(
        t("financeRecurringJournals.create.messages.mustBalance", {
          debit: formatAmount(totalDebit),
          credit: formatAmount(totalCredit),
        })
      );
    }

    const payload = {
      name: header.name.trim(),
      dayBookTypeId: header.dayBookTypeId,
      narration: header.narration?.trim() ?? "",
      frequency: header.frequency,
      nextRunDate: header.nextRunDate,
      endDate: header.endDate || null,
      autoReverseAfterDays: header.autoReverseAfterDays === "" ? null : Number(header.autoReverseAfterDays),
      lines: lines.map((l) => ({
        accountId: l.accountId,
        drCr: l.drCr,
        amount: Number(l.amount),
        narration: l.narration || null,
        costCentreId: l.costCentreId || null,
        analysisCodeId: l.analysisCodeId || null,
      })),
    };

    const result = isEditMode ? await updateTemplate({ id, ...payload }) : await createTemplate(payload);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);

    handleApiSuccess(t(isEditMode ? "financeRecurringJournals.create.messages.updated" : "financeRecurringJournals.create.messages.created"));
    router.push("/dashboard/financeRecurringJournals");
  };

  const isSaving = isCreating || isUpdating;

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full">
      <div className="flex items-center justify-between gap-3 flex-wrap px-4 md:px-6 py-3 border-b border-gray-200 bg-white">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/dashboard/financeRecurringJournals" className="text-gray-400 hover:text-gray-600 shrink-0">
            <GoArrowLeft className="w-5 h-5 rtl:rotate-180" />
          </Link>
          <h1 className="text-base font-semibold text-gray-800 truncate">
            {isEditMode ? t("financeRecurringJournals.create.editTitle") : t("financeRecurringJournals.create.newTitle")}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={() => router.push("/dashboard/financeRecurringJournals")}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" size="sm" onClick={handleSave} disabled={isSaving}>
            {t("financeRecurringJournals.create.save")}
          </Button>
        </div>
      </div>

      <div className="p-4 md:p-6 max-w-5xl">
        <div className="rounded-md border border-gray-200 bg-white p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <label className="text-sm">
              <span className="text-gray-600">{t("financeRecurringJournals.create.form.name")}</span>
              <input
                type="text"
                value={header.name}
                onChange={(e) => setField("name", e.target.value)}
                placeholder={t("financeRecurringJournals.create.form.namePlaceholder")}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="text-sm">
              <span className="text-gray-600">{t("financeRecurringJournals.create.form.dayBook")}</span>
              <select
                value={header.dayBookTypeId}
                onChange={(e) => setField("dayBookTypeId", e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none"
              >
                <option value="">{t("financeRecurringJournals.create.form.select")}</option>
                {dayBookOptions.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="text-gray-600">{t("financeRecurringJournals.create.form.frequency")}</span>
              <select
                value={header.frequency}
                onChange={(e) => setField("frequency", e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none"
              >
                {FREQUENCY_VALUES.map((f) => (
                  <option key={f} value={f}>{t(`financeRecurringJournals.frequency.${keySlug(f)}`, { defaultValue: f })}</option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              <span className="text-gray-600">{t("financeRecurringJournals.create.form.nextRunDate")}</span>
              <input
                type="date"
                value={header.nextRunDate}
                onChange={(e) => setField("nextRunDate", e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="text-sm">
              <span className="text-gray-600">{t("financeRecurringJournals.create.form.endDate")}</span>
              <input
                type="date"
                value={header.endDate}
                onChange={(e) => setField("endDate", e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="text-sm">
              <span className="text-gray-600">{t("financeRecurringJournals.create.form.autoReverseAfterDays")}</span>
              <input
                type="number"
                min="1"
                value={header.autoReverseAfterDays}
                onChange={(e) => setField("autoReverseAfterDays", e.target.value)}
                placeholder={t("financeRecurringJournals.create.form.autoReversePlaceholder")}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="text-sm sm:col-span-2 lg:col-span-3">
              <span className="text-gray-600">{t("financeRecurringJournals.create.form.narration")}</span>
              <input
                type="text"
                value={header.narration}
                onChange={(e) => setField("narration", e.target.value)}
                className="mt-1 w-full border border-gray-300 rounded-md px-3 py-2 text-sm outline-none"
              />
            </label>
          </div>

          <div className="border-t border-gray-200 mt-4 pt-3">
            <div className="flex items-center justify-between gap-3 flex-wrap mb-2">
              <span className="text-xs font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-500">{t("financeRecurringJournals.create.lines")}</span>
              <button type="button" onClick={addLine} className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
                <FiPlus className="w-3.5 h-3.5" /> {t("financeRecurringJournals.create.addLine")}
              </button>
            </div>

            <div className="space-y-2">
              {lines.map((line) => (
                <div key={line.key} className="grid grid-cols-12 gap-2 items-center border border-gray-200 rounded-md px-3 py-2">
                  <select
                    value={line.accountId}
                    onChange={(e) => setLine(line.key, "accountId", e.target.value)}
                    className="col-span-12 sm:col-span-4 text-sm border border-gray-200 rounded px-2 py-1.5 outline-none"
                  >
                    <option value="">{t("financeRecurringJournals.create.selectAccount")}</option>
                    {accountOptions.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>

                  <select
                    value={line.drCr}
                    onChange={(e) => setLine(line.key, "drCr", e.target.value)}
                    className="col-span-3 sm:col-span-1 text-sm border border-gray-200 rounded px-2 py-1.5 outline-none"
                  >
                    <option value="Dr">{t("financeRecurringJournals.create.dr")}</option>
                    <option value="Cr">{t("financeRecurringJournals.create.cr")}</option>
                  </select>

                  <input
                    type="number"
                    step="any"
                    placeholder={t("financeRecurringJournals.create.amount")}
                    value={line.amount}
                    onChange={(e) => setLine(line.key, "amount", e.target.value)}
                    className="col-span-4 sm:col-span-2 text-end text-sm border border-gray-200 rounded px-2 py-1.5 outline-none tabular-nums"
                  />

                  <select
                    value={line.costCentreId}
                    onChange={(e) => setLine(line.key, "costCentreId", e.target.value)}
                    className="col-span-5 sm:col-span-2 text-sm border border-gray-200 rounded px-2 py-1.5 outline-none"
                  >
                    <option value="">{t("financeRecurringJournals.create.costCentre")}</option>
                    {costCentreOptions.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>

                  <select
                    value={line.analysisCodeId}
                    onChange={(e) => setLine(line.key, "analysisCodeId", e.target.value)}
                    className="col-span-11 sm:col-span-2 text-sm border border-gray-200 rounded px-2 py-1.5 outline-none"
                  >
                    <option value="">{t("financeRecurringJournals.create.analysis")}</option>
                    {analysisCodeOptions.map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => removeLine(line.key)}
                    disabled={lines.length <= 2}
                    title={lines.length <= 2 ? t("financeRecurringJournals.create.minLines") : t("financeRecurringJournals.create.removeLine")}
                    className="col-span-1 flex justify-center text-gray-400 hover:text-red-500 disabled:opacity-30 disabled:hover:text-gray-400"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-4 mt-3 text-sm">
              <span className="text-gray-500">{t("financeRecurringJournals.create.dr")} <b className="text-gray-800 tabular-nums"><bdi>{formatAmount(totalDebit)}</bdi></b></span>
              <span className="text-gray-500">{t("financeRecurringJournals.create.cr")} <b className="text-gray-800 tabular-nums"><bdi>{formatAmount(totalCredit)}</bdi></b></span>
              <span className={`font-medium ${balanced ? "text-emerald-600" : "text-amber-600"}`}>
                {balanced ? t("financeRecurringJournals.create.balanced") : t("financeRecurringJournals.create.mustBalance")}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceRecurringJournalCreatePage;
