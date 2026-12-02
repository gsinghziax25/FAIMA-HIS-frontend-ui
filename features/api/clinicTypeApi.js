import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi3";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const clinicTypeApi = createApi({
  reducerPath: "clinicTypeApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["clinicType"],
  endpoints: (builder) => ({
    clinicTypes: builder.query({
      query: (params) => ({
        url: `/api/ClinicTypeMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["clinicType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    clinicTypeById: builder.query({
      query: ({ id }) => ({
        url: `/api/ClinicTypeMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["clinicType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    deleteClinicType: builder.mutation({
      query: ({ id }) => ({
        url: `/api/ClinicTypeMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["clinicType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateClinicType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ClinicTypeMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["clinicType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),

    createClinicType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ClinicTypeMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["clinicType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    getClinicTypeList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/ClinicTypeMaster?${params.toString()}`;
      },
    }),
  }),
});

export const {
  useClinicTypesQuery,
  useClinicTypeByIdQuery,
  useDeleteClinicTypeMutation,
  useUpdateClinicTypeMutation,
  useCreateClinicTypeMutation,
  useLazyGetClinicTypeListQuery,
} = clinicTypeApi;
