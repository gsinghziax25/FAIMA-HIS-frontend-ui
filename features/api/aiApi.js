import { getStoredUser, isTokenExpired } from "@/utils/jwt";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { buildQueryParams } from "./baseApi";

export const aiApi = createApi({
  reducerPath: "aiApi",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_AI_BACKEND_URL,
    prepareHeaders: (headers, { endpoint }) => {
      if (endpoint !== "getConfigEnums" && typeof window !== "undefined") {
        const stored = getStoredUser();
        if (
          stored?.userData?.access &&
          !isTokenExpired(stored?.userData?.access)
        ) {
          headers.set("Authorization", `Bearer ${stored?.userData?.access}`);
        }
      }
      return headers;
    },
  }),
  tagTypes: [
    "Assistant",
    "GetAssistantById",
    "PhoneNumber",
    "AssistantAvailability",
    "CallLogs",
    "CallScheduled",
    "TopPerformerAssistantList",
    "All AssistantList",
    "GetSummaryCardsList",
    "TotalConversionRateList",
    "GetCallMetricsList",
    "AgentsBestTimeTalk",
    "CallsVsAppointments",
  ],
  endpoints: (builder) => ({
    createAssistant: builder.mutation({
      query: (body) => ({
        url: "/api/assistant",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Assistant"],
    }),

    deleteAgent: builder.mutation({
      query: ({ assistantId }) => ({
        url: `/api/assistant/${assistantId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Assistant"],
    }),

    editAgent: builder.mutation({
      query: ({ assistantId, body, statusOnly = false }) => ({
        url: `/api/assistant/${assistantId}`,
        ...(statusOnly ? { params: { assistant_id: assistantId } } : {}),
        method: "PATCH",
        body,
      }),
      invalidatesTags: (result, error, { specialitiesOnly }) =>
        error || result?.success === false
          ? []
          : specialitiesOnly
          ? ["Assistant"]
          : ["Assistant", "GetAssistantById"],
    }),

    getAssistantById: builder.query({
      query: ({ assistantId }) => ({
        url: "/api/assistant/",
        method: "GET",
        params: { assistant_id: assistantId },
        providesTags: ["GetAssistantById"],
      }),
    }),

    getAssistant: builder.query({
      query: ({ type } = {}) => ({
        url: "/api/assistant",
        method: "GET",
        params: type ? { assistant_type: type } : undefined,
      }),
      providesTags: ["Assistant"],
    }),

    getConfigEnums: builder.query({
      query: () => ({
        url: "/config/enum",
        method: "GET",
      }),
    }),

    getCallLogs: builder.query({
      query: (filters = {}) => ({
        url: "/api/call",
        method: "GET",
        params: Object.fromEntries(
          Object.entries(filters).filter(
            ([, value]) => value !== undefined && value !== null && value !== ""
          )
        ),
      }),
      providesTags: ["CallLogs"],
    }),

    getCallScheduled: builder.query({
      query: (filters = {}) => ({
        url: "/api/avail/scheduled",
        method: "GET",
        params: Object.fromEntries(
          Object.entries(filters).filter(
            ([, value]) => value !== undefined && value !== null && value !== ""
          )
        ),
      }),
      providesTags: ["CallScheduled"],
    }),

    deleteScheduledCall: builder.mutation({
      query: (scheduledId) => ({
        url: `/api/avail/scheduled/${scheduledId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CallScheduled"],
    }),
    deleteCallLogs: builder.mutation({
      query: ({ callLogId }) => ({
        url: `/api/call/${callLogId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CallLogs"],
    }),

    getCallLogById: builder.query({
      query: ({ callId }) => ({
        url: `/api/call/${callId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, { callId }) => [
        { type: "CallLogs", id: callId },
      ],
    }),

    getAssistantVoices: builder.query({
      query: ({ gender, accent, language, page = 1, page_size = 20 } = {}) => ({
        url: "/api/assistant/voices",
        method: "GET",
        params: {
          gender: gender || undefined,
          accent: accent || undefined,
          language: language || undefined,
          page,
          page_size,
        },
      }),
    }),

    getPromptByType: builder.query({
      query: ({ promptType }) => ({
        url: "/api/assistant/config?",
        method: "GET",
        params: { prompt_type: promptType },
      }),
    }),

    availablePhoneNumber: builder.query({
      query: (filters = {}) => ({
        url: `/api/phone/available?${buildQueryParams(filters)}`,
        method: "GET",
      }),
    }),

    purchasePhoneNumber: builder.mutation({
      query: (body) => ({
        url: "/api/phone/purchase",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PhoneNumber"],
    }),
    deletePurchasePhoneNumber: builder.mutation({
      query: ({ phone_number }) => ({
        url: `/api/phone/${phone_number}`,
        method: "DELETE",
      }),
      invalidatesTags: ["PhoneNumber"],
    }),

    getPurchasePhoneNumber: builder.query({
      query: (params) => ({
        url: `/api/phone?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["PhoneNumber"],
    }),

    setAssistantAvailability: builder.mutation({
      query: ({ assistantId, slots }) => ({
        url: `/api/assistant/${assistantId}/availability`,
        method: "POST",
        body: { slots },
      }),
      invalidatesTags: (_result, _error, { assistantId }) => [
        { type: "AssistantAvailability", id: assistantId },
      ],
    }),

    getAssistantAvailability: builder.query({
      query: ({ assistantId }) => ({
        url: `/api/assistant/${assistantId}/availability`,
        method: "GET",
        params: { assistant_id: assistantId },
      }),
      providesTags: (_result, _error, { assistantId }) => [
        { type: "AssistantAvailability", id: assistantId },
      ],
    }),

    updateAssistantAvailability: builder.mutation({
      query: ({ assistantId, slots }) => ({
        url: `/api/assistant/${assistantId}/availability`,
        method: "PATCH",
        body: { slots },
      }),
      invalidatesTags: (_result, _error, { assistantId }) => [
        { type: "AssistantAvailability", id: assistantId },
      ],
    }),

    deleteAssistantAvailability: builder.mutation({
      query: ({ assistantId, slot_ids }) => ({
        url: `/api/assistant/${assistantId}/availability`,
        method: "DELETE",
        body: { slot_ids },
      }),
      invalidatesTags: (_result, _error, { assistantId }) => [
        { type: "AssistantAvailability", id: assistantId },
      ],
    }),

    deleteAgentSpecialities: builder.mutation({
      query: ({ assistantId, speciality_ids }) => ({
        url: `/api/assistant/${assistantId}/specialities`,
        method: "DELETE",
        body: { speciality_ids },
      }),
      invalidatesTags: (result, error) =>
        !error && result?.success !== false ? ["Assistant"] : [],
    }),
    getSummaryCardsData: builder.query({
      query: ({ assistantId } = {}) => ({
        url: "/api/dashboard/summary_cards",
        method: "GET",
        ...(assistantId ? { params: { assistant_id: assistantId } } : {}),
      }),
      providesTags: ["GetSummaryCardsList"],
    }),
    getAllAssistantList: builder.query({
      query: () => ({
        url: `/api/dashboard/assistants-list`,
        method: "GET",
      }),
      providesTags: ["All AssistantList"],
    }),

    getTotalConversionRate: builder.query({
      query: ({ from_date, to_date, assistant_ids } = {}) => ({
        url: "/api/dashboard/total_conversion_rate",
        method: "GET",
        params: {
          timezone: "UTC",
          ...(from_date ? { from_date } : {}),
          ...(to_date ? { to_date } : {}),
          ...(assistant_ids ? { assistant_id: assistant_ids } : {}),
        },
      }),
      providesTags: ["TotalConversionRateList"],
    }),
    getCallMetrics: builder.query({
      query: ({
        from_date,
        to_date,
        assistant_ids,
        pageNumber,
        pageSize,
      } = {}) => ({
        url: "/api/dashboard/call-metrics",
        method: "GET",
        params: {
          timezone: "UTC",

          ...(from_date ? { from_date } : {}),
          ...(to_date ? { to_date } : {}),
          ...(assistant_ids ? { assistant_ids } : {}),
          ...(pageNumber != null ? { pageNumber } : {}),
          ...(pageSize != null ? { pageSize } : {}),
        },
      }),
      providesTags: ["GetCallMetricsList"],
    }),

    getTopPerformingAssistantList: builder.query({
      query: ({ from_date, to_date } = {}) => ({
        url: "/api/dashboard/top_assistants",
        method: "GET",
        params: {
          ...(from_date ? { from_date } : {}),
          ...(to_date ? { to_date } : {}),
          timezone: "UTC",
          limit: 3,
        },
      }),
      providesTags: ["TopPerformerAssistantList"],
    }),
    getAgentsBestTimeTalk: builder.query({
      query: ({ assistant_id, from_date, to_date }) => ({
        url: "/api/dashboard/optimal_contact_time",
        method: "GET",
        params: { assistant_id, from_date, to_date, timezone: "UTC" },
      }),
      providesTags: ["AgentsBestTimeTalk"],
    }),
    getAppointmentsBySpecialityBreakdown: builder.query({
      query: ({ assistant_id }) => ({
        url: `/api/dashboard/speciality_breakdown?assistant_id=${assistant_id}`,
        method: "GET",
      }),
      providesTags: ["AgentsBestTimeTalk"],
    }),
    getCallsVsAppointments: builder.query({
      query: ({ assistant_id, from_date, to_date }) => ({
        url: "/api/dashboard/calls_vs_appointments",
        params: {
          assistant_id,
          timezone: "UTC",
          ...(from_date ? { from_date } : {}),
          ...(to_date ? { to_date } : {}),
        },
        method: "GET",
      }),
      providesTags: ["CallsVsAppointments"],
    }),
  }),
});

export const {
  useCreateAssistantMutation,
  useGetAssistantByIdQuery,
  useDeleteAgentMutation,
  useDeleteCallLogsMutation,
  useEditAgentMutation,
  useSetAssistantAvailabilityMutation,
  useGetAssistantAvailabilityQuery,
  useUpdateAssistantAvailabilityMutation,
  useDeleteAssistantAvailabilityMutation,
  useDeletePurchasePhoneNumberMutation,
  useGetAssistantQuery,
  useGetConfigEnumsQuery,
  useDeleteScheduledCallMutation,
  useGetAssistantVoicesQuery,
  useGetPromptByTypeQuery,
  useAvailablePhoneNumberQuery,
  usePurchasePhoneNumberMutation,
  useGetPurchasePhoneNumberQuery,
  useGetCallLogsQuery,
  useGetCallScheduledQuery,
  useGetCallLogByIdQuery,
  // Delete Agent specialities
  useDeleteAgentSpecialitiesMutation,

  //getAssistantList for dashboard
  useGetAllAssistantListQuery,
  useGetCallMetricsQuery,
  useGetSummaryCardsDataQuery,
  useGetTotalConversionRateQuery,
  useGetTopPerformingAssistantListQuery,

  // Agents best time to talk in details page
  useGetAgentsBestTimeTalkQuery,
  useGetAppointmentsBySpecialityBreakdownQuery,
  useGetCallsVsAppointmentsQuery,
} = aiApi;
