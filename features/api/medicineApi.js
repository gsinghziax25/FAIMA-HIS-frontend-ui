import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi4";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const medicineApi = createApi({
  reducerPath: "medicineApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Medicine"],
  endpoints: (builder) => ({
    getMedicineMaster: builder.query({
      query: (params) => ({
        url: `/api/OPD_MedicineMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["Medicine"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    medicineById: builder.query({
      query: ({ id }) => ({
        url: `/api/OPD_MedicineMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["Medicine"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    addMedicine: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_MedicineMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["Medicine"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    updateMedicine: builder.mutation({
      query: (payload) => ({
        url: "/api/OPD_MedicineMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["Medicine"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch { }
      },
    }),
    // medicineApi.js

    getMedicineList: builder.query({
      query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
        const params = new URLSearchParams({
          PageNumber: pageNumber.toString(),
          PageSize: pageSize.toString(),
        });

        if (search?.trim()) {
          params.append("SearchTerm", search);
        }

        return `/api/OPD_MedicineMaster?${params.toString()}`;
      },
    }),
  }),
});

export const {
  useGetMedicineMasterQuery,
  useMedicineByIdQuery,
  useAddMedicineMutation,
  useUpdateMedicineMutation,
  useLazyGetMedicineListQuery,
} = medicineApi;
