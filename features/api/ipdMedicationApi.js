import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";

// IPD Medication Orders + MAR (Medication Administration Record) — admission-scoped.
// Deliberately a separate api slice from ipdApi.js (not merged into it) per this
// feature's build instructions, so it doesn't collide with a parallel agent editing
// ipdApi.js for Vitals at the same time. Same baseQueryWithReauth (HIS.IPDAPI,
// NEXT_PUBLIC_BACKEND_URL11) and createApi/buildQueryParams conventions as ipdApi.js,
// since IPD_MedicationOrder / IPD_MedicationAdministration live in the same backend
// service as IPD_Admission/Ward/Room/Bed. Route/Frequency/Medicine master data is
// intentionally NOT duplicated here — those already exist on opdMasterApi.js
// (useGetRouteOfAdministrationMasterQuery / useGetFrequencyMasterQuery) and
// medicineApi.js (via hooks/useAsyncOptions/useMedicineList), both against
// HIS.OPDAPI, and are reused as-is by ipdMedications/page.jsx.
export const ipdMedicationApi = createApi({
  reducerPath: "ipdMedicationApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["MedicationOrder", "MedicationAdministration"],
  endpoints: (builder) => ({
    // ── MEDICATION ORDER ───────────────────────────────────────
    getMedicationOrdersByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_MedicationOrder/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["MedicationOrder"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createMedicationOrder: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_MedicationOrder",
        method: "POST",
        body: payload,
      }),
      // Creating an order auto-generates its MAR schedule server-side (per this
      // feature's backend contract), so both tags are invalidated together —
      // the new order needs to show up in Active Orders AND its generated doses
      // need to show up in the MAR list, from one request.
      invalidatesTags: ["MedicationOrder", "MedicationAdministration"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    discontinueMedicationOrder: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/IPD_MedicationOrder/${id}/discontinue`,
        method: "POST",
        body: { reason },
      }),
      // Discontinuing an order should also stop showing its still-Scheduled
      // future doses as actionable on the MAR, so both tags are invalidated.
      invalidatesTags: ["MedicationOrder", "MedicationAdministration"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),

    // ── MEDICATION ADMINISTRATION (MAR) ─────────────────────────
    getMedicationAdministrationsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_MedicationAdministration/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["MedicationAdministration"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    administerMedicationDose: builder.mutation({
      query: ({ id, ...payload }) => ({
        url: `/api/IPD_MedicationAdministration/${id}/administer`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["MedicationAdministration"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetMedicationOrdersByAdmissionQuery,
  useLazyGetMedicationOrdersByAdmissionQuery,
  useCreateMedicationOrderMutation,
  useDiscontinueMedicationOrderMutation,

  useGetMedicationAdministrationsByAdmissionQuery,
  useLazyGetMedicationAdministrationsByAdmissionQuery,
  useAdministerMedicationDoseMutation,
} = ipdMedicationApi;
