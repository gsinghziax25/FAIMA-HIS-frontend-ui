import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi6";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";

export const emailTemplateApi = createApi({
  reducerPath: "emailTemplateApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["EmailTemplate"],

  endpoints: (builder) => ({

    // ================= Email Templates =================

    // Get all templates
    emailTemplates: builder.query({
      query: () => ({
        url: "/api/EmailTemplate",
        method: "GET",
      }),
      providesTags: ["EmailTemplate"],
    }),

    // Get template by ID
    emailTemplateById: builder.query({
      query: ({ id }) => ({
        url: `/api/EmailTemplate/${id}`,
        method: "GET",
      }),
      providesTags: ["EmailTemplate"],
    }),

    // Get templates by category
    emailTemplatesByCategory: builder.query({
      query: ({ category }) => ({
        url: `/api/EmailTemplate/by-category/${category}`,
        method: "GET",
      }),
      providesTags: ["EmailTemplate"],
    }),

    // Create template
    createEmailTemplate: builder.mutation({
      query: (payload) => ({
        url: "/api/EmailTemplate",
        method: "POST",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["EmailTemplate"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Email template created successfully!",
            ar: "تم إنشاء قالب البريد الإلكتروني بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Update template
    updateEmailTemplate: builder.mutation({
      query: (payload) => ({
        url: "/api/EmailTemplate",
        method: "PUT",
        body: payload,
        headers: {
          "Content-Type": "application/json",
        },
      }),
      invalidatesTags: ["EmailTemplate"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Email template updated successfully!",
            ar: "تم تحديث قالب البريد الإلكتروني بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

    // Delete template
    deleteEmailTemplate: builder.mutation({
      query: ({ id }) => ({
        url: `/api/EmailTemplate/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["EmailTemplate"],
      async onQueryStarted(arg, { queryFulfilled }) {
        try {
          await queryFulfilled;
          handleApiSuccess({
            en: "Email template deleted successfully!",
            ar: "تم حذف قالب البريد الإلكتروني بنجاح!",
          });
        } catch (error) {
          handleApiError(error);
        }
      },
    }),

  }),
});

export const {
  useEmailTemplatesQuery,
  useEmailTemplateByIdQuery,
  useEmailTemplatesByCategoryQuery,
  useCreateEmailTemplateMutation,
  useUpdateEmailTemplateMutation,
  useDeleteEmailTemplateMutation,
} = emailTemplateApi;