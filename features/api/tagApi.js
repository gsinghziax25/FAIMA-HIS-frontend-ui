import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const tagApi = createApi({
  reducerPath: "tagApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Tag"],
  endpoints: (builder) => ({

    // ================= Tag =================

    // Get all tags
    tags: builder.query({
      query: () => ({
        url: "/api/Tag",
        method: "GET",
      }),
      providesTags: ["Tag"],
    }),

    // Get tag by ID
    tagById: builder.query({
      query: ({ id }) => ({
        url: `/api/Tag/${id}`,
        method: "GET",
      }),
      providesTags: ["Tag"],
    }),

    // Get tags by type
    tagsByType: builder.query({
      query: ({ tagType, tenantId, entityId }) => ({
        url: `/api/Tag/by-type/${tagType}`,
        method: "GET",
        params: {
          tenantId,
          entityId,
        },
      }),
      providesTags: ["Tag"],
    }),

    // Create tag
    createTag: builder.mutation({
      query: (payload) => ({
        url: "/api/Tag",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Tag"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Tag created successfully!",
            ar: "تم إنشاء الوسم بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update tag
    updateTag: builder.mutation({
      query: (payload) => ({
        url: "/api/Tag",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["Tag"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Tag updated successfully!",
            ar: "تم تحديث الوسم بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Delete tag
    deleteTag: builder.mutation({
      query: ({ id }) => ({
        url: `/api/Tag/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Tag"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Tag deleted successfully!",
            ar: "تم حذف الوسم بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // ================= Lead Tag Mapping =================

    // Assign tag to lead
    assignTagToLead: builder.mutation({
      query: ({ leadId, tagId, createdBy }) => ({
        url: `/api/Tag/lead/${leadId}/tag/${tagId}`,
        method: "POST",
        body: {
          createdBy,
        },
      }),
      invalidatesTags: ["Tag"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Tag assigned to lead successfully!",
            ar: "تم تعيين الوسم للعميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Remove tag from lead
    removeTagFromLead: builder.mutation({
      query: ({ leadId, tagId }) => ({
        url: `/api/Tag/lead/${leadId}/tag/${tagId}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Tag"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Tag removed from lead successfully!",
            ar: "تم إزالة الوسم من العميل بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Get tags by leadId
    tagsByLeadId: builder.query({
      query: ({ leadId }) => ({
        url: `/api/Tag/lead/${leadId}`,
        method: "GET",
      }),
      providesTags: ["Tag"],
    }),

  }),
});

export const {
  useTagsQuery,
  useTagByIdQuery,
  useTagsByTypeQuery,
  useCreateTagMutation,
  useUpdateTagMutation,
  useDeleteTagMutation,
  useAssignTagToLeadMutation,
  useRemoveTagFromLeadMutation,
  useTagsByLeadIdQuery,
} = tagApi;