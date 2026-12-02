import { opdMasterApi } from "@/features/api/opdMasterApi";

// OPD procedure workflow (minor = Doctor Station Execute -> Complete; major =
// request routed to the OT / Endoscopy station). Injected into opdMasterApi so
// the "OPD" tag is shared with getProceduresByVisit — invalidatesTags therefore
// refreshes the visit's procedure list. Callers still refetch() explicitly
// (tags do not cross api-slice files, so this is belt and braces).
export const opdProcedureWorkflowApi = opdMasterApi.injectEndpoints({
  endpoints: (builder) => ({
    // Minor procedures only: Ordered -> InProgress.
    startOPDProcedure: builder.mutation({
      query: ({ id, performedBy }) => ({
        url: `/api/OPD_Procedure/${id}/start`,
        method: "POST",
        body: { performedBy: performedBy || null },
      }),
      invalidatesTags: ["OPD"],
    }),
    // Ordered / Requested / Scheduled -> Cancelled (with a reason).
    cancelOPDProcedure: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/OPD_Procedure/${id}/cancel`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["OPD"],
    }),
    // Authorised override of the pre-service "not billed" hold (reason required, audited).
    overrideOPDProcedureClearance: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/OPD_Procedure/${id}/clearance-override`,
        method: "POST",
        body: { reason },
      }),
      invalidatesTags: ["OPD"],
    }),
    // Station -> OPD status push (Scheduled | InProgress | Recovery | Completed | Cancelled).
    updateOPDProcedureStationStatus: builder.mutation({
      query: ({ id, status, stationCaseId, performedBy }) => ({
        url: `/api/OPD_Procedure/${id}/station-status`,
        method: "POST",
        body: {
          status,
          stationCaseId: stationCaseId || null,
          performedBy: performedBy || null,
        },
      }),
      invalidatesTags: ["OPD"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useStartOPDProcedureMutation,
  useCancelOPDProcedureMutation,
  useOverrideOPDProcedureClearanceMutation,
  useUpdateOPDProcedureStationStatusMutation,
} = opdProcedureWorkflowApi;
