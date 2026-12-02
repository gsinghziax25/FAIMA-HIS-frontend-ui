import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";

// Patient safety registers — Morse Fall Scale, Braden Scale + pressure injury
// occurrence log, and a general adverse-event/incident register. Separate api
// slice from ipdApi.js / ipdNotesIoApi.js / ipdConsultationApi.js, same
// convention as those files. Same baseQueryWithReauth (HIS.IPDAPI,
// NEXT_PUBLIC_BACKEND_URL11) since these entities live in the same backend
// service as IPD_Admission.
export const ipdPatientSafetyApi = createApi({
  reducerPath: "ipdPatientSafetyApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["FallRiskAssessment", "PressureInjuryAssessment", "PressureInjury", "SafetyIncident", "InfectionEvent", "BloodTransfusion"],
  endpoints: (builder) => ({
    // ── FALL RISK (Morse Fall Scale) ──────────────────────────────
    getFallRiskAssessmentsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_FallRiskAssessment/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["FallRiskAssessment"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createFallRiskAssessment: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_FallRiskAssessment",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["FallRiskAssessment"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── SKIN INTEGRITY (Braden Scale) ─────────────────────────────
    getPressureInjuryAssessmentsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_PressureInjuryAssessment/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["PressureInjuryAssessment"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createPressureInjuryAssessment: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_PressureInjuryAssessment",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PressureInjuryAssessment"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── PRESSURE INJURY OCCURRENCES ───────────────────────────────
    getPressureInjuriesByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_PressureInjury/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["PressureInjury"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createPressureInjury: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_PressureInjury",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PressureInjury"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    updatePressureInjuryStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `/api/IPD_PressureInjury/${id}/status`,
        method: "POST",
        body: { status },
      }),
      invalidatesTags: ["PressureInjury"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── SAFETY INCIDENTS ───────────────────────────────────────────
    getSafetyIncidentsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_SafetyIncident/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["SafetyIncident"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getSafetyIncidents: builder.query({
      query: (status) => ({
        url: `/api/IPD_SafetyIncident${status ? `?status=${status}` : ""}`,
        method: "GET",
      }),
      providesTags: ["SafetyIncident"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createSafetyIncident: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_SafetyIncident",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["SafetyIncident"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    reviewSafetyIncident: builder.mutation({
      query: ({ id, reviewNotes }) => ({
        url: `/api/IPD_SafetyIncident/${id}/review`,
        method: "POST",
        body: { reviewNotes },
      }),
      invalidatesTags: ["SafetyIncident"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    closeSafetyIncident: builder.mutation({
      query: ({ id, correctiveAction }) => ({
        url: `/api/IPD_SafetyIncident/${id}/close`,
        method: "POST",
        body: { correctiveAction },
      }),
      invalidatesTags: ["SafetyIncident"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    // ── INFECTION CONTROL ──────────────────────────────────────────
    getInfectionEventsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_InfectionEvent/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["InfectionEvent"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createInfectionEvent: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_InfectionEvent",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["InfectionEvent"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    resolveInfectionEvent: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_InfectionEvent/${id}/resolve`,
        method: "POST",
      }),
      invalidatesTags: ["InfectionEvent"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    // ── BLOOD TRANSFUSION ──────────────────────────────────────────
    getBloodTransfusionsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_BloodTransfusion/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["BloodTransfusion"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createBloodTransfusion: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_BloodTransfusion",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["BloodTransfusion"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetFallRiskAssessmentsByAdmissionQuery,
  useCreateFallRiskAssessmentMutation,

  useGetPressureInjuryAssessmentsByAdmissionQuery,
  useCreatePressureInjuryAssessmentMutation,

  useGetPressureInjuriesByAdmissionQuery,
  useCreatePressureInjuryMutation,
  useUpdatePressureInjuryStatusMutation,

  useGetSafetyIncidentsByAdmissionQuery,
  useGetSafetyIncidentsQuery,
  useCreateSafetyIncidentMutation,
  useReviewSafetyIncidentMutation,
  useCloseSafetyIncidentMutation,

  useGetInfectionEventsByAdmissionQuery,
  useCreateInfectionEventMutation,
  useResolveInfectionEventMutation,

  useGetBloodTransfusionsByAdmissionQuery,
  useCreateBloodTransfusionMutation,
} = ipdPatientSafetyApi;
