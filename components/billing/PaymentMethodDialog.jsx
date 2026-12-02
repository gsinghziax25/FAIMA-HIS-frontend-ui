"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, CreditCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/Dialog";
import PaymentDialog from "@/components/billing/PaymentDialog";
import { useGetInvoicePaymentSummaryQuery } from "@/features/api/invoiceReceiptApi";
import { formatMoney } from "@/lib/billing/currency";
import { useT } from "@/lib/i18n/useT";

const methods = [
  { value: "Cash", label: "cash", Icon: Banknote },
  { value: "Card", label: "card", Icon: CreditCard },
];

export default function PaymentMethodDialog({
  invoiceId,
  onChooseCard,
  initialMethod = "Cash",
  walkIn,
  appointment,
}) {
  const t = useT("billing");
  const router = useRouter();
  const invoiceHref = invoiceId
    ? `/dashboard/invoiceView?InvoiceId=${encodeURIComponent(invoiceId)}`
    : "/dashboard/invoiceCreation";
  const appointmentHref = walkIn
    ? `/dashboard/appointmentCreation?tab=walkin&${new URLSearchParams({
        walkIn,
      })}`
    : appointment && "/dashboard/appointmentCreation";
  const [method, setMethod] = useState(initialMethod);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { currentData, isFetching, isError } = useGetInvoicePaymentSummaryQuery(
    invoiceId,
    {
      skip: !invoiceId,
      refetchOnMountOrArgChange: true,
    }
  );
  const summary = currentData?.data;
  const canContinue = Boolean(
    invoiceId && summary?.balance > 0 && !isFetching && !isError
  );

  if (dialogOpen) {
    return (
      <PaymentDialog
        invoiceId={invoiceId}
        open={dialogOpen}
        initialMode={method}
        onClose={() => setDialogOpen(false)}
      />
    );
  }

  return (
    <Dialog open onOpenChange={(open) => !open && router.replace(invoiceHref)}>
      <DialogContent
        closeClassName="end-3 top-3 p-2 [&_svg]:size-4 [&_svg]:text-slate-700 sm:end-4 sm:top-4"
        className="block max-h-[calc(100dvh-2rem)] w-[calc(100%_-_2rem)] max-w-xl overflow-y-auto rounded-xl border border-slate-200 bg-white text-[#1E3553]"
      >
        <header className="px-5 pb-4 pt-5 pe-12 sm:px-6 sm:pe-14">
          <DialogTitle className="text-lg font-semibold leading-6">
            {t("payments.selection.title")}
          </DialogTitle>
          <DialogDescription className="mt-1 text-sm text-slate-600">
            {t("payments.selection.description")}
          </DialogDescription>
        </header>

        <div className="px-5 pb-5 sm:px-6">
          {summary && !isError ? (
            <>
              <div className="rounded-lg border border-slate-200 bg-slate-50/50 px-3 pb-1 pt-3 sm:px-4">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">
                    {t("payments.selection.summary")}
                  </h2>
                  <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700">
                    {t("payments.selection.badge")}
                  </span>
                </div>
                <dl className="divide-y divide-slate-200 text-sm">
                  {[
                    ["invoiceNumber", summary.invoiceNo],
                    ["patientName", summary.patientName],
                    ["outstanding", formatMoney(summary.balance)],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-baseline justify-between gap-4 py-2"
                    >
                      <dt className="text-slate-500">
                        {t(`payments.selection.${label}`)}
                      </dt>
                      <dd className="text-end font-semibold text-[#1E3553]">
                        <bdi>{value || "—"}</bdi>
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {Number(summary.balance) > 0 ? (
                <fieldset className="mt-5">
                  <legend className="mb-2.5 text-sm font-semibold">
                    {t("payments.selection.choose")}
                  </legend>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {methods.map(({ value, label, Icon }) => (
                      <label key={value} className="cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={value}
                          checked={method === value}
                          onChange={() => setMethod(value)}
                          className="peer sr-only"
                        />
                        <span className="relative flex h-full min-h-20 items-center gap-2.5 rounded-lg border border-slate-300 p-3 pe-8 transition-colors hover:border-red-400 peer-checked:border-red-600 peer-checked:bg-red-50/50 peer-focus-visible:ring-2 peer-focus-visible:ring-red-500">
                          <span
                            className={
                              method === value
                                ? "rounded-lg bg-red-100 p-2 text-red-600"
                                : "rounded-lg bg-slate-100 p-2 text-[#1E3553]"
                            }
                          >
                            <Icon className="size-5" aria-hidden="true" />
                          </span>
                          <span className="flex flex-col gap-0.5">
                            <span className="text-sm font-semibold">
                              {t(`payments.dialog.modes.${label}`)}
                            </span>
                            <span className="text-xs text-slate-600">
                              {t(`payments.selection.${label}Hint`)}
                            </span>
                          </span>
                          <span
                            aria-hidden="true"
                            className={
                              method === value
                                ? "absolute end-3 top-3 size-4 rounded-full border-4 border-red-600 bg-white"
                                : "absolute end-3 top-3 size-4 rounded-full border-2 border-slate-300 bg-white"
                            }
                          />
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ) : (
                <p className="mt-5 rounded-lg bg-green-50 p-3 text-sm text-green-700">
                  {t("payments.dialog.fullyPaid")}
                </p>
              )}
            </>
          ) : (
            <p role="status" className="py-5 text-sm text-gray-600">
              {isFetching
                ? t("payments.selection.loading")
                : t("payments.dialog.loadFailed")}
            </p>
          )}
        </div>
        <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 sm:px-6">
          {appointmentHref && (
            <Button variant="link" className="me-auto text-[#446986]">
              <Link replace href={appointmentHref}>
                {t("payments.selection.backToAppointments")}
              </Link>
            </Button>
          )}
          <Button
            variant="outline"
            className="h-9 rounded-lg border-slate-300 px-5 font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900"
          >
            <Link replace href={invoiceHref}>
              {t("common.cancel")}
            </Link>
          </Button>
          {Number(summary?.balance) > 0 && !isError && (
            <Button
              variant="danger"
              className="h-9 gap-2 rounded-lg bg-red-600 px-5 font-semibold hover:bg-red-700"
              disabled={!canContinue}
              onClick={() => (method === "Card" ? onChooseCard() : setDialogOpen(true))}
            >
              {t("payments.selection.continue")}
              <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
            </Button>
          )}
        </footer>
      </DialogContent>
    </Dialog>
  );
}
