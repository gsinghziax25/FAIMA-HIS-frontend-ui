import { opdWorkflowApi } from "@/features/api/opdWorkflowApi";

// Doctor Inbox endpoints (OPD API). Injected into the existing opdWorkflowApi
// slice so they share its base query and store registration; referrals,
// handoffs, follow-ups and critical-alert acknowledgement reuse the hooks that
// already exist in opdWorkflowApi / opdMasterApi / labWorkflowApi.
export const doctorInboxApi = opdWorkflowApi.injectEndpoints({
  endpoints: (builder) => ({
    getDoctorInboxSummary: builder.query({
      query: ({ providerId, userId } = {}) => {
        const params = new URLSearchParams();
        if (providerId) params.append("providerId", providerId);
        if (userId) params.append("userId", userId);
        return {
          url: `/api/opd/doctor-inbox/summary?${params.toString()}`,
          method: "GET",
        };
      },
    }),

    getDoctorInboxResults: builder.query({
      query: ({ providerId, userId, status = "pending" } = {}) => {
        const params = new URLSearchParams();
        if (providerId) params.append("providerId", providerId);
        if (userId) params.append("userId", userId);
        params.append("status", status);
        return {
          url: `/api/opd/doctor-inbox/results?${params.toString()}`,
          method: "GET",
        };
      },
    }),

    getDoctorInboxCriticalAlerts: builder.query({
      query: ({ userId } = {}) => {
        const params = new URLSearchParams();
        if (userId) params.append("userId", userId);
        return {
          url: `/api/opd/doctor-inbox/critical-alerts?${params.toString()}`,
          method: "GET",
        };
      },
    }),

    markInboxResultReviewed: builder.mutation({
      query: ({ sourceType, orderItemId, reviewedBy, comment }) => ({
        url: "/api/opd/doctor-inbox/results/mark-reviewed",
        method: "POST",
        body: { sourceType, orderItemId, reviewedBy, comment },
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetDoctorInboxSummaryQuery,
  useGetDoctorInboxResultsQuery,
  useGetDoctorInboxCriticalAlertsQuery,
  useMarkInboxResultReviewedMutation,
} = doctorInboxApi;
