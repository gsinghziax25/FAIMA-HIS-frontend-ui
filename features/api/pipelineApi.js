import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const pipelineApi = createApi({
  reducerPath: "pipelineApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Pipeline", "DealStage"],
  endpoints: (builder) => ({

    // ================= Pipeline =================

    pipelines: builder.query({
      query: () => ({
        url: "/api/Pipeline",
        method: "GET",
      }),
      providesTags: ["Pipeline"],
    }),

    pipelineById: builder.query({
      query: ({ id }) => ({
        url: `/api/Pipeline/${id}`,
        method: "GET",
      }),
      providesTags: ["Pipeline"],
    }),

    pipelineDefault: builder.query({
      query: () => ({
        url: "/api/Pipeline/default",
        method: "GET",
      }),
      providesTags: ["Pipeline"],
    }),

    createPipeline: builder.mutation({
      query: (payload) => ({
        url: "/api/Pipeline",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Pipeline"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Pipeline created successfully!",
            ar: "تم إنشاء مسار المبيعات بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    updatePipeline: builder.mutation({
      query: (payload) => ({
        url: "/api/Pipeline",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Pipeline"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Pipeline updated successfully!",
            ar: "تم تحديث مسار المبيعات بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    deletePipeline: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Pipeline/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Pipeline"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Pipeline deleted successfully!",
            ar: "تم حذف مسار المبيعات بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Deal Stage =================

    dealStages: builder.query({
      query: () => ({
        url: "/api/DealStage",
        method: "GET",
      }),
      providesTags: ["DealStage"],
    }),

    dealStageById: builder.query({
      query: ({ id }) => ({
        url: `/api/DealStage/${id}`,
        method: "GET",
      }),
      providesTags: ["DealStage"],
    }),

    dealStagesByPipeline: builder.query({
      query: ({ pipelineId }) => ({
        url: `/api/DealStage/by-pipeline/${pipelineId}`,
        method: "GET",
      }),
      providesTags: ["DealStage"],
    }),

    createDealStage: builder.mutation({
      query: (payload) => ({
        url: "/api/DealStage",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["DealStage"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Deal stage created successfully!",
            ar: "تم إنشاء مرحلة الصفقة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    updateDealStage: builder.mutation({
      query: (payload) => ({
        url: "/api/DealStage",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["DealStage"],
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

    deleteDealStage: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DealStage/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["DealStage"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Deal stage deleted successfully!",
            ar: "تم حذف مرحلة الصفقة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

  }),
});

export const {
  // Pipeline
  usePipelinesQuery,
  usePipelineByIdQuery,
  usePipelineDefaultQuery,
  useCreatePipelineMutation,
  useUpdatePipelineMutation,
  useDeletePipelineMutation,

  // Deal Stage
  useDealStagesQuery,
  useDealStageByIdQuery,
  useDealStagesByPipelineQuery,
  useCreateDealStageMutation,
  useUpdateDealStageMutation,
  useDeleteDealStageMutation,
} = pipelineApi;