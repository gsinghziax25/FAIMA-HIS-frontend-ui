import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi3";

// Patient Chart (longitudinal EMR/EHR view) — Problem List CRUD + the two
// read-only PatientEMR aggregation endpoints (Medication Summary, Encounter
// History). Deliberately its own api slice rather than folded into
// patientApi.js, so patientApi.js (Patient Master CRUD) stays untouched.
//
// Uses baseApi3 (NEXT_PUBLIC_BACKEND_URL3, port 5227) — the SAME base query
// patientApi.js uses — because PatientProblem and PatientEMR both live in
// HIS.PatientAPI (confirmed via HIS.PatientAPI/Properties/launchSettings.json
// -> applicationUrl http://localhost:5227, matching URL3). This is NOT the
// same backend as the IPD pages (baseApi11 / URL11 / HIS.IPDAPI), which is
// why this file does not reuse ipdNotesIoApi.js's base query despite the
// similar "new read/CRUD endpoints for a not-yet-built controller" situation.
//
// NOTE: as of writing, HIS.PatientAPI/Controllers does not yet contain
// PatientProblemController.cs or PatientEMRController.cs (grepped and
// confirmed absent) — a parallel agent is expected to land them per the
// given backend contract spec. Routes below are built exactly to that spec;
// re-verify against the controllers once they exist, in particular whether
// list/read responses come back wrapped as { data: [...] } (the CRUD-manager
// convention used elsewhere in this codebase, e.g. patientApi.js) or as a
// raw array (the convention OPD_ImmunizationController's GetByPatientId
// action uses, returning Ok(result) unwrapped). Consuming code in
// patientChart/page.jsx defensively unwraps both shapes (`resp?.data ?? resp`).
export const patientProblemApi = createApi({
  reducerPath: "patientProblemApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PatientProblem", "PatientMedications", "PatientEncounters"],
  endpoints: (builder) => ({
    // ── PROBLEM LIST (PatientProblem CRUD) ──────────────────────────
    getPatientProblems: builder.query({
      query: (patientId) => ({
        url: `/api/PatientProblem/patient/${patientId}`,
        method: "GET",
      }),
      providesTags: ["PatientProblem"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getPatientProblemById: builder.query({
      query: (id) => ({
        url: `/api/PatientProblem/${id}`,
        method: "GET",
      }),
      providesTags: ["PatientProblem"],
    }),
    createPatientProblem: builder.mutation({
      query: (payload) => ({
        url: "/api/PatientProblem",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PatientProblem"],
    }),
    // Primary "Add Problem" entry point per the backend contract — accepts
    // either an existing diagnosisId (promoting a coded diagnosis onto the
    // problem list) or a free-text problemName (for problems with no linked
    // diagnosis record), plus an optional source visit/admission.
    promoteDiagnosisToProblem: builder.mutation({
      query: (payload) => ({
        url: "/api/PatientProblem/promote-diagnosis",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["PatientProblem"],
    }),
    // Standard CRUD update — used for the chart's inline "mark
    // Resolved/Active" action (send the full row back with clinicalStatus /
    // resolvedDate changed), matching the PUT-full-object convention used by
    // e.g. diagnosisApi.js's updateDiagnosis.
    updatePatientProblem: builder.mutation({
      query: (payload) => ({
        url: "/api/PatientProblem",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["PatientProblem"],
    }),
    deletePatientProblem: builder.mutation({
      query: (id) => ({
        url: `/api/PatientProblem/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PatientProblem"],
    }),

    // ── MEDICATION SUMMARY (PatientEMR, read-only) ──────────────────
    // Aggregated across OPD prescriptions, IPD active orders, and discharge
    // medications — new medications are ordered through those actual flows,
    // not from the chart, so there is no create/update endpoint here.
    getPatientMedications: builder.query({
      query: ({ patientId, includeAll = false } = {}) => ({
        url: `/api/PatientEMR/patient/${patientId}/medications`,
        method: "GET",
        params: { includeAll },
      }),
      providesTags: ["PatientMedications"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── ENCOUNTER HISTORY (PatientEMR, read-only) ───────────────────
    // Merged OPD + IPD encounter timeline.
    getPatientEncounters: builder.query({
      query: (patientId) => ({
        url: `/api/PatientEMR/patient/${patientId}/encounters`,
        method: "GET",
      }),
      providesTags: ["PatientEncounters"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── IPD HISTORY NOTES (PatientEMR, read-only) ───────────────────
    // Free-text H&P notes already captured on IPD admissions (PastSurgicalHistory /
    // FamilySocialHistory) — surfaced alongside the OPD-sourced history tables, not a new
    // capture point.
    getIpdHistoryNotes: builder.query({
      query: (patientId) => ({
        url: `/api/PatientEMR/patient/${patientId}/ipd-history-notes`,
        method: "GET",
      }),
    }),
  }),
});

export const {
  // Problem List
  useGetPatientProblemsQuery,
  useLazyGetPatientProblemsQuery,
  useGetPatientProblemByIdQuery,
  useCreatePatientProblemMutation,
  usePromoteDiagnosisToProblemMutation,
  useUpdatePatientProblemMutation,
  useDeletePatientProblemMutation,
  // Medication Summary
  useGetPatientMedicationsQuery,
  // Encounter History
  useGetPatientEncountersQuery,
  // IPD History Notes
  useGetIpdHistoryNotesQuery,
} = patientProblemApi;
