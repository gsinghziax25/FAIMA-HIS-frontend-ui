import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { getStoredUser, isTokenExpired } from "@/utils/jwt";
import { showAlert } from "@/utils/sweetalert";
import { logout, setUser } from "@/features/slices/authSlice";
import { decode } from "jsonwebtoken";
import { buildQueryParams } from "./baseApi";
import { createQueryParams } from "@/utils/createQueryParams";

const baseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_BACKEND_URL,
  prepareHeaders: (headers) => {
    if (typeof window !== "undefined") {
      const stored = getStoredUser();
      if (stored?.userData?.access && !isTokenExpired(stored.userData.access)) {
        headers.set("Authorization", `Bearer ${stored.userData.access}`);
      }
    }
    return headers;
  },
});

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery,
  tagTypes: [
    "user page data",
    "roles data",
    "entity data",
    "update User",
    "menu data",
    "tenant data",
    "role menu access data",
    "user menu access data",
    "custom user role data",
    "custom user roles mapping data",
    "user data",
  ],
  endpoints: (builder) => ({
    // ─────────────────────────────────────────────
    // ✅ EXISTING ENDPOINTS (unchanged)
    // ─────────────────────────────────────────────
    login: builder.mutation({
      query: ({ username, password }) => {
        const token = btoa(`${username}:${password}`);
        return {
          url: "/api/Login",
          method: "POST",
          headers: {
            accept: "*/*",
            "Content-Type": "application/json",
            Authorization: `Basic ${token}`,
          },
          body: { username, password },
        };
      },
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const rawData = decode(data?.data?.accessToken);
          const id = rawData.id;
          const token = data?.data?.accessToken;
          dispatch(authApi.endpoints.getLoginTime.initiate({ id, token }));
        } catch {
          // ❌ no need to handle error here, because transformErrorResponse already did
        }
      },
      transformErrorResponse: (response) => {
        const language =
          localStorage.getItem("direction") === "rtl" ? "ar" : "en";
        let message;

        if (response?.status === "FETCH_ERROR") {
          message =
            language === "ar"
              ? "خطأ في الشبكة، تحقق من الاتصال!"
              : "Network error. Please check your connection!";
        } else if (response?.status === 500) {
          message =
            language === "ar"
              ? "خطأ في الخادم، حاول مرة أخرى لاحقًا!"
              : "Server error. Please try again later!";
        } else if (response?.status === 401) {
          message =
            response?.data?.detail ||
            (language === "ar"
              ? "بيانات تسجيل الدخول غير صحيحة"
              : "Invalid login credentials");
        } else {
          message =
            response?.data?.detail ||
            (language === "ar" ? "فشل تسجيل الدخول" : "Login failed");
        }

        showAlert("error", message);
        return { ...response, message };
      },
    }),

    getLoginTime: builder.mutation({
      query: ({ id, token }) => ({
        url: `/api/User/Update-LastLogin/${id}`,
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: id,
      }),
      invalidatesTags: ["update User"],
      async onQueryStarted(args, { queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          const rawData = data?.data?.lastLoginTime;
          localStorage.setItem("lastLogin", JSON.stringify(rawData));
        } catch {
          // ❌ no need to handle error here, because transformErrorResponse already did
        }
      },
    }),

    getEnttiy: builder.query({
      query: ({ token }) => ({
        url: "/api/Entity",
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }),
      providesTags: ["entity data"],
    }),

    getRoles: builder.query({
      query: ({ token }) => ({
        url: "/api/CustomUserRole",
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }),
      providesTags: ["custom user role data"],
    }),

    getCustomRoles: builder.query({
      query: ({ token }) => ({
        url: "/api/CustomUserRolesMapping",
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }),
      providesTags: ["custom user roles mapping data"],
    }),

    getCustomUserRolesMappingByUserIdAndEntityId: builder.query({
      query: ({ userId, entityId, token }) => ({
        url: `/api/CustomUserRolesMapping/ByUserIdAndEntityId/${userId}/${entityId}`,
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      }),
      providesTags: ["custom user roles mapping data"],
    }),

    getPageData: builder.mutation({
      query: ({ token, payload }) => ({
        url: "/api/PageData/get-page-data",
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: payload,
      }),
      invalidatesTags: ["user page data"],
    }),

    sendOtp: builder.mutation({
      query: (credentials) => ({
        url: "api/PasswordRestHistory/Resend-Otp",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(credentials, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          const language =
            localStorage.getItem("direction") === "rtl" ? "ar" : "en";
          const message =
            language === "ar"
              ? error.error?.data?.detail || "بيانات تسجيل الدخول غير صحيحة"
              : error.error?.data?.detail || "Invalid login credentials";
          showAlert("error", message);
        }
      },
    }),

    verifyOtp: builder.mutation({
      query: (credentials) => ({
        url: "api/PasswordRestHistory/Verify-otp",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(credentials, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          const language =
            localStorage.getItem("direction") === "rtl" ? "ar" : "en";
          const message =
            language === "ar"
              ? error.error?.data?.detail || "بيانات تسجيل الدخول غير صحيحة"
              : error.error?.data?.detail || "Invalid login credentials";
          showAlert("error", message);
        }
      },
    }),

    reSendOtp: builder.mutation({
      query: (credentials) => ({
        url: "api/PasswordRestHistory/Resend-Otp",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(credentials, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          const language =
            localStorage.getItem("direction") === "rtl" ? "ar" : "en";
          const message =
            language === "ar"
              ? error.error?.data?.detail || "بيانات تسجيل الدخول غير صحيحة"
              : error.error?.data?.detail || "Invalid login credentials";
          showAlert("error", message);
        }
      },
    }),

    changePassword: builder.mutation({
      query: ({ credentials, token }) => ({
        url: "/api/auth/password/change/",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(credentials, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          const language =
            localStorage.getItem("direction") === "rtl" ? "ar" : "en";
          const message =
            language === "ar"
              ? error.error?.data?.detail || "بيانات تسجيل الدخول غير صحيحة"
              : error.error?.data?.detail || "Invalid login credentials";
          showAlert("error", message);
        }
      },
    }),

    refreshToken: builder.mutation({
      query: ({ refresh }) => ({
        url: "/api/auth/token/refresh/",
        method: "POST",
        body: { refresh },
      }),
    }),

    logout: builder.mutation({
      async onQueryStarted(_, { dispatch }) {
        dispatch(logout());
        localStorage.removeItem("hisuser");
      },
    }),

    // ─────────────────────────────────────────────
    // 🆕 CustomUserRole (missing endpoints)
    // ─────────────────────────────────────────────
    createCustomUserRole: builder.mutation({
      query: (body) => ({
        url: "/api/CustomUserRole",
        method: "POST",
        body,
      }),
      invalidatesTags: ["custom user role data"],
    }),

    updateCustomUserRole: builder.mutation({
      query: (body) => ({
        url: "/api/CustomUserRole",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["custom user role data"],
    }),

    getCustomUserRoleById: builder.query({
      query: (id) => ({
        url: `/api/CustomUserRole/${id}`,
        method: "GET",
      }),
      providesTags: ["custom user role data"],
    }),

    deleteCustomUserRole: builder.mutation({
      query: (id) => ({
        url: `/api/CustomUserRole/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["custom user role data"],
    }),

    // ─────────────────────────────────────────────
    // 🆕 CustomUserRolesMapping (missing endpoints)
    // ─────────────────────────────────────────────
    createCustomUserRolesMapping: builder.mutation({
      query: (body) => ({
        url: "/api/CustomUserRolesMapping",
        method: "POST",
        body,
      }),
      invalidatesTags: ["custom user roles mapping data"],
    }),

    updateCustomUserRolesMapping: builder.mutation({
      query: (body) => ({
        url: "/api/CustomUserRolesMapping",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["custom user roles mapping data"],
    }),

    getCustomUserRolesMappingByUserAndRole: builder.query({
      query: ({ userId, roleId }) => ({
        url: `/api/CustomUserRolesMapping/${userId}/${roleId}`,
        method: "GET",
      }),
      providesTags: ["custom user roles mapping data"],
    }),

    deleteCustomUserRolesMapping: builder.mutation({
      query: ({ userId, roleId }) => ({
        url: `/api/CustomUserRolesMapping/${userId}/${roleId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["custom user roles mapping data"],
    }),

    getCustomUserRolesMappingByUserId: builder.query({
      query: ({ userId }) => ({
        url: `/api/CustomUserRolesMapping/${userId}`,
        method: "GET",
      }),
      providesTags: ["custom user roles mapping data"],
    }),

    getAllCustomUserRolesMappings: builder.query({
      query: (params) => ({
        url: `/api/CustomUserRolesMapping/ListAll?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["custom user roles mapping data"],
    }),

    // ─────────────────────────────────────────────
    // 🆕 Entity (missing endpoints)
    // ─────────────────────────────────────────────
    createEntity: builder.mutation({
      query: (body) => ({
        url: "/api/Entity",
        method: "POST",
        body,
      }),
      invalidatesTags: ["entity data"],
    }),

    updateEntity: builder.mutation({
      query: (body) => ({
        url: "/api/Entity",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["entity data"],
    }),

    getEntityById: builder.query({
      query: (id) => ({
        url: `/api/Entity/${id}`,
        method: "GET",
      }),
      providesTags: ["entity data"],
    }),

    deleteEntity: builder.mutation({
      query: (id) => ({
        url: `/api/Entity/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["entity data"],
    }),

    getEntitiesRolesByUsername: builder.query({
      query: (username) => ({
        url: `/api/Entity/entities-roles/${username}`,
        method: "GET",
      }),
      providesTags: ["entity data"],
    }),

    // ─────────────────────────────────────────────
    // 🆕 Menu (all endpoints)
    // ─────
    //
    // ────────────────────────────────────────

    getMenus: builder.query({
      query: (params) => ({
        url: `/api/Menu?${buildQueryParams(params)}`,
        method: "GET",
      }),
      invalidatesTags: ["menu data"],
    }),

    createMenu: builder.mutation({
      query: (body) => ({
        url: "/api/Menu",

        method: "POST",
        body,
      }),
      invalidatesTags: ["menu data"],
    }),

    updateMenu: builder.mutation({
      query: (body) => ({
        url: "/api/Menu",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["menu data"],
    }),

    getMenuById: builder.query({
      query: (id) => ({
        url: `/api/Menu/${id}`,
        method: "GET",
      }),
      providesTags: ["menu data"],
    }),

    deleteMenu: builder.mutation({
      query: (id) => ({
        url: `/api/Menu/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["menu data"],
    }),

    showAllMenu: builder.query({
      query: (id) => ({
        url: `/api/Menu/ListAll`,
        method: "GET",
      }),
      invalidatesTags: ["menu data"],
    }),

    // ─────────────────────────────────────────────
    // 🆕 PasswordRestHistory — Send-Otp (missing)
    // ─────────────────────────────────────────────
    sendOtpInitial: builder.mutation({
      query: (credentials) => ({
        url: "/api/PasswordRestHistory/Send-Otp",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(credentials, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          const language =
            localStorage.getItem("direction") === "rtl" ? "ar" : "en";
          const message =
            language === "ar"
              ? error.error?.data?.detail || "فشل إرسال الرمز"
              : error.error?.data?.detail || "Failed to send OTP";
          showAlert("error", message);
        }
      },
    }),

    resetPassword: builder.mutation({
      query: (credentials) => ({
        url: "/api/PasswordRestHistory/Reset-Password",
        method: "POST",
        body: credentials,
      }),
      async onQueryStarted(credentials, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (error) {
          const language =
            localStorage.getItem("direction") === "rtl" ? "ar" : "en";
          const message =
            language === "ar"
              ? error.error?.data?.detail || "فشل إعادة تعيين كلمة المرور"
              : error.error?.data?.detail || "Failed to reset password";
          showAlert("error", message);
        }
      },
    }),

    // ─────────────────────────────────────────────
    // 🆕 RoleMenuAccess (all endpoints)
    // ─────────────────────────────────────────────
    getRoleMenuAccess: builder.query({
      query: () => ({
        url: "/api/RoleMenuAccess",
        method: "GET",
      }),
      providesTags: ["role menu access data"],
    }),

    createRoleMenuAccess: builder.mutation({
      query: (body) => ({
        url: "/api/RoleMenuAccess",
        method: "POST",
        body,
      }),
      invalidatesTags: ["role menu access data"],
    }),

    updateRoleMenuAccess: builder.mutation({
      query: (body) => ({
        url: "/api/RoleMenuAccess",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["role menu access data"],
    }),

    getRoleMenuAccessById: builder.query({
      query: ({ id }) => ({
        url: `/api/RoleMenuAccess/${id}`,
        method: "GET",
      }),
      providesTags: ["role menu access data"],
    }),

    deleteRoleMenuAccess: builder.mutation({
      query: (id) => ({
        url: `/api/RoleMenuAccess/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["role menu access data"],
    }),

    assignMenusToRole: builder.mutation({
      query: (body) => ({
        url: "/api/RoleMenuAccess/assign-menus-to-role",
        method: "POST",
        body,
      }),
      invalidatesTags: ["role menu access data"],
    }),

    getAllRoleMenuAccess: builder.query({
      query: (params) => ({
        url: `/api/RoleMenuAccess/ListAll?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["role menu access data"],
    }),

    getRoleMenuAccessByRoleId: builder.query({
      query: ({ id, params }) => ({
        url: `/api/RoleMenuAccess/ByRoleId/${id}?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["role menu access data"],
    }),

    // ─────────────────────────────────────────────
    // 🆕 Tenant (all endpoints)
    // ─────────────────────────────────────────────
    getTenants: builder.query({
      query: () => ({
        url: "/api/Tenant",
        method: "GET",
      }),
      providesTags: ["tenant data"],
    }),

    createTenant: builder.mutation({
      query: (body) => ({
        url: "/api/Tenant",
        method: "POST",
        body,
      }),
      invalidatesTags: ["tenant data"],
    }),

    updateTenant: builder.mutation({
      query: (body) => ({
        url: "/api/Tenant",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["tenant data"],
    }),

    getTenantById: builder.query({
      query: (id) => ({
        url: `/api/Tenant/${id}`,
        method: "GET",
      }),
      providesTags: ["tenant data"],
    }),

    deleteTenant: builder.mutation({
      query: (id) => ({
        url: `/api/Tenant/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["tenant data"],
    }),

    // ─────────────────────────────────────────────
    // 🆕 User (missing endpoints)
    // ─────────────────────────────────────────────
    getUsers: builder.query({
      query: () => ({
        url: "/api/User",
        method: "GET",
      }),
      providesTags: ["user data"],
    }),

    createUser: builder.mutation({
      query: (body) => ({
        url: "/api/User",
        method: "POST",
        body,
      }),
      invalidatesTags: ["user data"],
    }),

    updateUser: builder.mutation({
      query: (body) => ({
        url: "/api/User",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["user data"],
    }),

    getUserById: builder.query({
      query: (id) => ({
        url: `/api/User/${id}`,
        method: "GET",
      }),
      providesTags: ["user data"],
    }),

    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/api/User/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["user data"],
    }),

    getUserByUsername: builder.query({
      query: (username) => ({
        url: `/api/User/by-username/${username}`,
        method: "GET",
      }),
      providesTags: ["user data"],
    }),
    getUsersList: builder.query({
      // query: ({ search = "", pageNumber = 1, pageSize = 10 }) => {
      //   const params = new URLSearchParams({
      //     PageNumber: pageNumber.toString(),
      //     PageSize: pageSize.toString(),
      //   });

      //   if (search?.trim()) {
      //     params.append("SearchTerm", search);
      //   }

      //   return `/api/User?${params.toString()}`;
      // },
      query: (args) => `/api/User?${createQueryParams(args)}`,
    }),

    // ─────────────────────────────────────────────
    // 🆕 UserMenuAccess (all endpoints)
    // ─────────────────────────────────────────────
    getUserMenuAccess: builder.query({
      query: () => ({
        url: "/api/UserMenuAccess",
        method: "GET",
      }),
      providesTags: ["user menu access data"],
    }),

    createUserMenuAccess: builder.mutation({
      query: (body) => ({
        url: "/api/UserMenuAccess",
        method: "POST",
        body,
      }),
      invalidatesTags: ["user menu access data"],
    }),

    updateUserMenuAccess: builder.mutation({
      query: (body) => ({
        url: "/api/UserMenuAccess",
        method: "PUT",
        body,
      }),
      invalidatesTags: ["user menu access data"],
    }),

    getUserMenuAccessById: builder.query({
      query: (id) => ({
        url: `/api/UserMenuAccess/${id}`,
        method: "GET",
      }),
      providesTags: ["user menu access data"],
    }),

    deleteUserMenuAccess: builder.mutation({
      query: (id) => ({
        url: `/api/UserMenuAccess/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["user menu access data"],
    }),

    assignMenusToUser: builder.mutation({
      query: (body) => ({
        url: "/api/UserMenuAccess/assign-menus-to-user",
        method: "POST",
        body,
      }),
      invalidatesTags: ["user menu access data"],
    }),

    getAllUserMenuAccess: builder.query({
      query: () => ({
        url: "/api/UserMenuAccess/ListAll",
        method: "GET",
      }),
      providesTags: ["user menu access data"],
    }),

    getAllUserMenuAccessGrouped: builder.query({
      query: (params) => ({
        url: `/api/UserMenuAccess/Grouped?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["user menu access data"],
    }),
    getAllUserMenuAccessByRoleAndUser: builder.query({
      query: ({ RoleId, UserId }) => ({
        url: `/api/UserMenuAccess/role/${RoleId}/user/${UserId}`,
        method: "GET",
      }),
      providesTags: ["user menu access data"],
    }),
  }),
});

export const {
  // ✅ Existing
  useLoginMutation,
  useChangePasswordMutation,
  useRefreshTokenMutation,
  useSendOtpMutation,
  useVerifyOtpMutation,
  useReSendOtpMutation,
  useLogoutMutation,
  useGetEnttiyQuery,
  useGetRolesQuery,
  useGetCustomRolesQuery,
  useGetLoginTimeMutation,
  useGetPageDataMutation,

  // 🆕 CustomUserRole
  useCreateCustomUserRoleMutation,
  useUpdateCustomUserRoleMutation,
  useGetCustomUserRoleByIdQuery,
  useDeleteCustomUserRoleMutation,
  useGetCustomUserRolesMappingByUserIdAndEntityIdQuery,

  // 🆕 CustomUserRolesMapping
  useCreateCustomUserRolesMappingMutation,
  useUpdateCustomUserRolesMappingMutation,
  useGetCustomUserRolesMappingByUserAndRoleQuery,
  useDeleteCustomUserRolesMappingMutation,
  useGetCustomUserRolesMappingByUserIdQuery,
  useGetAllCustomUserRolesMappingsQuery,
  useGetRoleMenuAccessByRoleIdQuery,

  // 🆕 Entity
  useCreateEntityMutation,
  useUpdateEntityMutation,
  useGetEntityByIdQuery,
  useDeleteEntityMutation,
  useGetEntitiesRolesByUsernameQuery,

  // 🆕 Menu
  useGetMenusQuery,
  useCreateMenuMutation,
  useUpdateMenuMutation,
  useGetMenuByIdQuery,
  useDeleteMenuMutation,
  useShowAllMenuQuery,

  // 🆕 PasswordRestHistory
  useSendOtpInitialMutation,
  useResetPasswordMutation,

  // 🆕 RoleMenuAccess
  useGetRoleMenuAccessQuery,
  useCreateRoleMenuAccessMutation,
  useUpdateRoleMenuAccessMutation,
  useGetRoleMenuAccessByIdQuery,
  useDeleteRoleMenuAccessMutation,
  useAssignMenusToRoleMutation,
  useGetAllRoleMenuAccessQuery,

  // 🆕 Tenant
  useGetTenantsQuery,
  useCreateTenantMutation,
  useUpdateTenantMutation,
  useGetTenantByIdQuery,
  useDeleteTenantMutation,

  // 🆕 User
  useGetUsersQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useGetUserByIdQuery,
  useDeleteUserMutation,
  useGetUserByUsernameQuery,
  useLazyGetUsersListQuery,

  // 🆕 UserMenuAccess
  useGetUserMenuAccessQuery,
  useCreateUserMenuAccessMutation,
  useUpdateUserMenuAccessMutation,
  useGetUserMenuAccessByIdQuery,
  useDeleteUserMenuAccessMutation,
  useAssignMenusToUserMutation,
  useGetAllUserMenuAccessQuery,
  useGetAllUserMenuAccessGroupedQuery,
  useGetAllUserMenuAccessByRoleAndUserQuery,
} = authApi;
