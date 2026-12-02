import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const insuranceProviderApi = createApi({
  reducerPath: "insuranceProviderApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["InsuranceProvider"],
  endpoints: (builder) => ({

    // ================= Insurance Provider =================

    insuranceProviders: builder.query({
      query: () => ({
        url: "/api/InsuranceProvider",
        method: "GET",
      }),
      providesTags: ["InsuranceProvider"],
    }),

    insuranceProviderById: builder.query({
      query: ({ id }) => ({
        url: `/api/InsuranceProvider/${id}`,
        method: "GET",
      }),
      providesTags: ["InsuranceProvider"],
    }),

    insuranceProviderActive: builder.query({
      query: () => ({
        url: "/api/InsuranceProvider/active",
        method: "GET",
      }),
      providesTags: ["InsuranceProvider"],
    }),

    createInsuranceProvider: builder.mutation({
      query: (payload) => ({
        url: "/api/InsuranceProvider",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["InsuranceProvider"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Insurance provider created successfully!",
            ar: "تم إنشاء مزود التأمين بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    updateInsuranceProvider: builder.mutation({
      query: (payload) => ({
        url: "/api/InsuranceProvider",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["InsuranceProvider"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Insurance provider updated successfully!",
            ar: "تم تحديث مزود التأمين بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    deleteInsuranceProvider: builder.mutation({
      query: ({ id }) => ({
        url: `/api/InsuranceProvider/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["InsuranceProvider"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Insurance provider deleted successfully!",
            ar: "تم حذف مزود التأمين بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

  }),
});

export const {
  useInsuranceProvidersQuery,
  useInsuranceProviderByIdQuery,
  useInsuranceProviderActiveQuery,
  useCreateInsuranceProviderMutation,
  useUpdateInsuranceProviderMutation,
  useDeleteInsuranceProviderMutation,
} = insuranceProviderApi;