import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";

// Physician SOAP progress notes — the doctor-authored counterpart to
// IPD_ClinicalNote (nursing/DAR-scoped, see ipdNotesIoApi.js). Deliberately a
// separate api slice from ipdApi.js / ipdNotesIoApi.js, same convention as
// those two files splitting off from each other. Same baseQueryWithReauth
// (HIS.IPDAPI, NEXT_PUBLIC_BACKEND_URL11) since IPD_Consultation lives in the
// same backend service as IPD_Admission and the other IPD detail entities.
//
// (Originally shipped alongside a lab/radiology IPD_Order slice in this same
// file, named ipdOrdersApi.js. IPD_Order was rolled back per a scope decision
// to defer lab/billing work — this file was renamed and trimmed to keep only
// what's still in the codebase.)
export const ipdConsultationApi = createApi({
  reducerPath: "ipdConsultationApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Consultation"],
  endpoints: (builder) => ({
    getConsultationsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_Consultation/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["Consultation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createConsultation: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Consultation",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Consultation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetConsultationsByAdmissionQuery,
  useLazyGetConsultationsByAdmissionQuery,
  useCreateConsultationMutation,
} = ipdConsultationApi;
