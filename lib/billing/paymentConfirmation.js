const pendingKey = (invoiceId) => `billing:pending-payment:${invoiceId}`;

export function savePendingPayment(invoiceId, payment) {
  try {
    sessionStorage.setItem(pendingKey(invoiceId), JSON.stringify(payment));
  } catch {}
}

export function readPendingPayment(invoiceId) {
  try {
    const payment = JSON.parse(sessionStorage.getItem(pendingKey(invoiceId)));
    return Date.now() - payment?.startedAt < 30 * 60 * 1000 ? payment : null;
  } catch {
    return null;
  }
}

export function clearPendingPayment(invoiceId) {
  try {
    sessionStorage.removeItem(pendingKey(invoiceId));
  } catch {}
}

export function findConfirmedCardReceipt(receipts, references, pending) {
  const posted = (receipts ?? []).filter(
    (receipt) =>
      receipt.status?.toLowerCase() === "posted" &&
      receipt.paymentMode?.toLowerCase() === "card"
  );
  const matched = posted.find((receipt) =>
    [receipt.paymentId, receipt.reference, receipt.id].some((id) =>
      references.includes(id)
    )
  );
  if (matched || !pending) return matched;

  const candidates = posted.filter(
    (receipt) =>
      receipt.id &&
      !receipt.paymentId &&
      !pending.receiptIds.includes(receipt.id) &&
      Math.round(Number(receipt.amount) * 100) === pending.amountMinor &&
      new Date(receipt.paymentDate).getTime() >= pending.startedAt
  );
  return candidates.length === 1 ? candidates[0] : undefined;
}
