import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const financialApi = createApi({
  reducerPath: "financialApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["financial", "invoice"],
  endpoints: (builder) => ({
    financials: builder.query({
      query: (params) => ({
        url: `/api/FinancialMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["financial"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    financialById: builder.query({
      query: ({ id }) => ({
        url: `/api/FinancialMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["financial"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    financialPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/FinancialMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["financial"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    financialPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/FinancialMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["financial"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    invoice: builder.query({
      query: (params) => ({
        url: `/api/Invoice?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    invoiceById: builder.query({
      query: ({ id }) => ({
        url: `/api/Invoice/${id}`,
        method: "GET",
      }),
      providesTags: ["invoice"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useFinancialsQuery,
  useFinancialByIdQuery,
  useFinancialPostMutation,
  useFinancialPutMutation,
  useInvoiceQuery,
  useInvoiceByIdQuery,
} = financialApi;
