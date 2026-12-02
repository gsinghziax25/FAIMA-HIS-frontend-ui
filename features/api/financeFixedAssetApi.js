import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Fixed Assets. Not a flat CRUD shape (Active/FullyDepreciated/Disposed
// status + a two-step request/approve disposal workflow), so it gets its own slice rather
// than financeSimpleMastersApi's shared masterEndpoints helper.
export const financeFixedAssetApi = createApi({
  reducerPath: "financeFixedAssetApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["FixedAsset", "DepreciationEntry"],
  endpoints: (builder) => ({
    fixedAssets: builder.query({
      query: (includeDisposed) => ({ url: "/api/finance/fixed-assets", method: "GET", params: { includeDisposed: !!includeDisposed } }),
      providesTags: ["FixedAsset"],
    }),
    fixedAssetById: builder.query({
      query: (id) => ({ url: `/api/finance/fixed-assets/${id}`, method: "GET" }),
      providesTags: ["FixedAsset"],
    }),
    createFixedAsset: builder.mutation({
      query: (payload) => ({ url: "/api/finance/fixed-assets", method: "POST", body: payload }),
      invalidatesTags: ["FixedAsset"],
    }),
    updateFixedAsset: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/fixed-assets/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["FixedAsset"],
    }),
    deleteFixedAsset: builder.mutation({
      query: (id) => ({ url: `/api/finance/fixed-assets/${id}`, method: "DELETE" }),
      invalidatesTags: ["FixedAsset"],
    }),
    reviewFixedAsset: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/fixed-assets/${id}/review`, method: "POST", body: payload }),
      invalidatesTags: ["FixedAsset"],
    }),
    requestFixedAssetDisposal: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/fixed-assets/${id}/request-disposal`, method: "POST", body: payload }),
      invalidatesTags: ["FixedAsset"],
    }),
    approveFixedAssetDisposal: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/fixed-assets/${id}/approve-disposal`, method: "POST", body: payload }),
      invalidatesTags: ["FixedAsset"],
    }),
    runDepreciation: builder.mutation({
      query: (payload) => ({ url: "/api/finance/depreciation/run", method: "POST", body: payload }),
      invalidatesTags: ["FixedAsset", "DepreciationEntry"],
    }),
    depreciationHistory: builder.query({
      query: (fixedAssetId) => ({ url: "/api/finance/depreciation/history", method: "GET", params: fixedAssetId ? { fixedAssetId } : undefined }),
      providesTags: ["DepreciationEntry"],
    }),
  }),
});

export const {
  useFixedAssetsQuery,
  useFixedAssetByIdQuery,
  useCreateFixedAssetMutation,
  useUpdateFixedAssetMutation,
  useDeleteFixedAssetMutation,
  useReviewFixedAssetMutation,
  useRequestFixedAssetDisposalMutation,
  useApproveFixedAssetDisposalMutation,
  useRunDepreciationMutation,
  useDepreciationHistoryQuery,
} = financeFixedAssetApi;
