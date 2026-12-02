import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";

// Patient consent & privacy (HL7 FHIR Consent / Saudi PDPL) - HIS.PatientAPI, route api/PatientConsent.
// The server wraps every answer as { success, message, data }; transformResponse unwraps `data`.
//
// Store wiring (done by the registration lead in store/index.js):
//   reducer:    [patientConsentApi.reducerPath]: patientConsentApi.reducer
//   middleware: patientConsentApi.middleware
const unwrap = (r) => (r && typeof r === "object" && "data" in r && "success" in r ? r.data : r);

export const patientConsentApi = createApi({
  reducerPath: "patientConsentApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PatientConsent"],
  endpoints: (builder) => ({
    // Current notice versions: { versions: { PrivacyNotice: "PN-2026.1", ... } }
    consentVersions: builder.query({
      query: () => "/api/PatientConsent/versions",
      transformResponse: unwrap,
    }),

    // { patientId, status: Complete|Pending|Withdrawn, types: [...], history?: [...] }
    patientConsent: builder.query({
      query: ({ patientId, includeHistory = false }) =>
        `/api/PatientConsent/patient/${patientId}?includeHistory=${includeHistory ? "true" : "false"}`,
      transformResponse: unwrap,
      providesTags: (r, e, arg) => [{ type: "PatientConsent", id: arg.patientId }],
    }),

    // { granted: boolean } - gate check for one consent type
    hasPatientConsent: builder.query({
      query: ({ patientId, type }) => `/api/PatientConsent/patient/${patientId}/has/${type}`,
      transformResponse: unwrap,
    }),

    // body: { patientId, items: [CreatePatientConsentDTO] } -> summary
    grantPatientConsent: builder.mutation({
      query: (body) => ({ url: "/api/PatientConsent", method: "POST", body }),
      transformResponse: unwrap,
      invalidatesTags: (r, e, arg) => [{ type: "PatientConsent", id: arg.patientId }],
    }),

    // arg: { id, patientId, reason } -> { consentType, biometricDeletionPending, message, patientStatus }
    withdrawPatientConsent: builder.mutation({
      query: ({ id, reason }) => ({ url: `/api/PatientConsent/${id}/withdraw`, method: "POST", body: { reason } }),
      transformResponse: unwrap,
      invalidatesTags: (r, e, arg) => [{ type: "PatientConsent", id: arg.patientId }],
    }),

    // signature image of one consent row (history list never carries it)
    consentSignature: builder.query({
      query: (id) => `/api/PatientConsent/${id}/signature`,
      transformResponse: unwrap,
    }),
  }),
});

export const {
  useConsentVersionsQuery,
  usePatientConsentQuery,
  useLazyPatientConsentQuery,
  useHasPatientConsentQuery,
  useLazyHasPatientConsentQuery,
  useGrantPatientConsentMutation,
  useWithdrawPatientConsentMutation,
  useLazyConsentSignatureQuery,
} = patientConsentApi;
