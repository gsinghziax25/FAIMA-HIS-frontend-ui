import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Target. Not a flat CRUD shape (Draft/Approved workflow + a 12-month
// amount+quantity breakdown per row, structurally close to Budget), so it gets its own slice.
export const financeTargetApi = createApi({
  reducerPath: "financeTargetApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Target"],
  endpoints: (builder) => ({
    targets: builder.query({
      query: () => ({ url: "/api/finance/targets", method: "GET" }),
      providesTags: ["Target"],
    }),
    targetById: builder.query({
      query: (id) => ({ url: `/api/finance/targets/${id}`, method: "GET" }),
      providesTags: ["Target"],
    }),
    createTarget: builder.mutation({
      query: (payload) => ({ url: "/api/finance/targets", method: "POST", body: payload }),
      invalidatesTags: ["Target"],
    }),
    updateTarget: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/targets/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["Target"],
    }),
    deleteTarget: builder.mutation({
      query: (id) => ({ url: `/api/finance/targets/${id}`, method: "DELETE" }),
      invalidatesTags: ["Target"],
    }),
    approveTarget: builder.mutation({
      query: (id) => ({ url: `/api/finance/targets/${id}/approve`, method: "POST" }),
      invalidatesTags: ["Target"],
    }),
  }),
});

export const {
  useTargetsQuery,
  useTargetByIdQuery,
  useCreateTargetMutation,
  useUpdateTargetMutation,
  useDeleteTargetMutation,
  useApproveTargetMutation,
} = financeTargetApi;
