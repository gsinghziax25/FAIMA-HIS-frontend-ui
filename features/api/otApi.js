import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";
import { buildQueryParams } from "./baseApi";

// OT (Operation Theatre) module — Round 1: Theatre master, Surgical Procedure
// master, and OT_Case (booking + Scheduled/InProgress/Completed/Cancelled
// lifecycle). Lives on the same backend as IPD (port 5012 / baseApi11) —
// Round 1 pragmatic choice to reuse the existing IPD service rather than
// stand up a new microservice; see project_his_menu_regrouping-adjacent
// memory note if this ever needs to split out.
export const otApi = createApi({
  reducerPath: "otApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Theatre",
    "SurgicalProcedure",
    "OTCase",
    "OTConsent",
    "OTSafetyChecklist",
    "OTAnesthesiaRecord",
    "OTOperativeNote",
    "OTIntraOpVital",
    "OTImplantDevice",
    "OTConsumable",
    "OTBloodProductTransfusion",
    "OTFluidBalance",
    "OTComplication",
    "OTPACURecord",
  ],
  endpoints: (builder) => ({
    // ── THEATRE ───────────────────────────────────────────────
    getTheatres: builder.query({
      query: (params) => ({
        url: `/api/OT_Theatre?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Theatre"],
    }),
    getTheatreById: builder.query({
      query: ({ id }) => ({
        url: `/api/OT_Theatre/${id}`,
        method: "GET",
      }),
      providesTags: ["Theatre"],
    }),
    createTheatre: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Theatre",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Theatre"],
    }),
    updateTheatre: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Theatre",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Theatre"],
    }),

    // ── SURGICAL PROCEDURE MASTER ────────────────────────────
    getSurgicalProcedures: builder.query({
      query: (params) => ({
        url: `/api/OT_SurgicalProcedureMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["SurgicalProcedure"],
    }),
    getSurgicalProcedureById: builder.query({
      query: ({ id }) => ({
        url: `/api/OT_SurgicalProcedureMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["SurgicalProcedure"],
    }),
    createSurgicalProcedure: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_SurgicalProcedureMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["SurgicalProcedure"],
    }),
    updateSurgicalProcedure: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_SurgicalProcedureMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["SurgicalProcedure"],
    }),

    // ── OT CASE ───────────────────────────────────────────────
    getOTCases: builder.query({
      query: (params) => ({
        url: `/api/OT_Case?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["OTCase"],
    }),
    getOTCaseById: builder.query({
      query: ({ id }) => ({
        url: `/api/OT_Case/${id}`,
        method: "GET",
      }),
      providesTags: ["OTCase"],
    }),
    createOTCase: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Case",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTCase"],
    }),
    updateOTCase: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Case",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OTCase"],
    }),
    startOTCase: builder.mutation({
      query: (id) => ({
        url: `/api/OT_Case/${id}/start`,
        method: "POST",
      }),
      invalidatesTags: ["OTCase"],
    }),
    completeOTCase: builder.mutation({
      query: (id) => ({
        url: `/api/OT_Case/${id}/complete`,
        method: "POST",
      }),
      invalidatesTags: ["OTCase"],
    }),
    cancelOTCase: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/OT_Case/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["OTCase"],
    }),

    // ── OT CONSENT ────────────────────────────────────────────
    getOTConsentsByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_Consent/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTConsent"],
    }),
    createOTConsent: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Consent",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTConsent", "OTCase"],
    }),
    updateOTConsent: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Consent",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OTConsent", "OTCase"],
    }),

    // ── OT SAFETY CHECKLIST (WHO) ────────────────────────────
    getOrCreateOTSafetyChecklist: builder.mutation({
      query: ({ caseId, tenantId, entityId, currentUserId }) => ({
        url: `/api/OT_SafetyChecklist/case/${caseId}`,
        method: "POST",
        body: { tenantId, entityId, currentUserId },
      }),
      invalidatesTags: ["OTSafetyChecklist"],
    }),
    updateOTSafetyChecklist: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_SafetyChecklist",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OTSafetyChecklist", "OTCase"],
    }),

    // ── OT ANESTHESIA RECORD ──────────────────────────────────
    getOTAnesthesiaRecordByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_AnesthesiaRecord/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTAnesthesiaRecord"],
    }),
    createOTAnesthesiaRecord: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_AnesthesiaRecord",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTAnesthesiaRecord", "OTCase"],
    }),
    updateOTAnesthesiaRecord: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_AnesthesiaRecord",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OTAnesthesiaRecord", "OTCase"],
    }),

    // ── OT OPERATIVE NOTE ─────────────────────────────────────
    getOTOperativeNoteByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_OperativeNote/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTOperativeNote"],
    }),
    createOTOperativeNote: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_OperativeNote",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTOperativeNote", "OTCase"],
    }),
    updateOTOperativeNote: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_OperativeNote",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OTOperativeNote", "OTCase"],
    }),

    // ── OT INTRA-OP VITALS ────────────────────────────────────
    getOTIntraOpVitalsByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_IntraOpVital/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTIntraOpVital"],
    }),
    createOTIntraOpVital: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_IntraOpVital",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTIntraOpVital"],
    }),

    // ── OT IMPLANT DEVICE ─────────────────────────────────────
    getOTImplantDevicesByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_ImplantDevice/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTImplantDevice"],
    }),
    createOTImplantDevice: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_ImplantDevice",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTImplantDevice"],
    }),

    // ── OT CONSUMABLE ─────────────────────────────────────────
    getOTConsumablesByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_Consumable/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTConsumable"],
    }),
    createOTConsumable: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Consumable",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTConsumable"],
    }),

    // ── OT BLOOD PRODUCT TRANSFUSION ──────────────────────────
    getOTBloodProductTransfusionsByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_BloodProductTransfusion/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTBloodProductTransfusion"],
    }),
    createOTBloodProductTransfusion: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_BloodProductTransfusion",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTBloodProductTransfusion"],
    }),

    // ── OT FLUID BALANCE ──────────────────────────────────────
    getOTFluidBalanceByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_FluidBalance/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTFluidBalance"],
    }),
    createOTFluidBalance: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_FluidBalance",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTFluidBalance"],
    }),
    updateOTFluidBalance: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_FluidBalance",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OTFluidBalance"],
    }),

    // ── OT COMPLICATION ───────────────────────────────────────
    getOTComplicationsByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_Complication/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTComplication"],
    }),
    createOTComplication: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_Complication",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTComplication"],
    }),

    // ── OT PACU RECORD ────────────────────────────────────────
    getOTPACURecordByCase: builder.query({
      query: (caseId) => ({
        url: `/api/OT_PACURecord/case/${caseId}`,
        method: "GET",
      }),
      providesTags: ["OTPACURecord"],
    }),
    createOTPACURecord: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_PACURecord",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["OTPACURecord", "OTCase"],
    }),
    updateOTPACURecord: builder.mutation({
      query: (payload) => ({
        url: "/api/OT_PACURecord",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["OTPACURecord", "OTCase"],
    }),
  }),
});

export const {
  useGetTheatresQuery,
  useLazyGetTheatresQuery,
  useGetTheatreByIdQuery,
  useCreateTheatreMutation,
  useUpdateTheatreMutation,

  useGetSurgicalProceduresQuery,
  useLazyGetSurgicalProceduresQuery,
  useGetSurgicalProcedureByIdQuery,
  useCreateSurgicalProcedureMutation,
  useUpdateSurgicalProcedureMutation,

  useGetOTCasesQuery,
  useGetOTCaseByIdQuery,
  useCreateOTCaseMutation,
  useUpdateOTCaseMutation,
  useStartOTCaseMutation,
  useCompleteOTCaseMutation,
  useCancelOTCaseMutation,

  useGetOTConsentsByCaseQuery,
  useCreateOTConsentMutation,
  useUpdateOTConsentMutation,

  useGetOrCreateOTSafetyChecklistMutation,
  useUpdateOTSafetyChecklistMutation,

  useGetOTAnesthesiaRecordByCaseQuery,
  useCreateOTAnesthesiaRecordMutation,
  useUpdateOTAnesthesiaRecordMutation,

  useGetOTOperativeNoteByCaseQuery,
  useCreateOTOperativeNoteMutation,
  useUpdateOTOperativeNoteMutation,

  useGetOTIntraOpVitalsByCaseQuery,
  useCreateOTIntraOpVitalMutation,

  useGetOTImplantDevicesByCaseQuery,
  useCreateOTImplantDeviceMutation,

  useGetOTConsumablesByCaseQuery,
  useCreateOTConsumableMutation,

  useGetOTBloodProductTransfusionsByCaseQuery,
  useCreateOTBloodProductTransfusionMutation,

  useGetOTFluidBalanceByCaseQuery,
  useCreateOTFluidBalanceMutation,
  useUpdateOTFluidBalanceMutation,

  useGetOTComplicationsByCaseQuery,
  useCreateOTComplicationMutation,

  useGetOTPACURecordByCaseQuery,
  useCreateOTPACURecordMutation,
  useUpdateOTPACURecordMutation,
} = otApi;
