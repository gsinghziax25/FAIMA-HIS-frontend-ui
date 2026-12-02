import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";

// MRD (Medical Records Department / Health Information Management) module —
// chart-completion deficiency tracking, Release of Information requests, and
// Master Patient Index duplicate detection + merge workflow. Lives on the
// same backend as IPD/OT (port 5012 / baseApi11) — same pragmatic reuse
// choice made for OT in Round 1.
export const mrdApi = createApi({
  reducerPath: "mrdApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["MRDDeficiency", "MRDROIRequest", "MRDPatientMergeRequest"],
  endpoints: (builder) => ({
    // ── DEFICIENCY ────────────────────────────────────────────
    getMRDDeficiencies: builder.query({
      query: (status) => ({
        url: `/api/MRD_Deficiency${status ? `?status=${status}` : ""}`,
        method: "GET",
      }),
      providesTags: ["MRDDeficiency"],
    }),
    scanMRDDeficiencies: builder.mutation({
      query: (payload) => ({
        url: "/api/MRD_Deficiency/scan",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["MRDDeficiency"],
    }),
    completeMRDDeficiency: builder.mutation({
      query: ({ id, userId }) => ({
        url: `/api/MRD_Deficiency/${id}/complete`,
        method: "POST",
        body: { userId },
      }),
      invalidatesTags: ["MRDDeficiency"],
    }),
    waiveMRDDeficiency: builder.mutation({
      query: ({ id, reason, userId }) => ({
        url: `/api/MRD_Deficiency/${id}/waive`,
        method: "POST",
        body: { reason, userId },
      }),
      invalidatesTags: ["MRDDeficiency"],
    }),

    // ── ROI REQUEST ───────────────────────────────────────────
    getMRDROIRequests: builder.query({
      query: (status) => ({
        url: `/api/MRD_ROIRequest${status ? `?status=${status}` : ""}`,
        method: "GET",
      }),
      providesTags: ["MRDROIRequest"],
    }),
    createMRDROIRequest: builder.mutation({
      query: (payload) => ({
        url: "/api/MRD_ROIRequest",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["MRDROIRequest"],
    }),
    fulfillMRDROIRequest: builder.mutation({
      query: ({ id, userId, deliveryMethod }) => ({
        url: `/api/MRD_ROIRequest/${id}/fulfill`,
        method: "POST",
        body: { userId, deliveryMethod },
      }),
      invalidatesTags: ["MRDROIRequest"],
    }),
    denyMRDROIRequest: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/MRD_ROIRequest/${id}/deny`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["MRDROIRequest"],
    }),

    // ── PATIENT MERGE (MPI) ───────────────────────────────────
    getMRDPatientMergeRequests: builder.query({
      query: (status) => ({
        url: `/api/MRD_PatientMergeRequest${status ? `?status=${status}` : ""}`,
        method: "GET",
      }),
      providesTags: ["MRDPatientMergeRequest"],
    }),
    getMRDPotentialDuplicates: builder.query({
      query: ({ tenantId, entityId }) => ({
        url: `/api/MRD_PatientMergeRequest/potential-duplicates?tenantId=${tenantId}&entityId=${entityId}`,
        method: "GET",
      }),
      providesTags: ["MRDPatientMergeRequest"],
    }),
    createMRDPatientMergeRequest: builder.mutation({
      query: (payload) => ({
        url: "/api/MRD_PatientMergeRequest",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["MRDPatientMergeRequest"],
    }),
    approveMRDPatientMergeRequest: builder.mutation({
      query: ({ id, userId }) => ({
        url: `/api/MRD_PatientMergeRequest/${id}/approve`,
        method: "POST",
        body: { userId },
      }),
      invalidatesTags: ["MRDPatientMergeRequest"],
    }),
    rejectMRDPatientMergeRequest: builder.mutation({
      query: ({ id, userId, reason }) => ({
        url: `/api/MRD_PatientMergeRequest/${id}/reject`,
        method: "POST",
        body: { userId, reason },
      }),
      invalidatesTags: ["MRDPatientMergeRequest"],
    }),
    completeMRDPatientMergeRequest: builder.mutation({
      query: (id) => ({
        url: `/api/MRD_PatientMergeRequest/${id}/complete`,
        method: "POST",
      }),
      invalidatesTags: ["MRDPatientMergeRequest"],
    }),
  }),
});

export const {
  useGetMRDDeficienciesQuery,
  useScanMRDDeficienciesMutation,
  useCompleteMRDDeficiencyMutation,
  useWaiveMRDDeficiencyMutation,

  useGetMRDROIRequestsQuery,
  useCreateMRDROIRequestMutation,
  useFulfillMRDROIRequestMutation,
  useDenyMRDROIRequestMutation,

  useGetMRDPatientMergeRequestsQuery,
  useGetMRDPotentialDuplicatesQuery,
  useCreateMRDPatientMergeRequestMutation,
  useApproveMRDPatientMergeRequestMutation,
  useRejectMRDPatientMergeRequestMutation,
  useCompleteMRDPatientMergeRequestMutation,
} = mrdApi;
