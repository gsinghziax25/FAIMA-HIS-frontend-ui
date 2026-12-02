"use client";

import React from "react";
import { useT } from "@/lib/i18n/useT";

const STYLE = {
  Unpaid: "bg-red-50 text-red-700 border border-red-200",
  Partial: "bg-amber-50 text-amber-700 border border-amber-200",
  Paid: "bg-green-50 text-green-700 border border-green-200",
};
const KEY = { Unpaid: "unpaid", Partial: "partial", Paid: "paid" };

// Invoice payment state pill (Unpaid | Partial | Paid), shared by the invoice list and the
// payment dialog.
export function PaymentStateChip({ state }) {
  const t = useT("billing");
  const s = STYLE[state] ? state : "Unpaid";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${STYLE[s]}`}>
      {t(`payments.state.${KEY[s]}`)}
    </span>
  );
}
