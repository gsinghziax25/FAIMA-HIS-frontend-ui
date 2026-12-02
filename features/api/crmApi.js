import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const crmApi = createApi({
  reducerPath: "crmApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Dashboard", "Account", "Notification", "SocialAccount"],
  endpoints: (builder) => ({
    // ================= Dashboard =================

    // Get dashboard metrics
    dashboardMetrics: builder.query({
      query: ({ tenantId, entityId }) => ({
        url: "/api/Dashboard/metrics",
        method: "GET",
        params: {
          tenantId,
          entityId,
        },
      }),
      providesTags: ["Dashboard"],
    }),

    // ================= Account =================

    // Get all accounts
    accounts: builder.query({
      query: () => ({
        url: "/api/Account",
        method: "GET",
      }),
      providesTags: ["Account"],
    }),

    // Get account by ID
    accountById: builder.query({
      query: ({ id }) => ({
        url: `/api/Account/${id}`,
        method: "GET",
      }),
      providesTags: ["Account"],
    }),

    // Get accounts by owner
    accountsByOwner: builder.query({
      query: ({ ownerId }) => ({
        url: `/api/Account/by-owner/${ownerId}`,
        method: "GET",
      }),
      providesTags: ["Account"],
    }),

    // Create account
    createAccount: builder.mutation({
      query: (payload) => ({
        url: "/api/Account",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Account"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Account created successfully!",
            ar: "تم إنشاء الحساب بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update account
    updateAccount: builder.mutation({
      query: (payload) => ({
        url: "/api/Account",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Account"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Account updated successfully!",
            ar: "تم تحديث الحساب بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Delete account
    deleteAccount: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Account/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Account"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Account deleted successfully!",
            ar: "تم حذف الحساب بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ===== Notifications =======
    // Get all notifications
    notifications: builder.query({
      query: ({ tenantId, userId, unreadOnly = false }) => ({
        url: "/api/notifications",
        method: "GET",
        params: {
          tenantId,
          userId,
          unreadOnly,
        },
      }),
      providesTags: ["Notification"],
    }),

    // Get unread notification count
    unreadNotificationCount: builder.query({
      query: ({ tenantId, userId }) => ({
        url: "/api/notifications/unread-count",
        method: "GET",
        params: {
          tenantId,
          userId,
        },
      }),
      providesTags: ["Notification"],
    }),

    // Mark notifications as read
    markNotificationsRead: builder.mutation({
      query: ({ tenantId, userId, notificationIds }) => ({
        url: "/api/notifications/mark-read",
        method: "PUT",
        params: {
          tenantId,
          userId,
        },
        body: {
          notificationIds,
        },
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Notification"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Notifications marked as read!",
            ar: "تم تحديث الإشعارات بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
  }),
});

export const {
  // dashboard
  useDashboardMetricsQuery,

  // account
  useAccountsQuery,
  useAccountByIdQuery,
  useAccountsByOwnerQuery,
  useCreateAccountMutation,
  useUpdateAccountMutation,
  useDeleteAccountMutation,

  // notifications
  useNotificationsQuery,
  useUnreadNotificationCountQuery,
  useMarkNotificationsReadMutation,

} = crmApi;
