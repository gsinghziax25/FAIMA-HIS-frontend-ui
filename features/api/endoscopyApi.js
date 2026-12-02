import { otApi } from "@/features/api/otApi";
import { buildQueryParams } from "./baseApi";

// Endoscopy unit (GI Lab) station module. Hosted on the same IPD backend as the OT module
// (HIS.IPDAPI, baseApi11), so it is injected into the existing otApi slice instead of adding a
// new reducer to the store.
const api = otApi.enhanceEndpoints({ addTagTypes: ["EndoscopyCase", "StationRequest"] });

export const endoscopyApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // params: { status (comma-separated), fromDate, toDate, search }
    getEndoscopyWorklist: builder.query({
      query: (params) => ({
        url: `/api/Endoscopy_Case/worklist?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["EndoscopyCase"],
    }),
    // OPD Doctor Station requests routed to Endoscopy. params: { status } (default "Requested").
    getEndoscopyRequests: builder.query({
      query: (params) => ({
        url: `/api/Endoscopy_Case/requests?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["EndoscopyCase", "StationRequest"],
    }),
    getEndoscopyCaseById: builder.query({
      query: ({ id }) => ({
        url: `/api/Endoscopy_Case/${id}`,
        method: "GET",
      }),
      providesTags: ["EndoscopyCase"],
    }),
    // Schedule a case; with opdProcedureId it fulfils an OPD request (request -> Scheduled).
    createEndoscopyCase: builder.mutation({
      query: (payload) => ({
        url: "/api/Endoscopy_Case",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["EndoscopyCase", "StationRequest"],
    }),
    // Saves schedule + documentation fields (lifecycle fields are server-owned).
    updateEndoscopyCase: builder.mutation({
      query: (payload) => ({
        url: "/api/Endoscopy_Case",
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["EndoscopyCase"],
    }),
    recordEndoscopyTimeOut: builder.mutation({
      query: (id) => ({
        url: `/api/Endoscopy_Case/${id}/timeout`,
        method: "POST",
      }),
      invalidatesTags: ["EndoscopyCase"],
    }),
    startEndoscopyCase: builder.mutation({
      query: (id) => ({
        url: `/api/Endoscopy_Case/${id}/start`,
        method: "POST",
      }),
      invalidatesTags: ["EndoscopyCase"],
    }),
    startEndoscopyRecovery: builder.mutation({
      query: (id) => ({
        url: `/api/Endoscopy_Case/${id}/recovery`,
        method: "POST",
      }),
      invalidatesTags: ["EndoscopyCase"],
    }),
    completeEndoscopyCase: builder.mutation({
      query: ({ id, overrideReason }) => ({
        url: `/api/Endoscopy_Case/${id}/complete`,
        method: "POST",
        body: { overrideReason: overrideReason || null },
      }),
      invalidatesTags: ["EndoscopyCase"],
    }),
    // Cancelling returns the originating OPD request to "Requested".
    cancelEndoscopyCase: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/Endoscopy_Case/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["EndoscopyCase", "StationRequest"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetEndoscopyWorklistQuery,
  useGetEndoscopyRequestsQuery,
  useGetEndoscopyCaseByIdQuery,
  useCreateEndoscopyCaseMutation,
  useUpdateEndoscopyCaseMutation,
  useRecordEndoscopyTimeOutMutation,
  useStartEndoscopyCaseMutation,
  useStartEndoscopyRecoveryMutation,
  useCompleteEndoscopyCaseMutation,
  useCancelEndoscopyCaseMutation,
} = endoscopyApi;
