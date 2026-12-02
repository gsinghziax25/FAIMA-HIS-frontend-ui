import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";

// IPD Nursing (Clinical) Notes + Intake/Output charting — admission-scoped.
// Deliberately a separate api slice from ipdApi.js / ipdMedicationApi.js (not merged
// into either) so this doesn't collide with those files while they're being wired
// up elsewhere. Same baseQueryWithReauth (HIS.IPDAPI, NEXT_PUBLIC_BACKEND_URL11) and
// createApi conventions as ipdApi.js / ipdMedicationApi.js, since IPD_ClinicalNote /
// IPD_IntakeOutputEntry live in the same backend service as IPD_Admission and the
// other IPD detail entities.
//
// NOTE: as of writing, HIS.IPDAPI/Controllers/IPDDetailsModule does not yet contain
// IPD_ClinicalNoteController.cs or IPD_IntakeOutputEntryController.cs (only the
// Admission/MedicationOrder/MedicationAdministration/VitalSession/VitalValue/
// VitalAlert/DischargeMedication controllers exist there right now) — a parallel
// agent is expected to land them. Routes below are built exactly to the given
// backend contract spec; re-verify against the controllers once they exist.
export const ipdNotesIoApi = createApi({
  reducerPath: "ipdNotesIoApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["ClinicalNote", "IntakeOutputEntry"],
  endpoints: (builder) => ({
    // ── CLINICAL / NURSING NOTES ──────────────────────────────────
    getClinicalNotesByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_ClinicalNote/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["ClinicalNote"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createClinicalNote: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_ClinicalNote",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["ClinicalNote"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── INTAKE / OUTPUT ────────────────────────────────────────────
    getIntakeOutputEntriesByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_IntakeOutputEntry/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["IntakeOutputEntry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createIntakeOutputEntry: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_IntakeOutputEntry",
        method: "POST",
        body: payload,
      }),
      // A new entry changes both the raw history list and today's summary
      // totals, so invalidate the same tag both endpoints share.
      invalidatesTags: ["IntakeOutputEntry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getIntakeOutputSummary: builder.query({
      // fromDate/toDate optional — omit both to get the server's "today" default.
      query: ({ admissionId, fromDate, toDate } = {}) => {
        const params = new URLSearchParams();
        if (fromDate) params.set("fromDate", fromDate);
        if (toDate) params.set("toDate", toDate);
        const qs = params.toString();
        return {
          url: `/api/IPD_IntakeOutputEntry/admission/${admissionId}/summary${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["IntakeOutputEntry"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetClinicalNotesByAdmissionQuery,
  useLazyGetClinicalNotesByAdmissionQuery,
  useCreateClinicalNoteMutation,

  useGetIntakeOutputEntriesByAdmissionQuery,
  useLazyGetIntakeOutputEntriesByAdmissionQuery,
  useCreateIntakeOutputEntryMutation,
  useGetIntakeOutputSummaryQuery,
  useLazyGetIntakeOutputSummaryQuery,
} = ipdNotesIoApi;
