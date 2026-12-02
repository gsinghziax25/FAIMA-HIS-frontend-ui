import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth, buildQueryParams } from "@/features/api/baseApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const usersApi = createApi({
  reducerPath: "usersApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Users", "Roles"],
  endpoints: (builder) => ({
    users: builder.query({
      query: (params) => ({
        url: `/api/User?${buildQueryParams(params)}`,
        method: "GET",
      }),

      providesTags: ["Users"],

      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch {}
      },
    }),
    getUserById: builder.query({
      query: ({ id }) => `/api/User/${id}`,
      providesTags: ["Users"],
      transformResponse: (response) => (response ? response : []),
      transformErrorResponse: (response) =>
        handleApiError(response, "User not found", "المستخدم غير موجود"),
    }),

    createUser: builder.mutation({
      query: (userData) => ({
        url: "/api/User",
        method: "POST",
        body: userData,
      }),
      invalidatesTags: ["Users"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تمت إضافة المستخدم بنجاح!",
            en: "User created successfully!",
          });
        } catch {}
      },
      transformErrorResponse: (response) =>
        handleApiError(
          response,
          "Failed to create user",
          "فشل في إضافة المستخدم"
        ),
    }),

    updateUser: builder.mutation({
      query: ({ id, data }) => ({
        url: `/api/User`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Users"],
      async onQueryStarted({ id, data }, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تم تحديث المستخدم بنجاح!",
            en: "User updated successfully!",
          });
        } catch {}
      },
      transformErrorResponse: (response) =>
        handleApiError(
          response,
          "Failed to update user",
          "فشل في تحديث المستخدم"
        ),
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/api/User/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Users"],
      async onQueryStarted(id, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تم حذف المستخدم بنجاح!",
            en: "User deleted successfully!",
          });
        } catch {}
      },
      transformErrorResponse: (response) =>
        handleApiError(
          response,
          "Failed to delete user",
          "فشل في حذف المستخدم"
        ),
    }),

    toggleUserStatus: builder.mutation({
      query: (id) => ({
        url: `/api/User/Toggle/${id}`,
        method: "POST",
      }),
      invalidatesTags: ["Users"],
      async onQueryStarted(id, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            ar: "تم تغيير حالة المستخدم بنجاح!",
            en: "User status updated successfully!",
          });
        } catch (error) {
          handleApiError(
            error,
            "Failed to toggle user status",
            "فشل في تغيير حالة المستخدم"
          );
        }
      },
    }),
  }),
});

export const {
  useUsersQuery,
  useLazyUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useToggleUserStatusMutation,
} = usersApi;
