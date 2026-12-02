import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth, buildQueryParams } from "@/features/api/baseApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const tenantApi = createApi({
  reducerPath: "tenantApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["tenants", "entity", "menus"],
  endpoints: (builder) => ({
    tenants: builder.query({
      query: (params) => ({
        url: `/api/Tenant?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["tenants"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    tenantsById: builder.query({
      query: ({ id }) => ({
        url: `/api/Tenant/${id}`,
        method: "GET",
      }),
      providesTags: ["tenants"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    tenantPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Tenant",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["tenants"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Tenant created successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    tenantPUT: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/Tenant`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["tenants"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Tenant updated successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    entity: builder.query({
      query: () => ({
        url: "/api/Entity",
        method: "GET",
      }),
      providesTags: ["entity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    entityById: builder.query({
      query: ({ id }) => ({
        url: `/api/Entity/${id}`,
        method: "GET",
      }),
      providesTags: ["entity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),

    entityPost: builder.mutation({
      query: ({ payload }) => ({
        url: "/api/Entity",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["entity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Entity created successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    entityPUT: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/Entity`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["entity"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({ en: "Entity updated successfully!" });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    menus: builder.query({
      query: (params) => ({
        url: `/api/Menu?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["menus"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
    menusById: builder.query({
      query: ({ id }) => ({
        url: `/api/Menu/${id}`,
        method: "GET",
      }),
      invalidatesTags: ["menus"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          const data = await queryFulfilled;
        } catch {}
      },
    }),
  }),
});

export const {
  useTenantsQuery,
  useTenantsByIdQuery,
  useTenantPostMutation,
  useTenantPUTMutation,

  useEntityQuery,
  useEntityByIdQuery,
  useEntityPostMutation,
  useEntityPUTMutation,

  useMenusQuery,
  useMenusByIdQuery,
} = tenantApi;
