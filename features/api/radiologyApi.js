import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi10";
import { buildQueryParams } from "./baseApi";

// Radiology Information System (RIS) — own order/report pipeline, hosted
// alongside Lab in the same API (port 5013), same convention as ED living
// inside HIS.OPDAPI rather than its own microservice.
export const radiologyApi = createApi({
  reducerPath: "radiologyApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["RadiologyStudies", "RadiologyOrders", "RadiologyReports"],
  endpoints: (builder) => ({
    // getRadiologyStudyMaster: builder.query({
    //   query: (params) => ({ url: "/api/Radiology_StudyMaster", method: "GET", params }),
    //   providesTags: ["RadiologyStudies"],
    // }),

    getRadiologyStudyMaster: builder.query({
      query: (params) => ({
        url: `/api/Radiology_StudyMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["RadiologyStudies"],
    }),

    // Chargemaster maintenance — sets price + CPT/HCPCS for many studies in one call.
    bulkUpdateRadiologyPricing: builder.mutation({
      query: (payload) => ({ url: "/api/radiology/pricing/bulk", method: "PUT", body: payload }),
      invalidatesTags: ["RadiologyStudies"],
    }),

    // ── BILLING ── same bridge shape as the Lab module's billing endpoints.
    getUnbilledRadiologyItemsByPatient: builder.query({
      query: (patientId) => ({ url: `/api/radiology/billing/patient/${patientId}/unbilled`, method: "GET" }),
      providesTags: ["RadiologyOrders"],
    }),
    markRadiologyItemBilled: builder.mutation({
      query: (payload) => ({ url: "/api/radiology/billing/mark-billed", method: "POST", body: payload }),
      invalidatesTags: ["RadiologyOrders"],
    }),
    linkStudySubService: builder.mutation({
      query: (payload) => ({ url: "/api/radiology/billing/link-subservice", method: "POST", body: payload }),
      invalidatesTags: ["RadiologyStudies"],
    }),

    createRadiologyOrder: builder.mutation({
      query: (payload) => ({ url: "/api/radiology/order/create", method: "POST", body: payload }),
      invalidatesTags: ["RadiologyOrders"],
    }),

    getRadiologyOrdersByVisit: builder.query({
      query: (opVisitId) => ({ url: `/api/radiology/order/by-visit/${opVisitId}`, method: "GET" }),
      providesTags: ["RadiologyOrders"],
    }),

    getRadiologyOrdersByEDVisit: builder.query({
      query: (edVisitId) => ({ url: `/api/radiology/order/by-ed-visit/${edVisitId}`, method: "GET" }),
      providesTags: ["RadiologyOrders"],
    }),

    getRadiologyOrdersByAdmission: builder.query({
      query: (admissionId) => ({ url: `/api/radiology/order/by-admission/${admissionId}`, method: "GET" }),
      providesTags: ["RadiologyOrders"],
    }),

    enterRadiologyReport: builder.mutation({
      query: (payload) => ({ url: "/api/radiology/report/enter", method: "POST", body: payload }),
      invalidatesTags: ["RadiologyReports", "RadiologyOrders"],
    }),

    verifyRadiologyReport: builder.mutation({
      query: (payload) => ({ url: "/api/radiology/report/verify", method: "POST", body: payload }),
      invalidatesTags: ["RadiologyReports", "RadiologyOrders"],
    }),

    getRadiologyReportByOrderItem: builder.query({
      query: (orderItemId) => ({ url: `/api/radiology/report/by-order-item/${orderItemId}`, method: "GET" }),
      providesTags: ["RadiologyReports"],
    }),

    // ── WORKLIST (technologist scheduling/performing + radiologist reporting) ─
    getRadiologyWorklist: builder.query({
      query: (status) => ({ url: `/api/radiology/worklist${status ? `?status=${status}` : ""}`, method: "GET" }),
      providesTags: ["RadiologyOrders"],
    }),

    updateRadiologyItemStatus: builder.mutation({
      query: (payload) => ({ url: "/api/radiology/order-item/status", method: "POST", body: payload }),
      invalidatesTags: ["RadiologyOrders"],
    }),
  }),
});

export const {
  useGetRadiologyStudyMasterQuery,
  useLazyGetRadiologyStudyMasterQuery,
  useCreateRadiologyOrderMutation,
  useBulkUpdateRadiologyPricingMutation,
  useGetUnbilledRadiologyItemsByPatientQuery,
  useMarkRadiologyItemBilledMutation,
  useLinkStudySubServiceMutation,
  useGetRadiologyOrdersByVisitQuery,
  useGetRadiologyOrdersByEDVisitQuery,
  useGetRadiologyOrdersByAdmissionQuery,
  useEnterRadiologyReportMutation,
  useVerifyRadiologyReportMutation,
  useGetRadiologyReportByOrderItemQuery,
  useLazyGetRadiologyReportByOrderItemQuery,
  useGetRadiologyWorklistQuery,
  useUpdateRadiologyItemStatusMutation,
} = radiologyApi;
