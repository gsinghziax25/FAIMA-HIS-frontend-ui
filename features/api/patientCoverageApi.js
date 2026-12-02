import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";

// Patient insurance / payer coverage (FHIR Coverage) + NPHIES eligibility.
// Server: HIS.PatientAPI PatientCoverageController (api/PatientCoverage).
// Priority 1 = primary, 2 = secondary; at most one live coverage per priority per patient.
// Responses use the standard envelope { success, data, message }.
export const patientCoverageApi = createApi({
  reducerPath: "patientCoverageApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PatientCoverage"],
  endpoints: (builder) => ({
    // Payer master (CRM InsuranceProvider) -> [{ id, name, code }]
    coveragePayers: builder.query({
      query: () => "/api/PatientCoverage/payers",
    }),
    patientCoverages: builder.query({
      query: (patientId) => `/api/PatientCoverage/patient/${patientId}`,
      providesTags: ["PatientCoverage"],
    }),
    // Billing hand-off: { category, invoicePayerType, primary, secondary } (currently valid only)
    patientActiveCoverage: builder.query({
      query: (patientId) => `/api/PatientCoverage/patient/${patientId}/active`,
      providesTags: ["PatientCoverage"],
    }),
    createPatientCoverage: builder.mutation({
      query: ({ patientId, body }) => ({
        url: `/api/PatientCoverage/patient/${patientId}`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["PatientCoverage"],
    }),
    updatePatientCoverage: builder.mutation({
      query: ({ id, body }) => ({
        url: `/api/PatientCoverage/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["PatientCoverage"],
    }),
    deletePatientCoverage: builder.mutation({
      query: (id) => ({ url: `/api/PatientCoverage/${id}`, method: "DELETE" }),
      invalidatesTags: ["PatientCoverage"],
    }),
    // Returns { status: Eligible|NotEligible|Error|NotConfigured, checkedOn, message, benefitSummary }
    checkCoverageEligibility: builder.mutation({
      query: (id) => ({
        url: `/api/PatientCoverage/${id}/check-eligibility`,
        method: "POST",
      }),
      invalidatesTags: ["PatientCoverage"],
    }),
  }),
});

export const {
  useCoveragePayersQuery,
  usePatientCoveragesQuery,
  usePatientActiveCoverageQuery,
  useLazyPatientActiveCoverageQuery,
  useCreatePatientCoverageMutation,
  useUpdatePatientCoverageMutation,
  useDeletePatientCoverageMutation,
  useCheckCoverageEligibilityMutation,
} = patientCoverageApi;
