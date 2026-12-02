import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const discountApi = createApi({
  reducerPath: "discountApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["discount"],
  endpoints: (builder) => ({
    discount: builder.query({
      query: () => ({
        url: "/api/DiscountMaster",
        method: "GET",
      }),
      providesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    discountById: builder.query({
      query: ({ id }) => ({
        url: `/api/DiscountMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    serviceDiscountMapping: builder.query({
      query: (params) => ({
        url: `/api/ServiceDiscountMapping?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    discountMapperById: builder.query({
      query: ({ id }) => ({
        url: `/api/ServiceDiscountMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    serviceDiscountMappingPost: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ServiceDiscountMapping`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Discount mapping created successfully!",
            ar: "تم إنشاء تعيين الخصم بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    serviceDiscountMappingPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ServiceDiscountMapping`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Discount mapping updated successfully!",
            ar: "تم تحديث تعيين الخصم بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    discountPost: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/DiscountMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Discount created successfully!",
            ar: "تم إنشاء الخصم بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    discountDelete: builder.mutation({
      query: ({ id }) => ({
        url: `/api/DiscountMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    discountPut: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/DiscountMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["discount"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Discount updated successfully!",
            ar: "تم تحديث الخصم بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
  }),
});

export const {
  useDiscountQuery,
  useDiscountByIdQuery,
  useDiscountPostMutation,
  useDiscountPutMutation,
  useDiscountDeleteMutation,
  useServiceDiscountMappingQuery,
  useDiscountMapperByIdQuery,
  useServiceDiscountMappingPostMutation,
  useServiceDiscountMappingPutMutation,
} = discountApi;
