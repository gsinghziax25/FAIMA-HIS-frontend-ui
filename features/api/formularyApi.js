import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";

export const formularyApi = createApi({
  reducerPath: "formularyApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["FormularyReview", "DrugSubstitution"],
  endpoints: (builder) => ({
    // ── Formulary Review (approval workflow) ──
    getFormularyReviewsByEntity: builder.query({
      query: (entityId) => ({
        url: `/api/OPD_FormularyReview/entity/${entityId}`,
        method: "GET",
      }),
      providesTags: ["FormularyReview"],
    }),
    getPendingFormularyReviews: builder.query({
      query: (entityId) => ({
        url: `/api/OPD_FormularyReview/entity/${entityId}/pending`,
        method: "GET",
      }),
      providesTags: ["FormularyReview"],
    }),
    requestFormularyChange: builder.mutation({
      query: ({ tenantId, entityId, ...payload }) => ({
        url: `/api/OPD_FormularyReview/request?tenantId=${tenantId}&entityId=${entityId}`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["FormularyReview"],
    }),
    approveFormularyChange: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/OPD_FormularyReview/${id}/approve`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["FormularyReview", "DrugSubstitution"],
    }),
    rejectFormularyChange: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/OPD_FormularyReview/${id}/reject`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["FormularyReview"],
    }),

    // ── Drug Substitution Rules ──
    getSubstitutionsByEntity: builder.query({
      query: (entityId) => ({
        url: `/api/OPD_DrugSubstitutionMaster/entity/${entityId}`,
        method: "GET",
      }),
      providesTags: ["DrugSubstitution"],
    }),
    addSubstitution: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DrugSubstitutionMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["DrugSubstitution"],
    }),
    deleteSubstitution: builder.mutation({
      query: (id) => ({
        url: `/api/OPD_DrugSubstitutionMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["DrugSubstitution"],
    }),
  }),
});

export const {
  useGetFormularyReviewsByEntityQuery,
  useGetPendingFormularyReviewsQuery,
  useRequestFormularyChangeMutation,
  useApproveFormularyChangeMutation,
  useRejectFormularyChangeMutation,
  useGetSubstitutionsByEntityQuery,
  useAddSubstitutionMutation,
  useDeleteSubstitutionMutation,
} = formularyApi;
