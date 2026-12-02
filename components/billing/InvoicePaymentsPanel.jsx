"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { useGetPatientInvoiceBalancesQuery } from "@/features/api/invoiceReceiptApi";
import { useT } from "@/lib/i18n/useT";
import { formatMoney } from "@/lib/billing/currency";
import PaymentDialog from "./PaymentDialog";
import { PaymentStateChip } from "./PaymentStateChip";

// A patient's invoices with their payment position and a "Collect payment" action. Embeddable
// (Lab Billing page, the common BillingPanel): read-only for non-billing roles. Unpaid invoices
// show first by default; the toggle reveals fully paid ones.
export default function InvoicePaymentsPanel({ patientId, canCollect = false, compact = false, title }) {
  const t = useT("billing");
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [activeInvoice, setActiveInvoice] = useState(null);
  const { data: res } = useGetPatientInvoiceBalancesQuery({ patientId, onlyOpen }, { skip: !patientId });
  const invoices = res?.data ?? [];

  if (!patientId) return null;
  // Embedded read-only views stay quiet when nothing is owed.
  if (compact && !canCollect && invoices.length === 0) return null;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h3 className={`${compact ? "text-sm" : "text-base"} font-semibold text-gray-800`}>
          {title || t("payments.title")}
        </h3>
        <label className="flex cursor-pointer items-center gap-1.5 text-xs text-gray-500">
          <input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} />
          {t("payments.onlyOpen")}
        </label>
      </div>

      {invoices.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-200 p-4 text-center text-sm text-gray-400">
          {t("payments.empty")}
        </p>
      ) : (
        <div className="divide-y divide-gray-100 rounded-lg border border-gray-200">
          {invoices.map((inv) => (
            <div key={inv.invoiceId} className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800">
                  {t("payments.invoice")} <bdi>{inv.invoiceNo}</bdi>
                </p>
                <p className="text-[11px] text-gray-500">
                  {t("payments.total")}: <bdi>{formatMoney(inv.total)}</bdi> · {t("payments.paid")}:{" "}
                  <bdi>{formatMoney(inv.paid)}</bdi> · {t("payments.balance")}: <bdi>{formatMoney(inv.balance)}</bdi>
                </p>
              </div>
              <div className="flex items-center gap-2">
                <PaymentStateChip state={inv.state} />
                {canCollect && inv.state !== "Paid" ? (
                  <Button type="button" variant="danger" size="sm" onClick={() => setActiveInvoice(inv.invoiceId)}>
                    {t("payments.collect")}
                  </Button>
                ) : (
                  <Button type="button" variant="outline" size="sm" onClick={() => setActiveInvoice(inv.invoiceId)}>
                    {t("payments.receiptsBtn")}
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {!canCollect && !compact && <p className="mt-2 text-xs text-gray-400">{t("payments.viewOnlyHint")}</p>}

      <PaymentDialog
        invoiceId={activeInvoice}
        open={!!activeInvoice}
        canCollect={canCollect}
        onClose={() => setActiveInvoice(null)}
      />
    </div>
  );
}
