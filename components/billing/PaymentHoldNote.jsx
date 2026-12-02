"use client";

import React from "react";
import Swal from "sweetalert2";
import { useOverrideChargeClearanceMutation } from "@/features/api/procedureBillingApi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import useCanBill from "./useCanBill";

// Clearance states (API) that hold the next step until the order's charge is paid.
export const isHeldState = (state) =>
  state === "AwaitingPayment" || state === "InvoicedUnpaid" || state === "PriceMissing";

// Pre-service payment hold for an order (lab sample collection, radiology exam start): a red note,
// plus "Override hold" for billing roles (reason required, audited on the charge). Renders nothing
// when the order is not held. `chargeId` is the order's Clinical_Charge; `name` labels the prompt.
export default function PaymentHoldNote({ state, chargeId, name, onOverridden }) {
  const t = useT("billing");
  const canOverride = useCanBill();
  const [overrideClearance, { isLoading }] = useOverrideChargeClearanceMutation();
  if (!isHeldState(state)) return null;

  const handleOverride = async () => {
    const { value: reason } = await Swal.fire({
      title: t("payments.hold.prompt.title"),
      text: t("payments.hold.prompt.body", { name: name || "" }),
      input: "textarea",
      inputPlaceholder: t("payments.hold.prompt.placeholder"),
      showCancelButton: true,
      confirmButtonText: t("payments.hold.prompt.confirm"),
      cancelButtonText: t("payments.hold.prompt.keep"),
      confirmButtonColor: "#446986",
      inputValidator: (value) =>
        value && value.trim().length >= 5 ? undefined : t("payments.hold.prompt.reasonRequired"),
    });
    if (!reason) return;
    try {
      await overrideClearance({ chargeId, reason: reason.trim() }).unwrap();
      handleApiSuccess(t("payments.hold.prompt.done"));
      onOverridden?.();
    } catch (error) {
      handleApiError(error?.data ? error : t("payments.hold.prompt.failed"));
    }
  };

  return (
    <div className="flex flex-col items-start gap-0.5">
      <span className="text-xs font-medium text-red-600">{t("payments.hold.note")}</span>
      {canOverride && chargeId && (
        <button
          type="button"
          disabled={isLoading}
          onClick={handleOverride}
          className="text-xs font-medium text-[#446986] hover:underline disabled:opacity-50"
        >
          {t("payments.hold.override")}
        </button>
      )}
    </div>
  );
}
