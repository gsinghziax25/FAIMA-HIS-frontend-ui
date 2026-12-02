import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const investigationApi = createApi({
  reducerPath: "investigationApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Investigation"],
  endpoints: (builder) => ({
    getInvestigationMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_InvestigationMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Investigation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    investigationById: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_InvestigationMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Investigation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    addInvestigation: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_InvestigationMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Investigation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    updateInvestigation: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_InvestigationMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Investigation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetInvestigationMasterQuery,
  useInvestigationByIdQuery,
  useAddInvestigationMutation,
  useUpdateInvestigationMutation,
} = investigationApi;
