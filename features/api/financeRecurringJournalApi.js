import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — recurring journal templates and the accrual auto-reversals they drive.
// Its own slice rather than part of financeVoucherApi: generating from a template creates
// vouchers, so the two need to invalidate each other explicitly (see invalidatesTags below) —
// folding them into one slice would blur which action affects which list.
export const financeRecurringJournalApi = createApi({
  reducerPath: "financeRecurringJournalApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["RecurringJournal", "AutoReverse"],
  endpoints: (builder) => ({
    recurringJournals: builder.query({
      query: () => ({ url: "/api/finance/recurring-journals", method: "GET" }),
      providesTags: ["RecurringJournal"],
    }),
    recurringJournalById: builder.query({
      query: (id) => ({ url: `/api/finance/recurring-journals/${id}`, method: "GET" }),
      providesTags: ["RecurringJournal"],
    }),
    createRecurringJournal: builder.mutation({
      query: (payload) => ({ url: "/api/finance/recurring-journals", method: "POST", body: payload }),
      invalidatesTags: ["RecurringJournal"],
    }),
    updateRecurringJournal: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/recurring-journals/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["RecurringJournal"],
    }),
    deleteRecurringJournal: builder.mutation({
      query: (id) => ({ url: `/api/finance/recurring-journals/${id}`, method: "DELETE" }),
      invalidatesTags: ["RecurringJournal"],
    }),

    // Generation rolls NextRunDate forward, so the template list is stale afterwards too.
    generateRecurringJournal: builder.mutation({
      query: (id) => ({ url: `/api/finance/recurring-journals/${id}/generate`, method: "POST" }),
      invalidatesTags: ["RecurringJournal", "AutoReverse"],
    }),
    generateDueRecurringJournals: builder.mutation({
      query: (asOfDate) => ({
        url: "/api/finance/recurring-journals/generate-due",
        method: "POST",
        params: asOfDate ? { asOfDate } : undefined,
      }),
      invalidatesTags: ["RecurringJournal", "AutoReverse"],
    }),

    autoReverseCandidates: builder.query({
      query: (asOfDate) => ({
        url: "/api/finance/recurring-journals/auto-reverse-candidates",
        method: "GET",
        params: asOfDate ? { asOfDate } : undefined,
      }),
      providesTags: ["AutoReverse"],
    }),
    runAutoReversals: builder.mutation({
      query: (asOfDate) => ({
        url: "/api/finance/recurring-journals/run-auto-reversals",
        method: "POST",
        params: asOfDate ? { asOfDate } : undefined,
      }),
      invalidatesTags: ["AutoReverse"],
    }),
  }),
});

export const {
  useRecurringJournalsQuery,
  useRecurringJournalByIdQuery,
  useCreateRecurringJournalMutation,
  useUpdateRecurringJournalMutation,
  useDeleteRecurringJournalMutation,
  useGenerateRecurringJournalMutation,
  useGenerateDueRecurringJournalsMutation,
  useAutoReverseCandidatesQuery,
  useRunAutoReversalsMutation,
} = financeRecurringJournalApi;
