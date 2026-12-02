import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — fiscal-year close plus the System Accounts config it depends on. Its own slice
// rather than an entry in financeSimpleMastersApi: close isn't CRUD (preview / prepare / finalize /
// cancel), and the two need to invalidate each other — configuring the Retained Earnings account
// clears a blocker on the close preview.
export const financePeriodCloseApi = createApi({
  reducerPath: "financePeriodCloseApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PeriodClose", "SystemAccount"],
  endpoints: (builder) => ({
    periodClosePreview: builder.query({
      query: (accountingPeriodId) => ({
        url: "/api/finance/period-close/preview",
        method: "GET",
        params: { accountingPeriodId },
      }),
      providesTags: ["PeriodClose"],
    }),
    preparePeriodClose: builder.mutation({
      query: (payload) => ({ url: "/api/finance/period-close/prepare", method: "POST", body: payload }),
      invalidatesTags: ["PeriodClose"],
    }),
    finalizePeriodClose: builder.mutation({
      query: (accountingPeriodId) => ({
        url: "/api/finance/period-close/finalize",
        method: "POST",
        params: { accountingPeriodId },
      }),
      invalidatesTags: ["PeriodClose"],
    }),
    cancelPeriodClose: builder.mutation({
      query: (accountingPeriodId) => ({
        url: "/api/finance/period-close/cancel",
        method: "POST",
        params: { accountingPeriodId },
      }),
      invalidatesTags: ["PeriodClose"],
    }),

    systemAccounts: builder.query({
      query: () => ({ url: "/api/finance/system-accounts", method: "GET" }),
      providesTags: ["SystemAccount"],
    }),
    systemAccountKeys: builder.query({
      query: () => ({ url: "/api/finance/system-accounts/keys", method: "GET" }),
      providesTags: ["SystemAccount"],
    }),
    saveSystemAccount: builder.mutation({
      query: (payload) => ({ url: "/api/finance/system-accounts", method: "PUT", body: payload }),
      invalidatesTags: ["SystemAccount", "PeriodClose"],
    }),
  }),
});

export const {
  usePeriodClosePreviewQuery,
  usePreparePeriodCloseMutation,
  useFinalizePeriodCloseMutation,
  useCancelPeriodCloseMutation,
  useSystemAccountsQuery,
  useSystemAccountKeysQuery,
  useSaveSystemAccountMutation,
} = financePeriodCloseApi;
