import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";

export const physicalExaminationApi = createApi({
  reducerPath: "physicalExaminationApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["physicalExamination"],
  endpoints: (builder) => ({
    addPhysicalExamination: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_PhysicalExamination",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["physicalExamination"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    getPhysicalExaminationOpdVisit: builder.query({
      query: (id) => ({
        url: `/api/OPD_PhysicalExamination/physical-examination?opVisitId=${id}`,
        method: "GET",
      }),
      providesTags: ["physicalExamination"],
    }),
  }),
});

export const {
  useAddPhysicalExaminationMutation,
  useGetPhysicalExaminationOpdVisitQuery,
} = physicalExaminationApi;
