import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi2";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { buildQueryParams } from "./baseApi";

export const configApi = createApi({
  reducerPath: "configApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["config", "configType", "configSettings"],
  endpoints: (builder) => ({
    // ===================== CONFIG MASTER =====================

    configs: builder.query({
      query: (params) => ({
        url: `/api/ConfigMaster?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["config"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    configById: builder.query({
      query: ({ id }) => ({
        url: `/api/ConfigMaster/${id}`,
        method: "GET",
      }),
      providesTags: ["config"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    addConfig: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ConfigMaster`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["config"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config added successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    editConfig: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ConfigMaster`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["config"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config updated successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    deleteConfig: builder.mutation({
      query: ({ id }) => ({
        url: `/api/ConfigMaster/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["config"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config deleted successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    // ===================== CONFIG TYPE =====================

    configType: builder.query({
      query: (params) => ({
        url: `/api/ConfigType?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["configType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    configTypeById: builder.query({
      query: ({ id }) => ({
        url: `/api/ConfigType/${id}`,
        method: "GET",
      }),
      providesTags: ["configType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    addConfigType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ConfigType`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["configType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config Type added successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    editConfigType: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ConfigType`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["configType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config Type updated successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    deleteConfigType: builder.mutation({
      query: ({ id }) => ({
        url: `/api/ConfigType/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["configType"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config Type deleted successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),


    // ===================== CONFIG SETTINGS =====================

    configSettings: builder.query({
      query: (params) => ({
        url: `/api/ConfigSettings?${buildQueryParams(params)}`,
        method: "GET",
      }),
      providesTags: ["configSettings"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    configSettingsById: builder.query({
      query: ({ id }) => ({
        url: `/api/ConfigSettings/${id}`,
        method: "GET",
      }),
      providesTags: ["configSettings"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    addConfigSettings: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ConfigSettings`,
        method: "POST",
        body: payload,
      }),
      invalidatesTags: ["configSettings"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config Settings added successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    editConfigSettings: builder.mutation({
      query: ({ payload }) => ({
        url: `/api/ConfigSettings`,
        method: "PUT",
        body: payload,
      }),
      invalidatesTags: ["configSettings"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config Settings updated successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),

    deleteConfigSettings: builder.mutation({
      query: ({ id }) => ({
        url: `/api/ConfigSettings/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["configSettings"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess("Config Settings deleted successfully");
        } catch (err) {
          handleApiError(err);
        }
      },
    }),
  }),
});

export const {
  // Config Master
  useConfigsQuery,
  useConfigByIdQuery,
  useAddConfigMutation,
  useEditConfigMutation,
  useDeleteConfigMutation,

  // Config Type
  useConfigTypeQuery,
  useConfigTypeByIdQuery,
  useAddConfigTypeMutation,
  useEditConfigTypeMutation,
  useDeleteConfigTypeMutation,

  // Config Settings
  useConfigSettingsQuery,
  useConfigSettingsByIdQuery,
  useAddConfigSettingsMutation,
  useEditConfigSettingsMutation,
  useDeleteConfigSettingsMutation,
} = configApi;
