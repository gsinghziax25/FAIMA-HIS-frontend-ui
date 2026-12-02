import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth, buildQueryParams } from "@/features/api/baseApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { createQueryParams } from "@/utils/createQueryParams";

export const rolesApi = createApi({
  reducerPath: "rolesApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["roles", "users"],
  endpoints: (builder) => ({
    roles: builder.query({
      query: (params) => ({
        url: `/api/CustomUserRole?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    rolesById: builder.query({
      query: ({ id }) => ({
        url: `/api/CustomUserRole/${id}`,
        method: "GET",
      }),
      providesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    rolePost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/CustomUserRole",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Role created successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    rolePUT: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/CustomUserRole`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Role updated successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    usrRolesMapping: builder.query({
      query: () => ({
        url: "/api/CustomUserRolesMapping",
        method: "GET",
      }),
      providesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    usrRolesMappingById: builder.query({
      query: ({ userId, roleId }) => ({
        url: `/api/CustomUserRolesMapping/${userId}/${roleId}`,
        method: "GET",
      }),
      providesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    usrRolesMappingPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/CustomUserRolesMapping",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "User Role Mapping created successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),
    usrRolesMappingPUT: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/CustomUserRolesMapping`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["roles"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "User Role Mapping updated successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    listAllUsers: builder.query({
      query: () => ({
        url: "/api/CustomUserRolesMapping/ListAll",
        method: "GET",
      }),
      providesTags: ["users"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    roleMenuAccess: builder.query({
      query: () => ({
        url: "/api/RoleMenuAccess/ListAll",
        method: "GET",
      }),
      providesTags: ["users"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    userMenuAccess: builder.query({
      query: () => ({
        url: "/api/UserMenuAccess/ListAll",
        method: "GET",
      }),
      providesTags: ["users"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    getRoleList: builder.query({
      // query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
      //   const params = new URLSearchParams({
      //     PageNumber: pageNumber.toString(),
      //     PageSize: pageSize.toString(),
      //   });

      //   if (search?.trim()) {
      //     params.append("SearchTerm", search);
      //   }

      //   return `/api/CustomUserRole?${params.toString()}`;
      // },
      query: (args) => `/api/CustomUserRole?${createQueryParams(args)}`,
    }),
  }),
});

export const {
  useRolesQuery,
  useLazyRolesQuery,
  useRolesByIdQuery,
  useRolePostMutation,
  useRolePUTMutation,
  useUsrRolesMappingQuery,
  useUsrRolesMappingByIdQuery,
  useUsrRolesMappingPostMutation,
  useUsrRolesMappingPUTMutation,
  useListAllUsersQuery,
  useRoleMenuAccessQuery,
  useUserMenuAccessQuery,
  useLazyGetRoleListQuery,
} = rolesApi;
