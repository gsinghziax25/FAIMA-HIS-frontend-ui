import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Budget. Not a flat CRUD shape (Draft/Approved workflow + a 12-month
// breakdown per row), so it gets its own slice rather than financeSimpleMastersApi's shared
// masterEndpoints helper.
export const financeBudgetApi = createApi({
  reducerPath: "financeBudgetApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["Budget", "BudgetControlRule", "BudgetOverride"],
  endpoints: (builder) => ({
    // --- Budget control (roadmap Phase 6) ---
    // Same slice as Budget on purpose: a control rule is meaningless without the budget it polices,
    // and approving a budget changes what the rules allow, so the two want to invalidate together.
    budgetControlRules: builder.query({
      query: () => ({ url: "/api/finance/budget-control/rules", method: "GET" }),
      providesTags: ["BudgetControlRule"],
    }),
    createBudgetControlRule: builder.mutation({
      query: (payload) => ({ url: "/api/finance/budget-control/rules", method: "POST", body: payload }),
      invalidatesTags: ["BudgetControlRule"],
    }),
    updateBudgetControlRule: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/budget-control/rules/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["BudgetControlRule"],
    }),
    deleteBudgetControlRule: builder.mutation({
      query: (id) => ({ url: `/api/finance/budget-control/rules/${id}`, method: "DELETE" }),
      invalidatesTags: ["BudgetControlRule"],
    }),

    // Remaining-budget hint for the voucher line drawer. Returns null data when the account has no
    // control rule, which is the common case — callers must handle that rather than assume a shape.
    budgetPosition: builder.query({
      query: ({ accountId, voucherDate, pendingAmount }) => ({
        url: "/api/finance/budget-control/position",
        method: "GET",
        params: { accountId, ...(voucherDate ? { voucherDate } : {}), ...(pendingAmount ? { pendingAmount } : {}) },
      }),
    }),
    budgetOverrides: builder.query({
      query: ({ dateFrom, dateTill } = {}) => ({
        url: "/api/finance/budget-control/overrides",
        method: "GET",
        params: { ...(dateFrom ? { dateFrom } : {}), ...(dateTill ? { dateTill } : {}) },
      }),
      providesTags: ["BudgetOverride"],
    }),

    budgets: builder.query({
      query: () => ({ url: "/api/finance/budgets", method: "GET" }),
      providesTags: ["Budget"],
    }),
    budgetById: builder.query({
      query: (id) => ({ url: `/api/finance/budgets/${id}`, method: "GET" }),
      providesTags: ["Budget"],
    }),
    createBudget: builder.mutation({
      query: (payload) => ({ url: "/api/finance/budgets", method: "POST", body: payload }),
      invalidatesTags: ["Budget"],
    }),
    updateBudget: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/budgets/${id}`, method: "PUT", body: payload }),
      invalidatesTags: ["Budget"],
    }),
    deleteBudget: builder.mutation({
      query: (id) => ({ url: `/api/finance/budgets/${id}`, method: "DELETE" }),
      invalidatesTags: ["Budget"],
    }),
    approveBudget: builder.mutation({
      query: (id) => ({ url: `/api/finance/budgets/${id}/approve`, method: "POST" }),
      invalidatesTags: ["Budget"],
    }),
    importBudgets: builder.mutation({
      query: ({ accountingPeriodId, file }) => {
        const formData = new FormData();
        formData.append("file", file);
        return { url: `/api/finance/budgets/import?accountingPeriodId=${accountingPeriodId}`, method: "POST", body: formData };
      },
      invalidatesTags: ["Budget"],
    }),
    // Not a query — a template file has no cache-relevant "data", it's downloaded once per click.
    downloadBudgetImportTemplate: builder.mutation({
      query: (accountingPeriodId) => ({
        url: `/api/finance/budgets/import-template?accountingPeriodId=${accountingPeriodId}`,
        method: "GET",
        responseHandler: (response) => response.blob(),
      }),
    }),
  }),
});

export const {
  useBudgetsQuery,
  useBudgetByIdQuery,
  useCreateBudgetMutation,
  useUpdateBudgetMutation,
  useDeleteBudgetMutation,
  useApproveBudgetMutation,
  useImportBudgetsMutation,
  useDownloadBudgetImportTemplateMutation,
  useBudgetControlRulesQuery,
  useCreateBudgetControlRuleMutation,
  useUpdateBudgetControlRuleMutation,
  useDeleteBudgetControlRuleMutation,
  useBudgetPositionQuery,
  useLazyBudgetPositionQuery,
  useBudgetOverridesQuery,
} = financeBudgetApi;
