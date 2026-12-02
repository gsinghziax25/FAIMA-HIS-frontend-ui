import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const activityApi = createApi({
  reducerPath: "activityApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Activity"],
  endpoints: (builder) => ({

    // ================= Activity =================

    // Get all activities
    activities: builder.query({
      query: () => ({
        url: "/api/Activity",
        method: "GET",
      }),
      providesTags: ["Activity"],
    }),

    // Get activity by ID
    activityById: builder.query({
      query: ({ id }) => ({
        url: `/api/Activity/${id}`,
        method: "GET",
      }),
      providesTags: ["Activity"],
    }),

    // Get activities by related entity
    activitiesByRelated: builder.query({
      query: ({ relatedToId, relatedToType }) => ({
        url: `/api/Activity/related/${relatedToId}/${relatedToType}`,
        method: "GET",
      }),
      providesTags: ["Activity"],
    }),

    // Get activities by user (assignedToId)
    activitiesByUser: builder.query({
      query: ({ userId }) => ({
        url: `/api/Activity/by-user/${userId}`,
        method: "GET",
      }),
      providesTags: ["Activity"],
    }),

    // Get overdue activities
    overdueActivities: builder.query({
      query: () => ({
        url: "/api/Activity/overdue",
        method: "GET",
      }),
      providesTags: ["Activity"],
    }),

    // Create activity
    createActivity: builder.mutation({
      query: (payload) => ({
        url: "/api/Activity",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Activity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Activity created successfully!",
            ar: "تم إنشاء النشاط بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update activity
    updateActivity: builder.mutation({
      query: (payload) => ({
        url: "/api/Activity",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Activity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Activity updated successfully!",
            ar: "تم تحديث النشاط بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Mark activity as complete
    completeActivity: builder.mutation({
      query: ({ id, outcome, modifiedBy }) => ({
        url: `/api/Activity/${id}/complete`,
        method: "PUT",
        params: {
          outcome,
          modifiedBy,
        },
      }),
      invalidatesTags: ["Activity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Activity marked as completed!",
            ar: "تم إكمال النشاط بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Delete activity
    deleteActivity: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Activity/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Activity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Activity deleted successfully!",
            ar: "تم حذف النشاط بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    auditTrailByEntity: builder.query({
      query: ({ entityType, entityId, tenantId }) => ({
        url: `/api/AuditTrail/entity/${entityType}/${entityId}`,
        method: "GET",
        params: {
          tenantId,
        },
      }),
    }),

  }),
});

export const {
  useActivitiesQuery,
  useActivityByIdQuery,
  useActivitiesByRelatedQuery,
  useActivitiesByUserQuery,
  useOverdueActivitiesQuery,
  useCreateActivityMutation,
  useUpdateActivityMutation,
  useCompleteActivityMutation,
  useDeleteActivityMutation,
  useAuditTrailByEntityQuery,
} = activityApi;