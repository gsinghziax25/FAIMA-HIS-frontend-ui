import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const customFieldApi = createApi({
  reducerPath: "customFieldApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["CustomField"],
  endpoints: (builder) => ({

    // ================= Custom Fields =================

    // Get all custom fields
    customFields: builder.query({
      query: () => ({
        url: "/api/CustomField",
        method: "GET",
      }),
      providesTags: ["CustomField"],
    }),

    // Get custom field by ID
    customFieldById: builder.query({
      query: ({ id }) => ({
        url: `/api/CustomField/${id}`,
        method: "GET",
      }),
      providesTags: ["CustomField"],
    }),

    // Get custom fields by entity type (Lead, Contact, etc.)
    customFieldsByEntity: builder.query({
      query: ({ entityType, tenantId, entityId }) => ({
        url: `/api/CustomField/by-entity-type/${entityType}`,
        method: "GET",
        params: {
          tenantId,
          entityId,
        },
      }),
      providesTags: ["CustomField"],
    }),

    // Create custom field
    createCustomField: builder.mutation({
      query: (payload) => ({
        url: "/api/CustomField",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["CustomField"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Custom field created successfully!",
            ar: "تم إنشاء الحقل المخصص بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update custom field
    updateCustomField: builder.mutation({
      query: (payload) => ({
        url: "/api/CustomField",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["CustomField"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Custom field updated successfully!",
            ar: "تم تحديث الحقل المخصص بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Delete custom field
    deleteCustomField: builder.mutation({
      query: ({ id }) => ({
        url: `/api/CustomField/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["CustomField"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Custom field deleted successfully!",
            ar: "تم حذف الحقل المخصص بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Custom Field Values =================

    // Create/Update custom field value
    createCustomFieldValue: builder.mutation({
      query: (payload) => ({
        url: "/api/CustomField/value",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["CustomField"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Custom field value saved successfully!",
            ar: "تم حفظ قيمة الحقل المخصص بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Get values by recordId + entityType
    customFieldValues: builder.query({
      query: ({ recordId, entityType }) => ({
        url: `/api/CustomField/values/${recordId}/${entityType}`,
        method: "GET",
      }),
      providesTags: ["CustomField"],
    }),

  }),
});

export const {
  useCustomFieldsQuery,
  useCustomFieldByIdQuery,
  useCustomFieldsByEntityQuery,
  useCreateCustomFieldMutation,
  useUpdateCustomFieldMutation,
  useDeleteCustomFieldMutation,
  useCreateCustomFieldValueMutation,
  useCustomFieldValuesQuery,
} = customFieldApi;