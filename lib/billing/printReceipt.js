import { BILLING_CURRENCY, formatAmount } from "./currency";

const esc = (v) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Opens a print-ready payment receipt (one posted payment against an invoice). `labels` are the
// already-translated captions (billing locale `payments.doc.*`) so the printout follows the
// signed-in language; `modeLabel` is the translated payment mode. Digits stay Western, matching
// the rest of the billing screens.
export function printReceipt(receipt, labels, { modeLabel, dir = "ltr", lang = "en", clinicName = "" } = {}) {
  if (typeof window === "undefined" || !receipt) return;
  const w = window.open("", "_blank", "width=440,height=680");
  if (!w) return;

  const when = receipt.paymentDate ? new Date(receipt.paymentDate).toLocaleString("en-GB") : "";
  const money = (n) => `${BILLING_CURRENCY} ${formatAmount(n)}`;
  const row = (k, v) => (v ? `<tr><td class="k">${esc(k)}</td><td class="v">${esc(v)}</td></tr>` : "");

  w.document.write(`<!doctype html>
<html lang="${esc(lang)}" dir="${esc(dir)}"><head><meta charset="utf-8"><title>${esc(receipt.receiptNo)}</title>
<style>
  body{font-family:Arial,Helvetica,sans-serif;color:#1f2933;margin:0;padding:24px;}
  h1{font-size:18px;margin:0 0 2px;} .clinic{font-size:12px;color:#52606d;margin-bottom:14px;}
  .no{font-size:13px;font-weight:700;margin:10px 0 12px;}
  table{width:100%;border-collapse:collapse;font-size:13px;}
  td{padding:5px 0;vertical-align:top;} td.k{color:#52606d;width:42%;} td.v{font-weight:600;}
  .amount{margin:14px 0;padding:10px 12px;border:1px solid #cbd2d9;border-radius:6px;font-size:16px;font-weight:700;display:flex;justify-content:space-between;}
  .sign{margin-top:38px;border-top:1px solid #9aa5b1;padding-top:4px;font-size:11px;color:#52606d;width:55%;}
  .void{color:#b42318;font-weight:700;border:2px solid #b42318;display:inline-block;padding:2px 10px;margin-bottom:8px;transform:rotate(-4deg);}
  @media print{body{padding:8px}}
</style></head><body>
  ${clinicName ? `<div class="clinic">${esc(clinicName)}</div>` : ""}
  <h1>${esc(labels.title)}</h1>
  ${receipt.status === "Voided" ? `<div class="void">${esc(labels.voidedStamp)}</div>` : ""}
  <div class="no">${esc(labels.receiptNo)}: <bdi>${esc(receipt.receiptNo)}</bdi></div>
  <table>
    ${row(labels.date, when)}
    ${row(labels.receivedFrom, receipt.patientName)}
    ${row(labels.invoice, receipt.invoiceNo)}
    ${row(labels.mode, modeLabel)}
    ${row(labels.reference, receipt.reference)}
  </table>
  <div class="amount"><span>${esc(labels.amount)}</span><bdi>${esc(money(receipt.amount))}</bdi></div>
  <table>
    ${row(labels.invoiceTotal, money(receipt.invoiceTotal))}
    ${row(labels.paidToDate, money(receipt.invoicePaid))}
    ${row(labels.balance, money(receipt.invoiceBalance))}
  </table>
  <div class="sign">${esc(labels.signature)}</div>
  <script>window.onload=function(){window.focus();window.print();}</script>
</body></html>`);
  w.document.close();
}

export function printInvoicePaymentReceipt(receipt, summary, t, modeLabel) {
  const labels = Object.fromEntries(
    ["title", "receiptNo", "date", "receivedFrom", "invoice", "mode", "reference", "amount", "invoiceTotal", "paidToDate", "balance", "voidedStamp", "signature"]
      .map((key) => [key, t(`payments.doc.${key}`)])
  );
  printReceipt(
    {
      ...receipt,
      invoiceNo: summary?.invoiceNo,
      patientName: summary?.patientName,
      invoiceTotal: summary?.total,
      invoicePaid: summary?.paid,
      invoiceBalance: summary?.balance,
    },
    labels,
    { modeLabel, dir: document.documentElement.dir || "ltr", lang: document.documentElement.lang || "en" }
  );
}
