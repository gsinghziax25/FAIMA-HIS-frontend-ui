import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi11";

// IPD inter-provider/inter-facility referral — closes "No IPD consultation/
// referral" (OPD_Referral only FKs to OPVisitId, unusable from an admission).
// Separate api slice from ipdApi.js / ipdConsultationApi.js / ipdPatientSafetyApi.js,
// same convention as those files. Same baseQueryWithReauth (HIS.IPDAPI,
// NEXT_PUBLIC_BACKEND_URL11) since IPD_Referral lives in the same backend
// service as IPD_Admission.
export const ipdReferralApi = createApi({
  reducerPath: "ipdReferralApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Referral"],
  endpoints: (builder) => ({
    getReferrals: builder.query({
      query: (status) => ({
        url: `/api/IPD_Referral${status ? `?status=${status}` : ""}`,
        method: "GET",
      }),
      providesTags: ["Referral"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getReferralsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/IPD_Referral/admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["Referral"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    createReferral: builder.mutation({
      query: (payload) => ({
        url: "/api/IPD_Referral",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Referral"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    acceptReferral: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_Referral/${id}/accept`,
        method: "POST",
      }),
      invalidatesTags: ["Referral"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    declineReferral: builder.mutation({
      query: ({ id, feedback }) => ({
        url: `/api/IPD_Referral/${id}/decline`,
        method: "POST",
        body: { feedback },
      }),
      invalidatesTags: ["Referral"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    completeReferral: builder.mutation({
      query: ({ id, feedback }) => ({
        url: `/api/IPD_Referral/${id}/complete`,
        method: "POST",
        body: { feedback },
      }),
      invalidatesTags: ["Referral"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    cancelReferral: builder.mutation({
      query: (id) => ({
        url: `/api/IPD_Referral/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: ["Referral"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetReferralsQuery,
  useGetReferralsByAdmissionQuery,
  useCreateReferralMutation,
  useAcceptReferralMutation,
  useDeclineReferralMutation,
  useCompleteReferralMutation,
  useCancelReferralMutation,
} = ipdReferralApi;
