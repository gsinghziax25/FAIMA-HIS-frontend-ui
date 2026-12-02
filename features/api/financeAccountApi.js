import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Chart of Accounts. Separate slice from financeSimpleMastersApi since this
// one has real referential dependencies (Account Group/Sub-Group, Sub-Ledger Type, Cost
// Centre) rather than an identical flat CRUD shape.
export const financeAccountApi = createApi({
  reducerPath: "financeAccountApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Account"],
  endpoints: (builder) => ({
    accounts: builder.query({
      query: () => ({ url: "/api/finance/accounts", method: "GET" }),
      providesTags: ["Account"],
    }),
    accountById: builder.query({
      query: (id) => ({ url: `/api/finance/accounts/${id}`, method: "GET" }),
      providesTags: ["Account"],
    }),
    // Search-as-you-type lookup for the account picker — the chart of accounts can run into
    // the thousands, so voucher entry uses this instead of loading every account up front.
    searchAccounts: builder.query({
      query: ({ search = "", page = 1, pageSize = 20 } = {}) => ({
        url: "/api/finance/accounts/search",
        method: "GET",
        params: { search, page, pageSize },
      }),
      providesTags: ["Account"],
    }),
    createAccount: builder.mutation({
      query: (payload) => ({ url: "/api/finance/accounts", method: "POST", body: payload }),
      invalidatesTags: ["Account"],
    }),
    updateAccount: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/accounts/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["Account"],
    }),
    deleteAccount: builder.mutation({
      query: (id) => ({ url: `/api/finance/accounts/${id}`, method: "DELETE" }),
      invalidatesTags: ["Account"],
    }),
  }),
});

export const {
  useAccountsQuery,
  useAccountByIdQuery,
  useLazySearchAccountsQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
  useDeleteAccountMutation,
} = financeAccountApi;
