import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — the auto-posting engine's admin config (Posting Rules, Category Account
// Mappings, Posting Trigger Settings) plus the manual "Generate Voucher" call other HIS
// screens (Invoice, Purchase Order) make. These entities don't expose a GetById endpoint —
// unlike the other simple masters — since the admin lists are expected to stay small; the
// edit screens find their row from the already-cached list query instead.
export const financePostingApi = createApi({
  reducerPath: "financePostingApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["PostingRule", "CategoryAccountMapping", "PostingTriggerSetting"],
  endpoints: (builder) => ({
    postingRules: builder.query({
      query: () => ({ url: "/api/finance/posting-rules", method: "GET" }),
      providesTags: ["PostingRule"],
    }),
    createPostingRule: builder.mutation({
      query: (payload) => ({ url: "/api/finance/posting-rules", method: "POST", body: payload }),
      invalidatesTags: ["PostingRule"],
    }),
    updatePostingRule: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/posting-rules/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["PostingRule"],
    }),
    deletePostingRule: builder.mutation({
      query: (id) => ({ url: `/api/finance/posting-rules/${id}`, method: "DELETE" }),
      invalidatesTags: ["PostingRule"],
    }),

    categoryAccountMappings: builder.query({
      query: () => ({ url: "/api/finance/category-account-mappings", method: "GET" }),
      providesTags: ["CategoryAccountMapping"],
    }),
    createCategoryAccountMapping: builder.mutation({
      query: (payload) => ({ url: "/api/finance/category-account-mappings", method: "POST", body: payload }),
      invalidatesTags: ["CategoryAccountMapping"],
    }),
    updateCategoryAccountMapping: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/category-account-mappings/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["CategoryAccountMapping"],
    }),
    deleteCategoryAccountMapping: builder.mutation({
      query: (id) => ({ url: `/api/finance/category-account-mappings/${id}`, method: "DELETE" }),
      invalidatesTags: ["CategoryAccountMapping"],
    }),

    postingTriggerSettings: builder.query({
      query: () => ({ url: "/api/finance/posting-trigger-settings", method: "GET" }),
      providesTags: ["PostingTriggerSetting"],
    }),
    postingTriggerSettingBySourceModule: builder.query({
      query: (sourceModule) => ({ url: `/api/finance/posting-trigger-settings/${sourceModule}`, method: "GET" }),
      providesTags: ["PostingTriggerSetting"],
    }),
    upsertPostingTriggerSetting: builder.mutation({
      query: (payload) => ({ url: "/api/finance/posting-trigger-settings", method: "PUT", body: payload }),
      invalidatesTags: ["PostingTriggerSetting"],
    }),

    // The manual "Generate Voucher" call — same endpoint the auto-fire trigger uses internally.
    createPosting: builder.mutation({
      query: (payload) => ({ url: "/api/finance/postings", method: "POST", body: payload }),
    }),
  }),
});

export const {
  usePostingRulesQuery,
  useCreatePostingRuleMutation,
  useUpdatePostingRuleMutation,
  useDeletePostingRuleMutation,

  useCategoryAccountMappingsQuery,
  useCreateCategoryAccountMappingMutation,
  useUpdateCategoryAccountMappingMutation,
  useDeleteCategoryAccountMappingMutation,

  usePostingTriggerSettingsQuery,
  usePostingTriggerSettingBySourceModuleQuery,
  useUpsertPostingTriggerSettingMutation,

  useCreatePostingMutation,
} = financePostingApi;
