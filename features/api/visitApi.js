import { createApi } from "@reduxjs/toolkit/query/react";
import { buildQueryParams } from "./baseApi";
import { baseQueryWithReauth } from "./baseApi4";

export const visitApi = createApi({
  reducerPath: "visitApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Visits"],
  endpoints: (builder) => ({
    getVisitStatusMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_VisitStatusMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Visits"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    getOPDOPVisitList: builder.query({
      query: (params) => {
        const search = new URLSearchParams();
        if (params?.pageNumber) search.append("PageNumber", params.pageNumber);
        if (params?.pageSize) search.append("PageSize", params.pageSize);
        const qs = search.toString();
        return {
          url: `/api/OPD_OPVisit${qs ? `?${qs}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["Visits"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    visitStatusById: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_VisitStatusMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Visits"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    addVisitStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_VisitStatusMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Visits"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    updateVisitStatus: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_VisitStatusMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Visits"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useGetVisitStatusMasterQuery,
  useGetOPDOPVisitListQuery,
  useVisitStatusByIdQuery,
  useAddVisitStatusMutation,
  useUpdateVisitStatusMutation,
} = visitApi;
