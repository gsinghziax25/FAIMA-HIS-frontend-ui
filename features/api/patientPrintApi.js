import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";

// Print audit + post-registration actions (api/PatientPrint). Responses are { success, data, message }.
// Not registered in the store yet: the lead adds patientPrintApi.reducerPath / reducer / middleware.
export const patientPrintApi = createApi({
  reducerPath: "patientPrintApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PatientPrint"],
  endpoints: (builder) => ({
    // [{ documentType, lastPrintedOn, count }] - always the five document types
    getPrintStatus: builder.query({
      query: (patientId) => `/api/PatientPrint/patient/${patientId}/status`,
      providesTags: (r, e, patientId) => [{ type: "PatientPrint", id: `status-${patientId}` }],
    }),
    // [{ id, documentType, isReprint, reason, language, printedBy, printedByName, printedOn }]
    getPrintHistory: builder.query({
      query: (patientId) => `/api/PatientPrint/patient/${patientId}`,
      providesTags: (r, e, patientId) => [{ type: "PatientPrint", id: `history-${patientId}` }],
    }),
    // body: { patientId, documentType, language, reason? } -> { isReprint }
    logPrint: builder.mutation({
      query: (body) => ({ url: "/api/PatientPrint/log", method: "POST", body }),
      invalidatesTags: (r, e, body) => [
        { type: "PatientPrint", id: `status-${body.patientId}` },
        { type: "PatientPrint", id: `history-${body.patientId}` },
      ],
    }),
    // -> { sent, reason: null | "NoOptIn" | "NoGateway" | "NoPhone" | "Failed" }
    sendWelcomeMessage: builder.mutation({
      query: (patientId) => ({ url: `/api/PatientPrint/patient/${patientId}/welcome-message`, method: "POST" }),
    }),
  }),
});

export const {
  useGetPrintStatusQuery,
  useGetPrintHistoryQuery,
  useLogPrintMutation,
  useSendWelcomeMessageMutation,
} = patientPrintApi;
