import { otApi } from "@/features/api/otApi";
import { buildQueryParams } from "./baseApi";

// OPD Doctor Station -> OT station requests (OPD_Procedure rows with StationType = 'OT').
// Injected into the existing otApi slice (same IPD backend + base query), so no extra
// reducer/middleware registration in the store is needed. Scheduling a request = createOTCase
// with opdProcedureId set; that mutation invalidates "OTCase", which also refreshes this list.
const api = otApi.enhanceEndpoints({ addTagTypes: ["StationRequest"] });

export const stationRequestsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // params: { status } — comma-separated OPD_Procedure statuses, default "Requested".
    getOtProcedureRequests: builder.query({
      query: (params) => ({
        url: `/api/OT_Case/requests?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["StationRequest", "OTCase"],
    }),
    // Create an IPD OT request
    createIpdOtRequest: builder.mutation({
      query: (body) => ({
        url: "/api/OT_Case/requests/ipd",
        method: "POST",
        body,
      }),
      invalidatesTags: ["StationRequest", "OTCase"],
    }),
    // Withdraw an IPD OT request
    withdrawIpdOtRequest: builder.mutation({
      query: ({ opProcedureId, ...body }) => ({
        url: `/api/OT_Case/requests/ipd/${opProcedureId}/withdraw`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["StationRequest", "OTCase"],
    }),
    // Get OT requests associated with an IPD admission
    getIpdOtRequestsByAdmission: builder.query({
      query: (admissionId) => ({
        url: `/api/OT_Case/requests/ipd-admission/${admissionId}`,
        method: "GET",
      }),
      providesTags: ["StationRequest", "OTCase"],
    }),
  }),
  overrideExisting: false,
});

export const { useGetOtProcedureRequestsQuery, useCreateIpdOtRequestMutation, useWithdrawIpdOtRequestMutation, useGetIpdOtRequestsByAdmissionQuery } = stationRequestsApi;
