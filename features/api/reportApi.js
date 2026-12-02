import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const reportApi = createApi({
  reducerPath: "reportApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Report"],
  endpoints: (builder) => ({

    // ================= Reports =================

    // Leads Report
    leadsReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Report/leads",
        method: "POST",
        body: payload,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Leads report fetched successfully!",
            ar: "تم جلب تقرير العملاء بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Sales Report
    salesReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Report/sales",
        method: "POST",
        body: payload,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Sales report fetched successfully!",
            ar: "تم جلب تقرير المبيعات بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Activities Report
    activitiesReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Report/activities",
        method: "POST",
        body: payload,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Activities report fetched successfully!",
            ar: "تم جلب تقرير الأنشطة بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Export Leads Report
    exportLeadsReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Report/leads/export",
        method: "POST",
        body: payload,
        responseHandler: (response) => response.text(),
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Leads report exported successfully!",
            ar: "تم تصدير تقرير العملاء بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Export Sales Report
    exportSalesReport: builder.mutation({
      query: (payload) => ({
        url: "/api/Report/sales/export",
        method: "POST",
        body: payload,
      }),
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Sales report exported successfully!",
            ar: "تم تصدير تقرير المبيعات بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

  }),
});

export const {
  useLeadsReportMutation,
  useSalesReportMutation,
  useActivitiesReportMutation,
  useExportLeadsReportMutation,
  useExportSalesReportMutation,
} = reportApi;