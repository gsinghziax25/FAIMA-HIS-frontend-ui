import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "./baseApi3";
import { buildQueryParams } from "./baseApi";
import { opdMasterApi } from "./opdMasterApi";

export const appointmentApi = createApi({
  reducerPath: "appointmentApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: [
    "Appointment",
    "AppointmentNote",
    "AppointmentResourceMapping",
    "AppointmentStatusHistory",
    "Patient",
    "Provider",
  ],
  endpoints: (builder) => ({
    appointments: builder.query({
      query: (params) => `/api/Appointment?${buildQueryParams(params)}`,
      providesTags: ["Appointment"],
    }),

    appointmentById: builder.query({
      query: (id) => `/api/Appointment/${id}`,
      providesTags: (r, e, id) => [{ type: "Appointment", id }],
    }),

    createAppointment: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          // Wait until POST succeeds
          await queryFulfilled;

          // Refetch every active OPD appointment list query
          dispatch(
            opdMasterApi.util.invalidateTags(["OPD"])
          );

          // OR directly force refetch
          // dispatch(
          //   opdMasterApi.endpoints.getOPDAppointmentList.initiate(
          //     existingParams,
          //     { forceRefetch: true }
          //   )
          // );

        } catch (error) {
          console.error("Create appointment failed", error);
        }
      },
    }),

    updateAppointment: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    deleteAppointment: builder.mutation({
      query: (id) => ({
        url: `/api/Appointment/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Appointment"],
    }),

    bookAppointment: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment/Book",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    availableSlots: builder.query({
      query: (params) => ({
        url: "/api/Appointment/AvailableSlots",
        params,
      }),
    }),

    cancelAppointment: builder.mutation({
      query: ({ id, reason }) => ({
        url: `/api/Appointment/Cancel/${id}`,
        method: "POST",
        body: JSON.stringify(reason),
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Appointment"],
    }),

    rescheduleAppointment: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment/Reschedule",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    confirmAppointment: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment/Confirm",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    checkInAppointment: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment/CheckIn",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    markNoShow: builder.mutation({
      query: (id) => ({
        url: `/api/Appointment/MarkNoShow/${id}`,
        method: "POST",
      }),
      invalidatesTags: ["Appointment"],
    }),

    searchAppointments: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment/Search",
        method: "POST",
        body: data,
      }),
    }),

    patientAppointmentHistory: builder.query({
      query: (patientId) => `/api/Appointment/Patient/${patientId}/History`,
      providesTags: ["Appointment"],
    }),

    providerSchedule: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment/Provider/Schedule",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    bulkCancelAppointments: builder.mutation({
      query: (data) => ({
        url: "/api/Appointment/BulkCancel",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Appointment"],
    }),

    appointmentStatistics: builder.query({
      query: () => "/api/Appointment/Statistics",
    }),

    getAppointmentByAppointmentId: builder.query({
      query: ({ appointmentId }) => ({
        url: `/api/Appointment/Appointment/${appointmentId}`,
        method: "GET",
      }),
      providesTags: ["Appointment"],
    }),

    // Patient endpoints
    patientById: builder.query({
      query: (id) => `/api/Patient/${id}`,
      providesTags: (result, error, id) => [{ type: "Patient", id }],
      transformResponse: (response) => response?.data || response,
    }),

    // Provider endpoints
    providerById: builder.query({
      query: (id) => `/api/ProviderMaster/${id}`,
      providesTags: (result, error, id) => [{ type: "Provider", id }],
      transformResponse: (response) => response?.data || response,
    }),
    providerBySpeciality: builder.query({
      query: (specialityId) =>
        `/api/ProviderMaster/by-speciality/${specialityId}`,
      providesTags: (result, error, specialityId) =>
        result?.data?.map((prov) => ({ type: "Provider", id: prov.id })) || [],
      transformResponse: (response) => response?.data || [],
    }),

    appointmentNotes: builder.query({
      query: () => "/api/AppointmentNote",
      providesTags: ["AppointmentNote"],
    }),

    appointmentNoteById: builder.query({
      query: (id) => `/api/AppointmentNote/${id}`,
      providesTags: (r, e, id) => [{ type: "AppointmentNote", id }],
    }),

    createAppointmentNote: builder.mutation({
      query: (data) => ({
        url: "/api/AppointmentNote",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppointmentNote"],
    }),

    updateAppointmentNote: builder.mutation({
      query: (data) => ({
        url: "/api/AppointmentNote",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["AppointmentNote"],
    }),

    deleteAppointmentNote: builder.mutation({
      query: (id) => ({
        url: `/api/AppointmentNote/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AppointmentNote"],
    }),

    getAppointmentNotesByAppointmentId: builder.query({
      query: ({ appointmentId }) => ({
        url: `/api/AppointmentNote/Appointment/${appointmentId}`,
        method: "GET",
      }),
      providesTags: ["AppointmentNote"],
    }),

    createMultipleAppointmentNote: builder.mutation({
      query: (data) => ({
        url: "/api/AppointmentNote/add-multiple-notes",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppointmentNote"],
    }),

    appointmentResourceMappings: builder.query({
      query: () => "/api/AppointmentResourceMapping",
      providesTags: ["AppointmentResourceMapping"],
    }),

    appointmentResourceMappingById: builder.query({
      query: (id) => `/api/AppointmentResourceMapping/${id}`,
      providesTags: (r, e, id) => [{ type: "AppointmentResourceMapping", id }],
    }),

    createAppointmentResourceMapping: builder.mutation({
      query: (data) => ({
        url: "/api/AppointmentResourceMapping",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppointmentResourceMapping"],
    }),

    updateAppointmentResourceMapping: builder.mutation({
      query: (data) => ({
        url: "/api/AppointmentResourceMapping",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["AppointmentResourceMapping"],
    }),

    deleteAppointmentResourceMapping: builder.mutation({
      query: (id) => ({
        url: `/api/AppointmentResourceMapping/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AppointmentResourceMapping"],
    }),

    appointmentResourceMappingsByAppointment: builder.query({
      query: (appointmentId) =>
        `/api/AppointmentResourceMapping/ByAppointment/${appointmentId}`,
      providesTags: ["AppointmentResourceMapping"],
    }),

    appointmentStatusHistories: builder.query({
      query: () => "/api/AppointmentStatusHistory",
      providesTags: ["AppointmentStatusHistory"],
    }),

    appointmentStatusHistoryById: builder.query({
      query: (id) => `/api/AppointmentStatusHistory/${id}`,
      providesTags: (r, e, id) => [{ type: "AppointmentStatusHistory", id }],
    }),

    createAppointmentStatusHistory: builder.mutation({
      query: (data) => ({
        url: "/api/AppointmentStatusHistory",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["AppointmentStatusHistory"],
    }),

    updateAppointmentStatusHistory: builder.mutation({
      query: (data) => ({
        url: "/api/AppointmentStatusHistory",
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["AppointmentStatusHistory"],
    }),

    deleteAppointmentStatusHistory: builder.mutation({
      query: (id) => ({
        url: `/api/AppointmentStatusHistory/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["AppointmentStatusHistory"],
    }),
    getAllAppointmentsWithDetails: builder.query({
      query: (params) => `/api/Appointment/List-All?${buildQueryParams(params)}`,
      providesTags: ["Appointment"],
    }),
    // Inside endpoints: (builder) => ({ ... })
    appointmentWithDetails: builder.query({
      query: (id) => `/api/Appointment/Appointment/${id}`,
      providesTags: (result, error, id) => [{ type: "Appointment", id }],
      transformResponse: (response) => response,
    }),
    patientWithDetails: builder.query({
      query: (id) => `/api/Patient/${id}`,
      providesTags: (result, error, id) => [{ type: "Appointment", id }],
      transformResponse: (response) => response,
    }),
  }),
});

export const {
  // Appointment
  useAppointmentsQuery,
  useAppointmentByIdQuery,
  useCreateAppointmentMutation,
  useUpdateAppointmentMutation,
  useDeleteAppointmentMutation,
  useBookAppointmentMutation,
  useAvailableSlotsQuery,
  useCancelAppointmentMutation,
  useRescheduleAppointmentMutation,
  useConfirmAppointmentMutation,
  useCheckInAppointmentMutation,
  useMarkNoShowMutation,
  useSearchAppointmentsMutation,
  usePatientAppointmentHistoryQuery,
  useProviderScheduleMutation,
  useBulkCancelAppointmentsMutation,
  useAppointmentStatisticsQuery,
  useAppointmentWithDetailsQuery,
  usePatientWithDetailsQuery,
  useGetAppointmentByAppointmentIdQuery,
  // Patient & Provider
  usePatientByIdQuery,
  useProviderByIdQuery,
  useProviderBySpecialityQuery,
  useGetAllAppointmentsWithDetailsQuery,
  // Appointment Note
  useAppointmentNotesQuery,
  useAppointmentNoteByIdQuery,
  useCreateAppointmentNoteMutation,
  useUpdateAppointmentNoteMutation,
  useDeleteAppointmentNoteMutation,
  useCreateMultipleAppointmentNoteMutation,
  useGetAppointmentNotesByAppointmentIdQuery,

  // Resource Mapping
  useAppointmentResourceMappingsQuery,
  useAppointmentResourceMappingByIdQuery,
  useCreateAppointmentResourceMappingMutation,
  useUpdateAppointmentResourceMappingMutation,
  useDeleteAppointmentResourceMappingMutation,
  useAppointmentResourceMappingsByAppointmentQuery,

  // Status History
  useAppointmentStatusHistoriesQuery,
  useAppointmentStatusHistoryByIdQuery,
  useCreateAppointmentStatusHistoryMutation,
  useUpdateAppointmentStatusHistoryMutation,
  useDeleteAppointmentStatusHistoryMutation,
} = appointmentApi;
