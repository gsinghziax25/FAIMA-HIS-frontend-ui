import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { buildQueryParams } from "./baseApi";

export const edApi = createApi({
  reducerPath: "edApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["EDVisit", "EDBay", "EDZone", "EDTriage", "EDVitals", "EDNursingAssessment", "EDDisposition", "EDConsultation", "EDPrescriptions", "EDProcedures", "EDResultReview"],
  endpoints: (builder) => ({
    getEDTrackBoard: builder.query({
      query: ({ entityId, status } = {}) => {
        const params = new URLSearchParams();
        if (status) params.append("status", status);
        return { url: `/api/ED_Visit/trackboard/${entityId}?${params.toString()}`, method: "GET" };
      },
      providesTags: ["EDVisit"],
    }),
    getEDVisitById: builder.query({
      query: (id) => ({ url: `/api/ED_Visit/${id}`, method: "GET" }),
      providesTags: ["EDVisit"],
    }),
    createEDVisit: builder.mutation({
      query: (payload) => ({
        url: "/api/ED_Visit",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["EDVisit"],
    }),
    updateEDVisitStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/api/ED_Visit/${id}/status`,
        method: "POST",
        body: { status },
      }),
      invalidatesTags: ["EDVisit"],
    }),
    assignEDVisitBay: builder.mutation({
      query: ({ id, bayId }) => ({
        url: `/api/ED_Visit/${id}/assign-bay`,
        method: "POST",
        body: { bayId },
      }),
      invalidatesTags: ["EDVisit", "EDBay"],
    }),
    assignEDVisitProvider: builder.mutation({
      query: ({ id, providerId }) => ({
        url: `/api/ED_Visit/${id}/assign-provider`,
        method: "POST",
        body: { providerId },
      }),
      invalidatesTags: ["EDVisit"],
    }),

    // ── ED BAY ──────────────────────────────────────────────
    getEDBays: builder.query({
      query: (params) => ({ url: "/api/ED_Bay", method: "GET", params }),
      providesTags: ["EDBay"],
    }),
    getVacantEDBays: builder.query({
      query: (entityId) => ({ url: `/api/ED_Bay/vacant/${entityId}`, method: "GET" }),
      providesTags: ["EDBay"],
    }),
    createEDBay: builder.mutation({
      query: (payload) => ({ url: "/api/ED_Bay", method: "POST", body: payload }),
      invalidatesTags: ["EDBay"],
    }),
    updateEDBay: builder.mutation({
      query: (payload) => ({ url: "/api/ED_Bay", method: "PUT", body: payload }),
      invalidatesTags: ["EDBay"],
    }),
    assignEDBay: builder.mutation({
      query: (id) => ({ url: `/api/ED_Bay/${id}/assign`, method: "POST" }),
      invalidatesTags: ["EDBay", "EDVisit"],
    }),
    releaseEDBay: builder.mutation({
      query: (id) => ({ url: `/api/ED_Bay/${id}/release`, method: "POST" }),
      invalidatesTags: ["EDBay", "EDVisit"],
    }),

    // ── ED ZONE MASTER (care area a bay belongs to) ────────
    getEDZones: builder.query({
      query: (params) => ({ url: `/api/ED_ZoneMaster?${buildQueryParams(params)}`, method: "GET" }),
      providesTags: ["EDZone"],
    }),
    createEDZone: builder.mutation({
      query: (payload) => ({ url: "/api/ED_ZoneMaster", method: "POST", body: payload }),
      invalidatesTags: ["EDZone"],
    }),
    updateEDZone: builder.mutation({
      query: (payload) => ({ url: "/api/ED_ZoneMaster", method: "PUT", body: payload }),
      invalidatesTags: ["EDZone"],
    }),
    deleteEDZone: builder.mutation({
      query: (id) => ({ url: `/api/ED_ZoneMaster/${id}`, method: "DELETE" }),
      invalidatesTags: ["EDZone"],
    }),

    // ── ED TRIAGE (real ESI v5) ────────────────────────────
    getEDTriageByVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/ED_Triage/visit/${edVisitId}`, method: "GET" }),
      providesTags: ["EDTriage"],
    }),
    createEDTriage: builder.mutation({
      query: (payload) => ({ url: "/api/ED_Triage", method: "POST", body: payload }),
      invalidatesTags: ["EDTriage", "EDVisit"],
    }),

    // ── ED VITALS (reuses shared OPD_VitalTypeMaster catalog) ─
    getEDVitalSessionsByVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/ED_VitalSession/visit/${edVisitId}`, method: "GET" }),
      providesTags: ["EDVitals"],
    }),
    recordEDVitals: builder.mutation({
      query: (payload) => ({ url: "/api/ED_VitalSession/record", method: "POST", body: payload }),
      invalidatesTags: ["EDVitals"],
    }),

    // ── ED DISPOSITION (discharge/transfer/AMA/expired; Admitted is auto-recorded) ─
    getEDDispositionByVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/ED_Disposition/visit/${edVisitId}`, method: "GET" }),
      providesTags: ["EDDisposition"],
    }),
    createEDDisposition: builder.mutation({
      query: (payload) => ({ url: "/api/ED_Disposition", method: "POST", body: payload }),
      invalidatesTags: ["EDDisposition", "EDVisit"],
    }),

    // ── ED CLINICAL DOCUMENTATION (SOAP notes, mirrors IPD_Consultation) ─
    getEDConsultationsByVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/ED_Consultation/visit/${edVisitId}`, method: "GET" }),
      providesTags: ["EDConsultation"],
    }),
    createEDConsultation: builder.mutation({
      query: (payload) => ({ url: "/api/ED_Consultation", method: "POST", body: payload }),
      invalidatesTags: ["EDConsultation"],
    }),

    // ── ED NURSING ASSESSMENT (Morse Fall Scale + pain + allergy review) ─
    getEDNursingAssessmentsByVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/ED_NursingAssessment/visit/${edVisitId}`, method: "GET" }),
      providesTags: ["EDNursingAssessment"],
    }),
    createEDNursingAssessment: builder.mutation({
      query: (payload) => ({ url: "/api/ED_NursingAssessment", method: "POST", body: payload }),
      invalidatesTags: ["EDNursingAssessment"],
    }),

    // ── ED PRESCRIPTIONS (reuses OPD_Prescription/OPD_PrescriptionItem —
    // create endpoints are visit-agnostic, see opdMasterApi's
    // useAddPrescriptionPostFirstMutation/useAddPrescriptionPostSecondMutation
    // — this is just the ED-keyed read side) ─
    getEDPrescriptionsByVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/OPD_Prescription/ed-visit/${edVisitId}`, method: "GET" }),
      providesTags: ["EDPrescriptions"],
    }),

    // ── ED PROCEDURES (reuses OPD_Procedure — real CPT-coded bedside-
    // procedure catalog, consent gate, Joint Commission Universal Protocol
    // time-out — keyed to this ED visit via the same dual-visit-source
    // OPVisitId/EDVisitId pattern as Lab/Radiology/Prescriptions) ─
    getEDProceduresByVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/OPD_Procedure/ed-visit/${edVisitId}`, method: "GET" }),
      providesTags: ["EDProcedures"],
    }),
    createEDProcedureOrder: builder.mutation({
      query: (payload) => ({ url: "/api/OPD_Procedure", method: "POST", body: payload }),
      invalidatesTags: ["EDProcedures"],
    }),
    completeEDProcedureOrder: builder.mutation({
      query: ({ id, ...body }) => ({ url: `/api/OPD_Procedure/${id}/complete`, method: "POST", body }),
      invalidatesTags: ["EDProcedures"],
    }),
    cancelEDProcedureOrder: builder.mutation({
      query: ({ id, reason }) => ({ url: `/api/OPD_Procedure/${id}/cancel`, method: "POST", body: { reason } }),
      invalidatesTags: ["EDProcedures"],
    }),

    // ── ED RESULTS REVIEW GATE (consolidated pending Lab/Radiology results
    // the ED provider must acknowledge — distinct from Lab's own
    // verification and Radiology's own report sign-off) ─
    getEDPendingResults: builder.query({
      query: (edVisitId) => ({ url: `/api/ED_ResultReview/visit/${edVisitId}/pending`, method: "GET" }),
      providesTags: ["EDResultReview"],
    }),
    markEDResultReviewed: builder.mutation({
      query: ({ edVisitId, sourceType, orderItemId, reviewedBy }) => ({
        url: `/api/ED_ResultReview/visit/${edVisitId}/mark-reviewed`,
        method: "POST",
        body: { sourceType, orderItemId, reviewedBy },
      }),
      invalidatesTags: ["EDResultReview", "EDVisit"],
    }),
  }),
});

export const {
  useGetEDTrackBoardQuery,
  useGetEDVisitByIdQuery,
  useCreateEDVisitMutation,
  useUpdateEDVisitStatusMutation,
  useAssignEDVisitBayMutation,
  useAssignEDVisitProviderMutation,
  useGetEDBaysQuery,
  useGetVacantEDBaysQuery,
  useCreateEDBayMutation,
  useUpdateEDBayMutation,
  useAssignEDBayMutation,
  useReleaseEDBayMutation,
  useGetEDZonesQuery,
  useLazyGetEDZonesQuery,
  useCreateEDZoneMutation,
  useUpdateEDZoneMutation,
  useDeleteEDZoneMutation,
  useGetEDTriageByVisitQuery,
  useCreateEDTriageMutation,
  useGetEDVitalSessionsByVisitQuery,
  useRecordEDVitalsMutation,
  useGetEDDispositionByVisitQuery,
  useCreateEDDispositionMutation,
  useGetEDConsultationsByVisitQuery,
  useCreateEDConsultationMutation,
  useGetEDPrescriptionsByVisitQuery,
  useGetEDNursingAssessmentsByVisitQuery,
  useCreateEDNursingAssessmentMutation,
  useGetEDProceduresByVisitQuery,
  useCreateEDProcedureOrderMutation,
  useCompleteEDProcedureOrderMutation,
  useCancelEDProcedureOrderMutation,
  useGetEDPendingResultsQuery,
  useMarkEDResultReviewedMutation,
} = edApi;
