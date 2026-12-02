// Single source of truth for how money is shown in every billing screen
// (Lab Billing page, the common BillingPanel, Doctor Station charge chips).
//
// The currency code comes from NEXT_PUBLIC_BILLING_CURRENCY (default SAR). Digits
// are always Western (en-US grouping, two decimals) in both English and Arabic so
// an amount reads the same on every screen and on the printed invoice — wrap the
// result in <bdi> so the code/amount keep their order inside RTL text.
export const BILLING_CURRENCY = process.env.NEXT_PUBLIC_BILLING_CURRENCY || "SAR";

// 1250 -> "1,250.00"
export const formatAmount = (value) =>
  Number(value ?? 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// 1250 -> "SAR 1,250.00"
export const formatMoney = (amount) => `${BILLING_CURRENCY} ${formatAmount(amount)}`;
