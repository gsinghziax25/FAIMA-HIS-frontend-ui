"use client";

import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import {
  useGetInvoicePaymentSummaryQuery,
  useRecordInvoicePaymentMutation,
  useVoidInvoiceReceiptMutation,
} from "@/features/api/invoiceReceiptApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { formatMoney } from "@/lib/billing/currency";
import { printInvoicePaymentReceipt } from "@/lib/billing/printReceipt";
import { labelClass, inputClass } from "./billingShared";
import { PaymentStateChip } from "./PaymentStateChip";
import CardPayment from "./CardPayment";
import PaymentSuccessDialog from "./PaymentSuccessDialog";

const MODES = [
  { value: "Cash", key: "cash" },
  { value: "Card", key: "card" },
  { value: "BankTransfer", key: "bankTransfer" },
  { value: "Cheque", key: "cheque" },
  { value: "Other", key: "other" },
];
const REFERENCE_MODES = ["Card", "BankTransfer", "Cheque"];

const errorText = (error, fallback) =>
  error?.data || error?.error
    ? error
    : typeof error?.message === "string" && error.message
    ? error.message
    : fallback;

// Payment capture for ONE invoice: shows the invoice position (total / paid / balance), takes a
// payment (partial payments allowed, never above the balance) and lists the receipts with
// print + void. Oracle Health Patient Accounting payment posting; FHIR PaymentReconciliation.
// Read-only (receipts + print) when `canCollect` is false.
export default function PaymentDialog({
  invoiceId,
  open,
  onClose,
  canCollect = true,
  onChanged,
  initialMode = "Cash",
}) {
  const t = useT("billing");
  const {
    data: res,
    isFetching,
    isError,
  } = useGetInvoicePaymentSummaryQuery(invoiceId, {
    skip: !open || !invoiceId,
  });
  const summary = res?.data ?? null;
  const [record, { isLoading: recording }] = useRecordInvoicePaymentMutation();
  const [voidReceipt, { isLoading: voiding }] = useVoidInvoiceReceiptMutation();

  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState(initialMode);
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmedReceipt, setConfirmedReceipt] = useState(null);
  const [voidTarget, setVoidTarget] = useState(null);
  const [voidReason, setVoidReason] = useState("");

  const balance = Number(summary?.balance ?? 0);
  useEffect(() => {
    if (open) setAmount(balance > 0 ? String(balance) : "");
  }, [open, balance, invoiceId]);
  useEffect(() => {
    if (!open) {
      setMode(initialMode);
      setReference("");
      setNotes("");
      setVoidTarget(null);
      setVoidReason("");
      setConfirmedReceipt(null);
    }
  }, [open, initialMode]);

  const amountNum = Number(amount);
  const amountValid =
    Number.isFinite(amountNum) &&
    amountNum > 0 &&
    amountNum <= balance + 0.0001;
  const needsReference = REFERENCE_MODES.includes(mode);
  const canSubmit =
    canCollect &&
    amountValid &&
    (!needsReference || reference.trim()) &&
    !recording &&
    balance > 0;

  const modeLabel = (value) => {
    const m = MODES.find((x) => x.value === value);
    return m ? t(`payments.dialog.modes.${m.key}`) : value;
  };

  const handleRecord = async () => {
    if (!canSubmit) return;
    try {
      const r = await record({
        invoiceId,
        amount: Math.round(amountNum * 100) / 100,
        paymentMode: mode,
        reference: reference.trim() || null,
        notes: notes.trim() || null,
      }).unwrap();
      if (r?.success === false || Number(r?.status) >= 400) throw r;
      const receipt = r?.data ?? r;
      if (
        receipt?.id &&
        receipt.amount != null &&
        (!receipt.status || receipt.status === "Posted")
      ) {
        setConfirmedReceipt(receipt);
      } else {
        handleApiSuccess(
          t("payments.dialog.recorded", { receiptNo: receipt?.receiptNo || "" })
        );
      }
      setReference("");
      setNotes("");
      onChanged?.();
    } catch (error) {
      handleApiError(errorText(error, t("payments.dialog.failed")));
    }
  };

  const handleVoid = async () => {
    const reason = voidReason.trim();
    if (!voidTarget || reason.length < 5) return;
    try {
      await voidReceipt({ receiptId: voidTarget.id, reason }).unwrap();
      handleApiSuccess(t("payments.receipts.voidDone"));
      setVoidTarget(null);
      setVoidReason("");
      onChanged?.();
    } catch (error) {
      handleApiError(errorText(error, t("payments.receipts.voidFailed")));
    }
  };

  const handlePrint = (receipt) =>
    printInvoicePaymentReceipt(
      receipt,
      summary,
      t,
      modeLabel(receipt.paymentMode)
    );

  if (open && confirmedReceipt) {
    return (
      <PaymentSuccessDialog
        receipt={confirmedReceipt}
        summary={summary}
        onClose={() => setConfirmedReceipt(null)}
      />
    );
  }

  if (open && initialMode === "Card" && canCollect) {
    return (
      <CardPayment
        invoiceId={invoiceId}
        onBack={onClose}
        summary={summary}
        isFetching={isFetching}
        isError={isError}
        amount={amount}
        setAmount={setAmount}
        amountValid={amountValid}
        reference={reference}
        setReference={setReference}
        notes={notes}
        setNotes={setNotes}
        recording={recording}
        canSubmit={canSubmit}
        onRecord={handleRecord}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? null : onClose?.())}>
      <DialogContent className="max-w-lg p-6">
        <DialogHeader className="">
          <DialogTitle className="">{t("payments.dialog.title")}</DialogTitle>
          <DialogDescription className="">
            {summary
              ? t("payments.dialog.invoiceLine", {
                  no: summary.invoiceNo || "",
                  name: summary.patientName || "",
                })
              : isError
              ? t("payments.dialog.loadFailed")
              : ""}
          </DialogDescription>
        </DialogHeader>

        {summary && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3 text-center">
              <div>
                <p className="text-[11px] text-gray-500">
                  {t("payments.total")}
                </p>
                <p className="text-sm font-semibold text-gray-800">
                  <bdi>{formatMoney(summary.total)}</bdi>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-gray-500">
                  {t("payments.paid")}
                </p>
                <p className="text-sm font-semibold text-green-700">
                  <bdi>{formatMoney(summary.paid)}</bdi>
                </p>
              </div>
              <div>
                <p className="text-[11px] text-gray-500">
                  {t("payments.balance")}
                </p>
                <p className="text-sm font-semibold text-red-600">
                  <bdi>{formatMoney(summary.balance)}</bdi>
                </p>
              </div>
            </div>

            {canCollect && balance > 0 && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>
                      {t("payments.dialog.amount")}{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className={inputClass}
                    />
                    <p
                      className={`mt-1 text-[11px] ${
                        amount && !amountValid
                          ? "text-red-600"
                          : "text-gray-400"
                      }`}
                    >
                      {amount && !amountValid
                        ? t("payments.dialog.amountInvalid", {
                            balance: formatMoney(balance),
                          })
                        : t("payments.dialog.amountHint", {
                            balance: formatMoney(balance),
                          })}
                    </p>
                  </div>
                  <div>
                    <label className={labelClass}>
                      {t("payments.dialog.mode")}
                    </label>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                      className={inputClass}
                    >
                      {MODES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {t(`payments.dialog.modes.${m.key}`)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                {(needsReference || mode === "Other") && (
                  <div>
                    <label className={labelClass}>
                      {t("payments.dialog.reference")}{" "}
                      {needsReference && (
                        <span className="text-red-500">*</span>
                      )}
                    </label>
                    <input
                      maxLength={100}
                      value={reference}
                      onChange={(e) => setReference(e.target.value)}
                      placeholder={t("payments.dialog.referencePlaceholder")}
                      className={inputClass}
                    />
                  </div>
                )}
                <div>
                  <label className={labelClass}>
                    {t("payments.dialog.notes")}
                  </label>
                  <input
                    maxLength={300}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    type="button"
                    variant="danger"
                    disabled={!canSubmit}
                    onClick={handleRecord}
                  >
                    {recording
                      ? t("payments.dialog.recording")
                      : t("payments.dialog.record")}
                  </Button>
                </div>
              </div>
            )}
            {balance <= 0 && (
              <p className="rounded-lg border border-green-200 bg-green-50 p-2.5 text-sm text-green-700">
                {t("payments.dialog.fullyPaid")}
              </p>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className={labelClass}>
                  {t("payments.receipts.title")}
                </span>
                <PaymentStateChip state={summary.state} />
              </div>
              {summary.receipts.length === 0 ? (
                <p className="text-xs text-gray-400">
                  {t("payments.receipts.none")}
                </p>
              ) : (
                <div className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                  {summary.receipts.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            r.status === "Voided"
                              ? "text-gray-400 line-through"
                              : "text-gray-800"
                          }`}
                        >
                          <bdi>{r.receiptNo}</bdi> ·{" "}
                          <bdi>{formatMoney(r.amount)}</bdi>
                        </p>
                        <p className="truncate text-[11px] text-gray-500">
                          {modeLabel(r.paymentMode)}
                          {r.reference ? ` · ${r.reference}` : ""}
                          {r.status === "Voided"
                            ? ` · ${t("payments.receipts.voided")}: ${
                                r.voidReason || ""
                              }`
                            : ""}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-3">
                        <button
                          type="button"
                          onClick={() => handlePrint(r)}
                          className="text-xs font-medium text-[#446986] hover:underline"
                        >
                          {t("payments.receipts.print")}
                        </button>
                        {canCollect && r.status === "Posted" && (
                          <button
                            type="button"
                            onClick={() => setVoidTarget(r)}
                            className="text-xs font-medium text-red-600 hover:underline"
                          >
                            {t("payments.receipts.void")}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {voidTarget && (
              <div className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-3">
                <label className={labelClass}>
                  {t("payments.receipts.voidReason")}{" "}
                  <bdi>({voidTarget.receiptNo})</bdi>{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={voidReason}
                  onChange={(e) => setVoidReason(e.target.value)}
                  placeholder={t("payments.receipts.voidReasonPlaceholder")}
                  className={inputClass}
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={voiding}
                    onClick={() => {
                      setVoidTarget(null);
                      setVoidReason("");
                    }}
                  >
                    {t("payments.receipts.keep")}
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    disabled={voiding || voidReason.trim().length < 5}
                    onClick={handleVoid}
                  >
                    {t("payments.receipts.voidConfirm")}
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
        {!summary && isFetching && (
          <p className="py-6 text-center text-sm text-gray-400">…</p>
        )}

        <DialogFooter className="">
          <Button type="button" variant="outline" onClick={() => onClose?.()}>
            {t("payments.dialog.close")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
