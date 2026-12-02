import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { buildQueryParams } from "./baseApi";

export const diagnosisApi = createApi({
  reducerPath: "diagnosisApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Diagnosis", "OPVisits"],
  endpoints: (builder) => ({
    getDiagnosisMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_DiagnosisMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Diagnosis"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    diagnosisById: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_DiagnosisMaster/${id}`,
        method: "GET",
      }),

      providesTags: ["Diagnosis"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    getAllCreatedDiagnosis: builder.query({
      query: () => ({
        url: "/api/OPD_Diagnosis",
        method: "GET",
      }),

      providesTags: ["Diagnosis"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    addDiagnosis: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DiagnosisMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Diagnosis"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    updateDiagnosis: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_DiagnosisMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Diagnosis"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    diagnosisCreation: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Diagnosis",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Diagnosis"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    diagnosisMapperById: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_Diagnosis/${id}`,
        method: "GET",
      }),
      providesTags: ["Diagnosis"],
    }),
    diagnosisUpdate: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_Diagnosis",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Diagnosis"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    getOpVisits: builder.query({
      query: () => ({
        url: "/api/OPD_Visit",
        method: "GET",
      }),
      providesTags: ["OPVisits"],
    }),
  }),
});

export const {
  useGetDiagnosisMasterQuery,
  useLazyGetDiagnosisMasterQuery,
  useGetAllCreatedDiagnosisQuery,
  useDiagnosisByIdQuery,
  useAddDiagnosisMutation,
  useDiagnosisCreationMutation,
  useDiagnosisMapperByIdQuery,
  useDiagnosisUpdateMutation,
  useUpdateDiagnosisMutation,
  useGetOpVisitsQuery,
} = diagnosisApi;
