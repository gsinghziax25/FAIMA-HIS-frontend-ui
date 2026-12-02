"use client";

import { useEffect, useState } from "react";
import { getCurrentUser } from "@/utils/buildPayloadMeta";

// Billing actions (generate invoice, void, refresh price) are for billing staff.
// Roles come from the signed-in user (same source as ItemsUsedPanel's billing-mode
// override): Admin / Back Office / Accountant / Billing — matched loosely so
// "Super Admin" or "Billing Executive" qualify. Everyone else gets a read-only panel.
const BILLING_ROLES = ["admin", "backoffice", "accountant", "billing"];

export const isBillingRole = (role) => {
  const normalized = String(role || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  return BILLING_ROLES.some((r) => normalized.includes(r));
};

// Read after mount (the user lives in localStorage) so server and first client
// render agree.
export default function useCanBill() {
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    setAllowed(isBillingRole(getCurrentUser()?.role));
  }, []);
  return allowed;
}
