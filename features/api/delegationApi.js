import { createApi } from "@reduxjs/toolkit/query/react";

import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { buildQueryParams } from "./baseApi";

export const delegationApi = createApi({
  reducerPath: "delegationApi",
  baseQuery: baseQueryWithReauth,

  tagTypes: [
    "delegation",
    "matrix",
    "request",
    "triaging",
    "delegationConfigMapping",
    "delegationModule",
  ],

  endpoints: (builder) => ({
    // =========================================================
    // DataApprovalDelegationMaster
    // =========================================================

    delegation: builder.query({
      query: (params) => ({
        url: `/api/DataApprovalDelegationMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["delegation"],
    }),

    delegationById: builder.query({
      query: (id) => ({
        url: `/api/DataApprovalDelegationMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["delegation"],
    }),

    delegationPost: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalDelegationMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["delegation"],
    }),

    delegationPut: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalDelegationMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["delegation"],
    }),

    delegationDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DataApprovalDelegationMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["delegation"],
    }),

    // =========================================================
    // DataApprovalMatrixMaster
    // =========================================================

    matrix: builder.query({
      query: (params) => ({
        url: `/api/DataApprovalMatrixMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["matrix"],
    }),

    matrixById: builder.query({
      query: ({ id }) => ({
        url: `/api/DataApprovalMatrixMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["matrix"],
    }),

    matrixPost: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalMatrixMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["matrix"],
    }),

    matrixPut: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalMatrixMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["matrix"],
    }),

    matrixDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DataApprovalMatrixMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["matrix"],
    }),

    // =========================================================
    // DataApprovalRequestMaster
    // =========================================================

    request: builder.query({
      query: (params) => ({
        url: `/api/DataApprovalRequestMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["request"],
    }),

    requestById: builder.query({
      query: ({ id }) => ({
        url: `/api/DataApprovalRequestMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["request"],
    }),

    requestPost: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalRequestMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["request"],
    }),

    requestPut: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalRequestMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["request"],
    }),

    requestDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DataApprovalRequestMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["request"],
    }),

    // ---------------------------------------------------------
    // Approve Request
    // POST /api/DataApprovalRequestMaster/approve/{workflowId}
    // ---------------------------------------------------------

    requestApprove: builder.mutation({
      query: ({ workflowId, body }) => ({
        url: `/api/DataApprovalRequestMaster/approve/${workflowId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["request"],
    }),

    // ---------------------------------------------------------
    // Reject Request
    // POST /api/DataApprovalRequestMaster/reject/{workflowId}
    // ---------------------------------------------------------

    requestReject: builder.mutation({
      query: ({ workflowId, body }) => ({
        url: `/api/DataApprovalRequestMaster/reject/${workflowId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["request"],
    }),

    // =========================================================
    // DataApprovalTriagingMaster
    // =========================================================

    triaging: builder.query({
      query: (params) => ({
        url: `/api/DataApprovalTriagingMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["triaging"],
    }),

    triagingById: builder.query({
      query: ({ id }) => ({
        url: `/api/DataApprovalTriagingMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["triaging"],
    }),

    triagingPost: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalTriagingMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["triaging"],
    }),

    triagingPut: builder.mutation({
      query: (payload) => ({
        url: `/api/DataApprovalTriagingMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["triaging"],
    }),

    triagingDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DataApprovalTriagingMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["triaging"],
    }),

    // =========================================================
    // DelegationConfigMapping
    // =========================================================

    delegationConfigMapping: builder.query({
      query: (params) => ({
        url: `/api/DelegationConfigMapping?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["delegationConfigMapping"],
    }),

    delegationConfigMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/DelegationConfigMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["delegationConfigMapping"],
    }),

    delegationConfigMappingPost: builder.mutation({
      query: (payload) => ({
        url: `/api/DelegationConfigMapping`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["delegationConfigMapping"],
    }),

    delegationConfigMappingPut: builder.mutation({
      query: (payload) => ({
        url: `/api/DelegationConfigMapping`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["delegationConfigMapping"],
    }),

    delegationConfigMappingDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DelegationConfigMapping/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["delegationConfigMapping"],
    }),

    delegationConfigMappingBulkPost: builder.mutation({
      query: (payload) => ({
        url: `/api/DelegationConfigMapping/bulk`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["delegationConfigMapping"],
    }),

    // =========================================================
    // DelegationModuleMaster
    // =========================================================

    delegationModule: builder.query({
      query: (params) => ({
        url: `/api/DelegationModuleMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["delegationModule"],
    }),

    delegationModuleById: builder.query({
      query: ({ id }) => ({
        url: `/api/DelegationModuleMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["delegationModule"],
    }),

    delegationModuleTableNames: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 20 } = {}) => ({
        url: `/api/DelegationModuleMaster?${buildQueryParams({
          PageNumber: pageNumber,
          PageSize: pageSize,
          SearchTerm: search.trim(),
        })}`,
        method: "GET",
      }),
      providesTags: ["delegationModule"],
    }),

    delegationModulePost: builder.mutation({
      query: (payload) => ({
        url: `/api/DelegationModuleMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["delegationModule"],
    }),

    delegationModulePut: builder.mutation({
      query: (payload) => ({
        url: `/api/DelegationModuleMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["delegationModule"],
    }),

    delegationModuleDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DelegationModuleMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["delegationModule"],
    }),
  }),
});

export const {
  // =========================================================
  // DataApprovalDelegationMaster
  // =========================================================

  useDelegationQuery,
  useLazyDelegationQuery,
  useDelegationByIdQuery,
  useLazyDelegationByIdQuery,
  useDelegationPostMutation,
  useDelegationPutMutation,
  useDelegationDeleteMutation,

  // =========================================================
  // DataApprovalMatrixMaster
  // =========================================================

  useMatrixQuery,
  useLazyMatrixQuery,
  useMatrixByIdQuery,
  useLazyMatrixByIdQuery,
  useMatrixPostMutation,
  useMatrixPutMutation,
  useMatrixDeleteMutation,

  // =========================================================
  // DataApprovalRequestMaster
  // =========================================================

  useRequestQuery,
  useLazyRequestQuery,
  useRequestByIdQuery,
  useLazyRequestByIdQuery,
  useRequestPostMutation,
  useRequestPutMutation,
  useRequestDeleteMutation,
  useRequestApproveMutation,
  useRequestRejectMutation,

  // =========================================================
  // DataApprovalTriagingMaster
  // =========================================================

  useTriagingQuery,
  useLazyTriagingQuery,
  useTriagingByIdQuery,
  useLazyTriagingByIdQuery,
  useTriagingPostMutation,
  useTriagingPutMutation,
  useTriagingDeleteMutation,

  // =========================================================
  // DelegationConfigMapping
  // =========================================================

  useDelegationConfigMappingQuery,
  useLazyDelegationConfigMappingQuery,
  useDelegationConfigMappingByIdQuery,
  useLazyDelegationConfigMappingByIdQuery,
  useDelegationConfigMappingPostMutation,
  useDelegationConfigMappingPutMutation,
  useDelegationConfigMappingDeleteMutation,
  useDelegationConfigMappingBulkPostMutation,

  // =========================================================
  // DelegationModuleMaster
  // =========================================================

  useDelegationModuleQuery,
  useLazyDelegationModuleQuery,
  useDelegationModuleByIdQuery,
  useLazyDelegationModuleByIdQuery,
  useDelegationModuleTableNamesQuery,
  useLazyDelegationModuleTableNamesQuery,
  useDelegationModulePostMutation,
  useDelegationModulePutMutation,
  useDelegationModuleDeleteMutation,
} = delegationApi;
