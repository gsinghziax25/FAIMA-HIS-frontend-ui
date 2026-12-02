"use client";

import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/Dialog";
import { formatMoney } from "@/lib/billing/currency";
import { printInvoicePaymentReceipt } from "@/lib/billing/printReceipt";
import { useLocaleFormat } from "@/lib/i18n/format";
import { useT } from "@/lib/i18n/useT";

export default function PaymentSuccessDialog({
  receipt,
  summary,
  paymentId,
  awaitingReceipt = false,
  onClose,
}) {
  const t = useT("billing");
  const { date } = useLocaleFormat();
  const mode = receipt.paymentMode;
  const modeKey = { Cash: "cash", Card: "card", BankTransfer: "bankTransfer", Cheque: "cheque", Other: "other" }[mode];
  const modeLabel = modeKey ? t(`payments.dialog.modes.${modeKey}`) : mode;
  const rows = [
    [t("payments.doc.receiptNo"), receipt.receiptNo],
    [t("payments.selection.patientName"), summary?.patientName],
    [t("payments.selection.invoiceNumber"), summary?.invoiceNo],
    [t("payments.success.paymentId"), paymentId || receipt.paymentId || receipt.id],
    [t("payments.dialog.mode"), modeLabel],
    [t("payments.doc.date"), receipt.paymentDate && date(receipt.paymentDate)],
  ];

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-md gap-0 overflow-y-auto rounded-xl border border-slate-200 bg-white text-[#1E3553]"
        closeClassName="start-auto end-4 [&_svg]:size-4 [&_svg]:text-slate-600"
      >
        <header className="px-5 pb-4 pt-6 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <Check className="size-6" aria-hidden="true" />
          </div>
          <DialogTitle className="text-lg font-semibold">{t("payments.success.title")}</DialogTitle>
          <DialogDescription className="mt-1">{t(awaitingReceipt ? "payments.success.awaitingReceipt" : "payments.success.description")}</DialogDescription>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            <bdi>{formatMoney(receipt.amount)}</bdi>
          </p>
        </header>
        <dl className="mx-5 mb-5 divide-y divide-slate-100 rounded-lg border border-slate-200 px-3 text-sm">
          {rows.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-3 py-2">
              <dt className="text-slate-600">{label}</dt>
              <dd className="min-w-0 break-words text-end font-semibold"><bdi>{value || "—"}</bdi></dd>
            </div>
          ))}
        </dl>
        <DialogFooter className="grid grid-cols-2 gap-2 border-t border-slate-200 px-5 py-3 sm:justify-stretch">
          <Button variant="outline" onClick={onClose}>{t("common.close")}</Button>
          <Button variant="danger" disabled={!receipt.receiptNo} onClick={() => printInvoicePaymentReceipt(receipt, summary, t, modeLabel)}>
            {t("payments.success.viewReceipt")}
            <ArrowRight className="rtl:rotate-180" aria-hidden="true" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
