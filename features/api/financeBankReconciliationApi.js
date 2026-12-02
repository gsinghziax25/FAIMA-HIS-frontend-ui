import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Bank Reconciliation. Scoped to one bank/cash Account (the Chart of
// Accounts row that's a DayBookType's ControlAccountId) at a time, so every query takes
// bankAccountId + till. Own slice since this isn't a flat CRUD shape (matched/unmatched-book/
// unmatched-statement are three different views over the same underlying row set, plus
// match/unmatch/auto-match actions).
export const financeBankReconciliationApi = createApi({
  reducerPath: "financeBankReconciliationApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["BankSettleEntry"],
  endpoints: (builder) => ({
    matchedEntries: builder.query({
      query: ({ bankAccountId, till }) => ({
        url: `/api/finance/bankrecon/matched?bankAccountId=${bankAccountId}&till=${till}`,
        method: "GET",
      }),
      providesTags: ["BankSettleEntry"],
    }),
    unmatchedBookEntries: builder.query({
      query: ({ bankAccountId, till }) => ({
        url: `/api/finance/bankrecon/unmatched/book?bankAccountId=${bankAccountId}&till=${till}`,
        method: "GET",
      }),
      providesTags: ["BankSettleEntry"],
    }),
    unmatchedStatementEntries: builder.query({
      query: ({ bankAccountId, till }) => ({
        url: `/api/finance/bankrecon/unmatched/statement?bankAccountId=${bankAccountId}&till=${till}`,
        method: "GET",
      }),
      providesTags: ["BankSettleEntry"],
    }),
    addStatementLine: builder.mutation({
      query: ({ bankAccountId, ...body }) => ({
        url: `/api/finance/bankrecon/statement-lines?bankAccountId=${bankAccountId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["BankSettleEntry"],
    }),
    autoMatch: builder.mutation({
      query: ({ bankAccountId, till }) => ({
        url: `/api/finance/bankrecon/auto-match?bankAccountId=${bankAccountId}&till=${till}`,
        method: "POST",
      }),
      invalidatesTags: ["BankSettleEntry"],
    }),
    manualMatch: builder.mutation({
      query: ({ bookEntryId, statementEntryId }) => ({
        url: `/api/finance/bankrecon/manual-match`,
        method: "POST",
        body: { bookEntryId, statementEntryId },
      }),
      invalidatesTags: ["BankSettleEntry"],
    }),
    unmatchEntry: builder.mutation({
      query: (matchedEntryId) => ({
        url: `/api/finance/bankrecon/unmatch/${matchedEntryId}`,
        method: "POST",
      }),
      invalidatesTags: ["BankSettleEntry"],
    }),
  }),
});

export const {
  useLazyMatchedEntriesQuery,
  useLazyUnmatchedBookEntriesQuery,
  useLazyUnmatchedStatementEntriesQuery,
  useAddStatementLineMutation,
  useAutoMatchMutation,
  useManualMatchMutation,
  useUnmatchEntryMutation,
} = financeBankReconciliationApi;
