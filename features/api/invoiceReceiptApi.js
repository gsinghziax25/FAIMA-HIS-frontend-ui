import { invoiceApi } from "./invoiceApi";

// Payment capture (HIS.InvoiceAPI `api/invoice/receipts/*`): post / void receipts against an
// invoice and read an invoice's payment position (total, paid, balance, state Unpaid | Partial |
// Paid). Oracle Health Patient Accounting payment posting; "billed means paid" - a procedure
// stays on a payment hold until its invoice's procedure fees are covered by posted receipts.
//
// Injected into invoiceApi (same base query / store registration). Tag invalidation does not
// cross api-slice files, so screens that also show OPD data refetch() explicitly.
export const invoiceReceiptApi = invoiceApi
  .enhanceEndpoints({ addTagTypes: ["InvoiceReceipt"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // A patient's invoices with payment state, newest first.
      getPatientInvoiceBalances: builder.query({
        query: ({ patientId, onlyOpen = false }) => ({
          url: `/api/invoice/receipts/patient/${patientId}/invoices?onlyOpen=${onlyOpen ? "true" : "false"}`,
          method: "GET",
        }),
        providesTags: ["InvoiceReceipt"],
      }),

      // One invoice: position + receipts.
      getInvoicePaymentSummary: builder.query({
        query: (invoiceId) => ({
          url: `/api/invoice/receipts/invoice/${invoiceId}`,
          method: "GET",
        }),
        providesTags: ["InvoiceReceipt"],
      }),

      // Post a payment. Body: { invoiceId, amount, paymentMode, reference?, notes? }
      recordInvoicePayment: builder.mutation({
        query: (payload) => ({
          url: "/api/invoice/receipts",
          method: "POST",
          body: payload,
        }),
        invalidatesTags: ["InvoiceReceipt"],
      }),

      // Void a posted receipt. Body: { receiptId, reason }
      voidInvoiceReceipt: builder.mutation({
        query: (payload) => ({
          url: "/api/invoice/receipts/void",
          method: "POST",
          body: payload,
        }),
        invalidatesTags: ["InvoiceReceipt"],
      }),
    }),
    overrideExisting: false,
  });

export const {
  useGetPatientInvoiceBalancesQuery,
  useGetInvoicePaymentSummaryQuery,
  useRecordInvoicePaymentMutation,
  useVoidInvoiceReceiptMutation,
} = invoiceReceiptApi;
