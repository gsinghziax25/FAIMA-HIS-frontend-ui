import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const serviceCreationApi = createApi({
  reducerPath: "serviceCreationApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "serviceMaster",
    "policyMaster",
    "serviceCommissionMapping",
    "serviceCreation",
    "discountMaster",
    "invoice",
  ],
  endpoints: (builder) => ({
    commissionMaster: builder.query({
      query: (params) => ({
        url: `/api/CommissionMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["serviceCreation"],
    }),
    commissionMasterById: builder.query({
      query: ({ id }) => ({
        url: `/api/CommissionMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceCreation"],
    }),
    commissionMasterPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/CommissionMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceCreation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Commission created successfully!",
            ar: "تم إنشاء العمولة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    commissionMasterPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/CommissionMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceCreation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Commission updated successfully!",
            ar: "تم تحديث العمولة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    discountMaster: builder.query({
      query: () => ({ url: "/api/DiscountMaster", method: "GET" }),
      providesTags: ["discountMaster"], // ✅ was already correct
    }),
    discountMasterById: builder.query({
      query: ({ id }) => ({ url: `/api/DiscountMaster/${id}`, method: "GET" }),
      providesTags: ["discountMaster"], // ✅ was already correct
    }),
    discountMasterPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/DiscountMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["discountMaster"],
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
    discountMasterPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/DiscountMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["discountMaster"],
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

    serviceCommissionMapping: builder.query({
      query: (params) => ({
        url: `/api/ServiceCommissionMapping?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["serviceCommissionMapping"], // ✅ was already correct
    }),
    serviceCommissionMappingPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceCommissionMapping",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceCommissionMapping"],
    }),
    serviceCommissionMappingPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceCommissionMapping",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceCommissionMapping"],
    }),

    serviceCommissionProviderMapping: builder.query({
      query: () => ({
        url: "/api/ServiceProviderCommissionMapping",
        method: "GET",
      }),
      providesTags: ["serviceCreation"], // ← FIXED: was invalidatesTags
    }),
    serviceCommissionMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/ServiceCommissionMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceCommissionMapping"], // ← FIXED: was invalidatesTags
    }),

    serviceCommissionMappingBySubServiceId: builder.query({
      query: ({ subServiceId }) => ({
        url: `/api/ServiceCommissionMapping/BySubServiceId/${subServiceId}`,
        method: "GET",
      }),
      providesTags: ["serviceCommissionMapping"], // ← FIXED: was invalidatesTags
    }),

    serviceDiscountMapping: builder.query({
      query: () => ({ url: "/api/ServiceDiscountMapping", method: "GET" }),
      providesTags: ["serviceCreation"], // ← FIXED: was invalidatesTags
    }),

    serviceDiscountMappingBySubServiceId: builder.query({
      query: ({ subServiceId }) => ({
        url: `/api/ServiceDiscountMapping/BySubServiceId/${subServiceId}`,
        method: "GET",
      }),
      providesTags: ["serviceCreation"], // ← FIXED: was invalidatesTags
    }),

    serviceProviderDiscountMapping: builder.query({
      query: () => ({
        url: "/api/ServiceProviderDiscountMapping",
        method: "GET",
      }),
      providesTags: ["serviceCreation"], // ← FIXED: was invalidatesTags
    }),
    serviceProviderDiscountMappingPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceProviderDiscountMapping",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceCreation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider discount mapping created successfully!",
            ar: "تم إنشاء تعيين خصم المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    serviceProviderDiscountMappingPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceProviderDiscountMapping",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceCreation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider discount mapping updated successfully!",
            ar: "تم تحديث تعيين خصم المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    getServiceProviderDiscountMappingList: builder.query({
      query: () => ({
        url: "/api/ServiceProviderDiscountMapping/List-All",
        method: "GET",
      }),
      providesTags: ["serviceCreation"],
    }),

    serviceCommissionProviderMappingPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceProviderCommissionMapping",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["serviceCreation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider commission mapping created successfully!",
            ar: "تم إنشاء تعيين عمولة المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    serviceCommissionProviderMappingPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceProviderCommissionMapping",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["serviceCreation"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Provider commission mapping updated successfully!",
            ar: "تم تحديث تعيين عمولة المزود بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    serviceProviderDiscountMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/ServiceProviderDiscountMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceCreation"], // ← FIXED: was invalidatesTags
    }),

    policyMaster: builder.query({
      query: (params) => ({
        url: `/api/PolicyMaster?${buildQueryParams(params)}`,
      }),
      providesTags: ["policyMaster"], // ← FIXED: was invalidatesTags
    }),
    policyMasterById: builder.query({
      query: ({ id }) => ({ url: `/api/PolicyMaster/${id}`, method: "GET" }),
      providesTags: ["policyMaster"], // ← FIXED: was invalidatesTags
    }),
    policyMasterPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/PolicyMaster",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["policyMaster"], // ✅ was already correct
    }),
    policyMasterPut: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/PolicyMaster",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["policyMaster"], // ✅ was already correct
    }),

    serviceCommissionProviderMappingById: builder.query({
      query: ({ id }) => ({
        url: `/api/ServiceProviderCommissionMapping/${id}`,
        method: "GET",
      }),
      providesTags: ["serviceCreation"], // ← FIXED: was invalidatesTags
    }),

    serviceTaxMapping: builder.query({
      query: () => ({ url: "/api/ServiceTaxMapping", method: "GET" }),
      providesTags: ["invoice"], // ✅ was already correct
    }),
    serviceTaxMappingPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/ServiceTaxMapping",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["invoice"], // ← FIXED: was invalidating "serviceCreation" which doesn't match "invoice" providesTags
    }),

    servicePost: builder.mutation({
      query: (payload) => ({
        url: "/api/InvoiceService/CreateInvoiceServiceBySP",
        method: "POST",
        body: payload,
      }),
    }),
    getServiceProviderDiscountMappingBySubServiceId: builder.query({
      query: ({ subServiceId }) => ({
        url: "/api/ServiceProviderDiscountMapping/List-All",
        method: "GET",
        params: {
          subServiceId,
        },
      }),
      providesTags: ["serviceCreation"],
    }),

    getServiceProviderCommissionMappingBySubServiceId: builder.query({
      query: ({ subServiceId }) => ({
        url: "/api/ServiceProviderCommissionMapping/List-All",
        method: "GET",
        params: {
          subServiceId,
        },
      }),
      providesTags: ["serviceCreation"],
    }),
  }),
});

export const {
  useServicePostMutation,
  useCommissionMasterQuery,
  useCommissionMasterByIdQuery,
  useCommissionMasterPostMutation,
  useCommissionMasterPutMutation,

  useDiscountMasterQuery,
  useDiscountMasterByIdQuery,
  useDiscountMasterPostMutation,
  useDiscountMasterPutMutation,

  useServiceCommissionMappingQuery,
  useServiceCommissionMappingPostMutation,
  useServiceCommissionMappingPutMutation,
  useServiceCommissionProviderMappingPostMutation,
  useServiceCommissionProviderMappingPutMutation,

  useServiceCommissionProviderMappingQuery,
  useServiceCommissionMappingByIdQuery,
  useServiceDiscountMappingQuery,
  useServiceProviderDiscountMappingByIdQuery,
  useGetServiceProviderDiscountMappingListQuery,

  useServiceProviderDiscountMappingPostMutation,
  useServiceProviderDiscountMappingPutMutation,
  useServiceProviderDiscountMappingQuery,
  useServiceCommissionProviderMappingByIdQuery,
  usePolicyMasterQuery,
  usePolicyMasterByIdQuery,
  usePolicyMasterPostMutation,
  usePolicyMasterPutMutation,

  useServiceTaxMappingPostMutation,
  useServiceTaxMappingQuery,

  useServiceCommissionMappingBySubServiceIdQuery,
  useServiceDiscountMappingBySubServiceIdQuery,

  useGetServiceProviderDiscountMappingBySubServiceIdQuery,
  useGetServiceProviderCommissionMappingBySubServiceIdQuery,
} = serviceCreationApi;
