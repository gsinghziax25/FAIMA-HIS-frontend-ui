import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const referringDoctorApi = createApi({
  reducerPath: "referringDoctorApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["ReferringDoctor"],
  endpoints: (builder) => ({

    // ================= Referring Doctor =================

    referringDoctors: builder.query({
      query: () => ({
        url: "/api/ReferringDoctor",
        method: "GET",
      }),
      providesTags: ["ReferringDoctor"],
    }),

    referringDoctorById: builder.query({
      query: ({ id }) => ({
        url: `/api/ReferringDoctor/${id}`,
        method: "GET",
      }),
      providesTags: ["ReferringDoctor"],
    }),

    referringDoctorActive: builder.query({
      query: () => ({
        url: "/api/ReferringDoctor/active",
        method: "GET",
      }),
      providesTags: ["ReferringDoctor"],
    }),

    createReferringDoctor: builder.mutation({
      query: (payload) => ({
        url: "/api/ReferringDoctor",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["ReferringDoctor"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Referring doctor created successfully!",
            ar: "تم إنشاء الطبيب المُحيل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    updateReferringDoctor: builder.mutation({
      query: (payload) => ({
        url: "/api/ReferringDoctor",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["ReferringDoctor"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Referring doctor updated successfully!",
            ar: "تم تحديث الطبيب المُحيل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    deleteReferringDoctor: builder.mutation({
      query: ({ id }) => ({
        url: `/api/ReferringDoctor/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["ReferringDoctor"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Referring doctor deleted successfully!",
            ar: "تم حذف الطبيب المُحيل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

  }),
});

export const {
  useReferringDoctorsQuery,
  useReferringDoctorByIdQuery,
  useReferringDoctorActiveQuery,
  useCreateReferringDoctorMutation,
  useUpdateReferringDoctorMutation,
  useDeleteReferringDoctorMutation,
} = referringDoctorApi;