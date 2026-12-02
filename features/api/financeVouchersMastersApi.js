import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — the vouchers-slice masters (Accounting Period, Day-Book Type, Approval
// Route). Bundled into one slice per the same reasoning as financeSimpleMastersApi: same
// domain area, same flat CRUD shape (see frontend-integration.md). Approval Route additionally
// gets a by-day-book-type query, matching the extra host endpoint.
function masterEndpoints(builder, resourcePath, tagType) {
  return {
    [`${tagType}s`]: builder.query({
      query: () => ({ url: `/api/finance/${resourcePath}`, method: "GET" }),
      providesTags: [tagType],
    }),
    [`${tagType}ById`]: builder.query({
      query: (id) => ({ url: `/api/finance/${resourcePath}/${id}`, method: "GET" }),
      providesTags: [tagType],
    }),
    [`create${tagType}`]: builder.mutation({
      query: (payload) => ({ url: `/api/finance/${resourcePath}`, method: "POST", body: payload }),
      invalidatesTags: [tagType],
    }),
    [`update${tagType}`]: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/${resourcePath}/${id}`, method: "PUT", body: payload }),
      invalidatesTags: [tagType],
    }),
    [`delete${tagType}`]: builder.mutation({
      query: (id) => ({ url: `/api/finance/${resourcePath}/${id}`, method: "DELETE" }),
      invalidatesTags: [tagType],
    }),
  };
}

export const financeVouchersMastersApi = createApi({
  reducerPath: "financeVouchersMastersApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["AccountingPeriod", "DayBookType", "ApprovalRoute"],
  endpoints: (builder) => ({
    ...masterEndpoints(builder, "accounting-periods", "AccountingPeriod"),
    ...masterEndpoints(builder, "day-book-types", "DayBookType"),
    ...masterEndpoints(builder, "approval-routes", "ApprovalRoute"),
    approvalRoutesByDayBookType: builder.query({
      query: (dayBookTypeId) => ({ url: `/api/finance/approval-routes/by-day-book-type/${dayBookTypeId}`, method: "GET" }),
      providesTags: ["ApprovalRoute"],
    }),
  }),
});

export const {
  useAccountingPeriodsQuery,
  useAccountingPeriodByIdQuery,
  useCreateAccountingPeriodMutation,
  useUpdateAccountingPeriodMutation,
  useDeleteAccountingPeriodMutation,

  useDayBookTypesQuery,
  useDayBookTypeByIdQuery,
  useCreateDayBookTypeMutation,
  useUpdateDayBookTypeMutation,
  useDeleteDayBookTypeMutation,

  useApprovalRoutesQuery,
  useApprovalRouteByIdQuery,
  useCreateApprovalRouteMutation,
  useUpdateApprovalRouteMutation,
  useDeleteApprovalRouteMutation,
  useApprovalRoutesByDayBookTypeQuery,
} = financeVouchersMastersApi;
