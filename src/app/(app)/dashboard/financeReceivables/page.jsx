"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiRefreshCw, FiDollarSign } from "react-icons/fi";
import Swal from "sweetalert2";
import {
  useReceivableOpenItemsQuery,
  useSyncReceivablesMutation,
  useCreateReceiptMutation,
} from "@/features/api/financeReceivableApi";
import { useDayBookTypesQuery } from "@/features/api/financeVouchersMastersApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import { useTranslation, Trans } from "react-i18next";

const toLocalIso = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

const formatAmount = (value) =>
  Number(value || 0).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    numberingSystem: "latn",
  });

const formatDate = (iso, lang) =>
  !iso ? "" : new Date(iso.length > 10 ? iso : `${iso}T00:00:00`).toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const STATUS_STYLES = {
  Open: "bg-amber-50 text-amber-700",
  PartiallyPaid: "bg-blue-50 text-blue-700",
  Settled: "bg-emerald-50 text-emerald-700",
};

// Accounts Receivable open items and cash application.
//
// Applying cash is deliberately part of this screen rather than a separate one: a cashier is
// looking at what a payer owes at the moment they take the money, and making them re-find the same
// invoices on another page is how misallocations happen. Ticking items builds the receipt, and the
// running total is the receipt's value — there is no separate "receipt amount" field to disagree
// with the allocations.
const FinanceReceivablesPage = () => {
  const t = useT("finance");
  const { i18n } = useTranslation();
  const lang = i18n.language;
  const router = useRouter();
  const [includeSettled, setIncludeSettled] = useState(false);
  const [allocations, setAllocations] = useState({});
  const [dayBookTypeId, setDayBookTypeId] = useState("");
  const [receiptDate, setReceiptDate] = useState(toLocalIso(new Date()));
  const [narration, setNarration] = useState("");

  const { data: itemsResponse, isFetching } = useReceivableOpenItemsQuery({ includeSettled });
  const { data: dayBooksResponse } = useDayBookTypesQuery();
  const [syncReceivables, { isLoading: isSyncing }] = useSyncReceivablesMutation();
  const [createReceipt, { isLoading: isSaving }] = useCreateReceiptMutation();

  const items = itemsResponse?.data ?? [];

  // Only a Cash/Bank day-book carries the implicit Receipt leg the cash debit comes from — the API
  // rejects anything else, so there is no reason to offer it.
  const cashBankDayBooks = useMemo(
    () => (dayBooksResponse?.data ?? []).filter((d) => d.category === "CashBank" && d.isActive),
    [dayBooksResponse],
  );

  const totals = useMemo(() => {
    const outstanding = items.reduce((sum, i) => sum + Number(i.balance || 0), 0);
    const allocated = Object.values(allocations).reduce((sum, v) => sum + (Number(v) || 0), 0);
    return { outstanding, allocated };
  }, [items, allocations]);

  const selectedCount = Object.values(allocations).filter((v) => Number(v) > 0).length;

  const toggleItem = (item) => {
    setAllocations((prev) => {
      const next = { ...prev };
      if (next[item.id] !== undefined) delete next[item.id];
      // Defaulting to the full balance matches the common case — most receipts settle an invoice
      // outright, and the amount stays editable for the ones that don't.
      else next[item.id] = Number(item.balance).toFixed(2);
      return next;
    });
  };

  const setAllocationAmount = (itemId, value) =>
    setAllocations((prev) => ({ ...prev, [itemId]: value }));

  const handleSync = async () => {
    const result = await syncReceivables();
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);

    const { created = 0, alreadyPresent = 0, reopened = 0 } = result.data?.data ?? {};
    const parts = [
      t("financeReceivables.sync.created", { count: created }),
      t("financeReceivables.sync.alreadyPresent", { count: alreadyPresent }),
    ];
    // Worth calling out separately: a re-opened item is an invoice that looked paid and is owed again.
    if (reopened > 0) parts.push(t("financeReceivables.sync.reopened", { count: reopened }));
    handleApiSuccess(parts.join(t("financeReceivables.sync.joiner")));
  };

  const handleCreateReceipt = async () => {
    if (!dayBookTypeId) return handleApiError(t("financeReceivables.messages.chooseBook"));

    const payload = {
      dayBookTypeId,
      receiptDate,
      narration: narration.trim() || "Customer receipt",
      allocations: Object.entries(allocations)
        .filter(([, amount]) => Number(amount) > 0)
        .map(([receivableEntryId, amount]) => ({ receivableEntryId, amount: Number(amount) })),
    };
    if (payload.allocations.length === 0)
      return handleApiError(t("financeReceivables.messages.selectInvoice"));

    const confirmed = await Swal.fire({
      title: t("financeReceivables.confirm.title", { amount: formatAmount(totals.allocated) }),
      text: t("financeReceivables.confirm.text", { count: payload.allocations.length }),
      icon: "question",
      showCancelButton: true,
      confirmButtonText: t("financeReceivables.confirm.confirm"),
      cancelButtonText: t("common.cancel"),
    });
    if (!confirmed.isConfirmed) return;

    const result = await createReceipt(payload);
    if (result?.error) return handleApiError(result.error?.data?.message || result.error);

    const { voucherNumber, totalAllocated, itemsSettled } = result.data?.data ?? {};
    handleApiSuccess(
      t("financeReceivables.messages.receiptCreated", {
        voucher: voucherNumber,
        amount: formatAmount(totalAllocated),
        count: Number(itemsSettled) || 0,
      }),
    );
    setAllocations({});
    setNarration("");
  };

  return (
    <div className="bg-(--main-bg) min-h-[calc(100vh-73px)] mt-18 w-full p-4 md:p-6">
      <div className="flex items-center gap-2 justify-between flex-wrap mb-6">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">{t("financeReceivables.title")}</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {t("financeReceivables.subtitle")}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={includeSettled}
              onChange={(e) => setIncludeSettled(e.target.checked)}
              className="w-4 h-4 accent-[var(--primary)]"
            />
            {t("financeReceivables.showSettled")}
          </label>
          <Button variant="primary" onClick={handleSync} disabled={isSyncing}>
            <FiRefreshCw className={`w-5 h-5 ${isSyncing ? "animate-spin" : ""}`} /> {t("financeReceivables.syncOpenItems")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/financeArAging`)}>
            {t("financeReceivables.aging")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("financeReceivables.exit")}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-white border border-gray-200 rounded-md">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200">
            <div className="text-sm font-semibold text-gray-700">{t("financeReceivables.openItems.title")}</div>
            <div className="text-sm text-gray-500">
              {t("financeReceivables.openItems.outstanding")}{" "}
              <span className="font-semibold text-gray-800 tabular-nums"><bdi>{formatAmount(totals.outstanding)}</bdi></span>
            </div>
          </div>

          {isFetching ? (
            <div className="py-16 text-center text-sm text-gray-400">{t("common.loading")}</div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-400">
              <Trans
                t={t}
                i18nKey="financeReceivables.openItems.empty"
                components={{ strong: <span className="font-medium text-gray-600" /> }}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200 text-gray-600">
                    <th className="p-2.5 w-10"></th>
                    <th className="p-2.5 text-start">{t("financeReceivables.columns.document")}</th>
                    <th className="p-2.5 text-start">{t("financeReceivables.columns.payer")}</th>
                    <th className="p-2.5 text-start">{t("financeReceivables.columns.date")}</th>
                    <th className="p-2.5 text-end">{t("financeReceivables.columns.original")}</th>
                    <th className="p-2.5 text-end">{t("financeReceivables.columns.received")}</th>
                    <th className="p-2.5 text-end">{t("financeReceivables.columns.balance")}</th>
                    <th className="p-2.5 text-center">{t("financeReceivables.columns.overdue")}</th>
                    <th className="p-2.5 text-center">{t("financeReceivables.columns.status")}</th>
                    <th className="p-2.5 text-end w-32">{t("financeReceivables.columns.apply")}</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => {
                    const isSelected = allocations[item.id] !== undefined;
                    const isSettled = item.status === "Settled";
                    return (
                      <tr
                        key={item.id}
                        className={`border-t border-gray-100 ${isSelected ? "bg-blue-50/50" : ""} ${
                          isSettled ? "text-gray-400" : ""
                        }`}
                      >
                        <td className="p-2.5 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={isSettled}
                            onChange={() => toggleItem(item)}
                            className="w-4 h-4 accent-[var(--primary)] disabled:opacity-40"
                          />
                        </td>
                        <td className="p-2.5">
                          <div className="font-medium text-gray-800"><bdi>{item.documentNumber}</bdi></div>
                          <Link
                            href={`/dashboard/financeVouchers/${item.sourceVoucherId}`}
                            className="text-xs text-primary hover:underline"
                          >
                            <bdi>{item.sourceVoucherNumber}</bdi>
                          </Link>
                          {item.sourceModule && (
                            <span className="text-xs text-gray-400 ms-1.5">
                              {t(`financeReceivables.sourceModule.${keySlug(item.sourceModule)}`, { defaultValue: item.sourceModule })}
                            </span>
                          )}
                        </td>
                        <td className="p-2.5">{item.payerName || <span className="text-gray-400">—</span>}</td>
                        <td className="p-2.5 whitespace-nowrap">{formatDate(item.documentDate, lang)}</td>
                        <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(item.originalAmount)}</bdi></td>
                        <td className="p-2.5 text-end tabular-nums"><bdi>{formatAmount(item.allocatedAmount)}</bdi></td>
                        <td className="p-2.5 text-end tabular-nums font-medium text-gray-800">
                          <bdi>{formatAmount(item.balance)}</bdi>
                        </td>
                        <td className="p-2.5 text-center tabular-nums">
                          {item.daysOverdue > 0 ? (
                            <span className={item.daysOverdue > 60 ? "text-red-600 font-medium" : "text-gray-600"}>
                              <bdi>{t("financeReceivables.daysShort", { days: item.daysOverdue })}</bdi>
                            </span>
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                        <td className="p-2.5 text-center">
                          <span
                            className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                              STATUS_STYLES[item.status] ?? "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {t(`financeReceivables.status.${keySlug(item.status)}`, { defaultValue: item.status })}
                          </span>
                        </td>
                        <td className="p-2.5 text-end">
                          {isSelected ? (
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              max={item.balance}
                              value={allocations[item.id]}
                              onChange={(e) => setAllocationAmount(item.id, e.target.value)}
                              className="w-28 px-2 py-1 border border-gray-300 rounded text-sm text-end tabular-nums outline-none focus:ring-1 focus:ring-primary"
                            />
                          ) : (
                            <span className="text-gray-300">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-md h-fit">
          <div className="px-4 py-3 border-b border-gray-200 text-sm font-semibold text-gray-700">{t("financeReceivables.record.title")}</div>
          <div className="p-4 flex flex-col gap-4">
            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financeReceivables.record.book")}
              <select
                value={dayBookTypeId}
                onChange={(e) => setDayBookTypeId(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">{t("financeReceivables.record.selectBook")}</option>
                {cashBankDayBooks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.code} - {d.name}
                  </option>
                ))}
              </select>
              <span className="text-xs text-gray-400">{t("financeReceivables.record.bookHelp")}</span>
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financeReceivables.record.receiptDate")}
              <input
                type="date"
                value={receiptDate}
                onChange={(e) => setReceiptDate(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-sm text-gray-600">
              {t("financeReceivables.record.narration")}
              <input
                type="text"
                value={narration}
                onChange={(e) => setNarration(e.target.value)}
                placeholder="Customer receipt"
                className="px-3 py-2 border border-gray-300 rounded-md text-sm outline-none focus:ring-1 focus:ring-primary"
              />
            </label>

            <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                {t("financeReceivables.record.selected", { count: selectedCount })}
              </div>
              <div className="text-lg font-bold text-gray-900 tabular-nums"><bdi>{formatAmount(totals.allocated)}</bdi></div>
            </div>

            <Button variant="primary" onClick={handleCreateReceipt} disabled={isSaving || selectedCount === 0}>
              <FiDollarSign className="w-5 h-5" /> {isSaving ? t("common.saving") : t("financeReceivables.record.button")}
            </Button>

            <p className="text-xs text-gray-400">
              {t("financeReceivables.record.footnote")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FinanceReceivablesPage;
