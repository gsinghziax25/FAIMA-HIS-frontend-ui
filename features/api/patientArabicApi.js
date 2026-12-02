import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";

// Bilingual (Arabic) patient name — a separate 1:1 side table auto-populated by
// a local, rule-based transliteration whenever the patient's English name is
// saved (no patient data ever leaves the server). Staff review/correct it here
// against the patient's ID; once saved through this API the record is marked
// verified and the backend will never silently overwrite it again.
export const patientArabicApi = createApi({
  reducerPath: "patientArabicApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PatientArabic"],
  endpoints: (builder) => ({
    patientArabicByPatientId: builder.query({
      query: (patientId) => `/api/Patient_Arabic/patient/${patientId}`,
      providesTags: ["PatientArabic"],
    }),
    transliteratePreview: builder.query({
      query: ({ firstName, middleName, lastName }) => {
        const params = new URLSearchParams();
        if (firstName) params.append("firstName", firstName);
        if (middleName) params.append("middleName", middleName);
        if (lastName) params.append("lastName", lastName);
        return `/api/Patient_Arabic/preview?${params.toString()}`;
      },
    }),
    saveVerifiedPatientArabic: builder.mutation({
      query: (body) => ({
        url: "/api/Patient_Arabic/verified",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PatientArabic"],
    }),
  }),
});

export const {
  usePatientArabicByPatientIdQuery,
  useLazyTransliteratePreviewQuery,
  useSaveVerifiedPatientArabicMutation,
} = patientArabicApi;
