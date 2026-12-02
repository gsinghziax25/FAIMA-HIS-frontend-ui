import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Opening Balance (ported from legacy REMS FrmOpgBal.aspx / `faobal`). Lets an
// account carry a pre-existing balance into this system per accounting period, instead of every
// account starting at zero. Own slice since it isn't a flat CRUD shape (Account + AccountingPeriod
// pickers, a signed Dr/Cr amount) like the shared simple masters.
export const financeOpeningBalanceApi = createApi({
  reducerPath: "financeOpeningBalanceApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["OpeningBalance"],
  endpoints: (builder) => ({
    openingBalances: builder.query({
      query: () => ({ url: "/api/finance/opening-balances", method: "GET" }),
      providesTags: ["OpeningBalance"],
    }),
    openingBalanceById: builder.query({
      query: (id) => ({ url: `/api/finance/opening-balances/${id}`, method: "GET" }),
      providesTags: ["OpeningBalance"],
    }),
    createOpeningBalance: builder.mutation({
      query: (payload) => ({ url: "/api/finance/opening-balances", method: "POST", body: payload }),
      invalidatesTags: ["OpeningBalance"],
    }),
    updateOpeningBalance: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/opening-balances/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["OpeningBalance"],
    }),
    deleteOpeningBalance: builder.mutation({
      query: (id) => ({ url: `/api/finance/opening-balances/${id}`, method: "DELETE" }),
      invalidatesTags: ["OpeningBalance"],
    }),
  }),
});

export const {
  useOpeningBalancesQuery,
  useOpeningBalanceByIdQuery,
  useCreateOpeningBalanceMutation,
  useUpdateOpeningBalanceMutation,
  useDeleteOpeningBalanceMutation,
} = financeOpeningBalanceApi;
