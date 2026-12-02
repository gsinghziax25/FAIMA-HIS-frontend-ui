import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const dealApi = createApi({
  reducerPath: "dealApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Deal"],
  endpoints: (builder) => ({

    // ================= Deal =================

    // Get all deals
    deals: builder.query({
      query: () => ({
        url: "/api/Deal",
        method: "GET",
      }),
      providesTags: ["Deal"],
    }),

    // Get deal by ID
    dealById: builder.query({
      query: ({ id }) => ({
        url: `/api/Deal/${id}`,
        method: "GET",
      }),
      providesTags: ["Deal"],
    }),

    // Get deals by pipeline
    dealsByPipeline: builder.query({
      query: ({ pipelineId, tenantId, entityId }) => ({
        url: `/api/Deal/by-pipeline/${pipelineId}`,
        method: "GET",
        params: {
          tenantId,
          entityId,
        },
      }),
      providesTags: ["Deal"],
    }),

    // Get deals by account
    dealsByAccount: builder.query({
      query: ({ accountId }) => ({
        url: `/api/Deal/by-account/${accountId}`,
        method: "GET",
      }),
      providesTags: ["Deal"],
    }),

    // Create deal
    createDeal: builder.mutation({
      query: (payload) => ({
        url: "/api/Deal",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Deal"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Deal created successfully!",
            ar: "تم إنشاء الصفقة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update deal
    updateDeal: builder.mutation({
      query: (payload) => ({
        url: "/api/Deal",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Deal"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Deal updated successfully!",
            ar: "تم تحديث الصفقة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update deal stage
    updateDealStage: builder.mutation({
      query: ({ id, newStageId, modifiedBy }) => ({
        url: `/api/Deal/${id}/stage`,
        method: "PUT",
        params: {
          newStageId,
          modifiedBy,
        },
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Deal"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Deal stage updated successfully!",
            ar: "تم تحديث مرحلة الصفقة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Delete deal
    deleteDeal: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Deal/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Deal"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Deal deleted successfully!",
            ar: "تم حذف الصفقة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

  }),
});

export const {
  useDealsQuery,
  useDealByIdQuery,
  useDealsByPipelineQuery,
  useDealsByAccountQuery,
  useCreateDealMutation,
  useUpdateDealMutation,
  useUpdateDealStageMutation,
  useDeleteDealMutation,
} = dealApi;