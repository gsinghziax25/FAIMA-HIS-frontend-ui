import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Accounts Receivable open items, cash application and payer aging.
// Open items are derived from the ledger rather than pushed by Invoice, so Sync is the single
// action that both discovers new receivables and repairs allocations left behind by a cancelled
// receipt — every mutation here therefore invalidates the aging view as well as the item list.
export const financeReceivableApi = createApi({
  reducerPath: "financeReceivableApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["ReceivableOpenItem", "ArAging", "PayerRule"],
  endpoints: (builder) => ({
    // Per-payer receivable control account + credit terms. Editing a rule changes the due date of
    // *future* open items only — an invoice keeps the terms it was raised under — so these
    // mutations don't invalidate the open-item list.
    receivablePayerRules: builder.query({
      query: () => ({ url: "/api/finance/receivable-payer-rules", method: "GET" }),
      providesTags: ["PayerRule"],
    }),
    payerTypes: builder.query({
      query: () => ({ url: "/api/finance/receivable-payer-rules/payer-types", method: "GET" }),
    }),
    createReceivablePayerRule: builder.mutation({
      query: (payload) => ({ url: "/api/finance/receivable-payer-rules", method: "POST", body: payload }),
      invalidatesTags: ["PayerRule"],
    }),
    updateReceivablePayerRule: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/receivable-payer-rules/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["PayerRule"],
    }),
    deleteReceivablePayerRule: builder.mutation({
      query: (id) => ({ url: `/api/finance/receivable-payer-rules/${id}`, method: "DELETE" }),
      invalidatesTags: ["PayerRule"],
    }),

    receivableOpenItems: builder.query({
      query: ({ payerExternalId, includeSettled } = {}) => ({
        url: "/api/finance/receivables/open-items",
        method: "GET",
        params: {
          ...(payerExternalId ? { payerExternalId } : {}),
          ...(includeSettled ? { includeSettled: true } : {}),
        },
      }),
      providesTags: ["ReceivableOpenItem"],
    }),

    syncReceivables: builder.mutation({
      query: () => ({ url: "/api/finance/receivables/sync", method: "POST" }),
      invalidatesTags: ["ReceivableOpenItem", "ArAging"],
    }),

    // Creates the receipt voucher and applies the cash in one call, so the voucher list is stale too.
    createReceipt: builder.mutation({
      query: (payload) => ({ url: "/api/finance/receivables/receipts", method: "POST", body: payload }),
      invalidatesTags: ["ReceivableOpenItem", "ArAging"],
    }),

    arAging: builder.query({
      query: (asOfDate) => ({
        url: "/api/finance/receivables/aging",
        method: "GET",
        params: asOfDate ? { asOfDate } : undefined,
      }),
      providesTags: ["ArAging"],
    }),
  }),
});

export const {
  useReceivableOpenItemsQuery,
  useSyncReceivablesMutation,
  useCreateReceiptMutation,
  useArAgingQuery,
  useLazyArAgingQuery,
  useReceivablePayerRulesQuery,
  usePayerTypesQuery,
  useCreateReceivablePayerRuleMutation,
  useUpdateReceivablePayerRuleMutation,
  useDeleteReceivablePayerRuleMutation,
} = financeReceivableApi;
