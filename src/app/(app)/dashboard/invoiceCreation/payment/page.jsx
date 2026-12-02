import { redirect } from "next/navigation";

export default async function InvoicePaymentPage({ searchParams }) {
  const { invoiceId, walkIn, appointment } = await searchParams;
  if (typeof invoiceId !== "string" || !invoiceId) {
    redirect("/dashboard/invoiceCreation");
  }

  const params = new URLSearchParams({ paymentInvoiceId: invoiceId });
  if (typeof walkIn === "string" && walkIn) {
    params.set("walkIn", walkIn);
  } else if (appointment === "true") {
    params.set("appointment", "true");
  }

  redirect(`/dashboard/invoiceCreation/create?${params}`);
}
