import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — Finance reports. Query-only slice (reports have no CRUD mutations).
export const financeReportsApi = createApi({
  reducerPath: "financeReportsApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["TrialBalance", "Ledger", "BudgetVariance", "BalanceSheet", "ProfitLoss", "VatReturn", "DimensionGL"],
  endpoints: (builder) => ({
    trialBalance: builder.query({
      query: ({ asOfDate } = {}) => ({
        url: "/api/finance/reports/trial-balance",
        method: "GET",
        params: asOfDate ? { asOfDate } : undefined,
      }),
      providesTags: ["TrialBalance"],
    }),
    ledger: builder.query({
      query: ({ accountId, dateFrom, dateTill }) => ({
        url: "/api/finance/reports/ledger",
        method: "GET",
        params: { accountId, dateFrom, dateTill },
      }),
      providesTags: ["Ledger"],
    }),
    budgetVariance: builder.query({
      query: ({ accountId, accountingPeriodId }) => ({
        url: "/api/finance/reports/budget-variance",
        method: "GET",
        params: { accountId, accountingPeriodId },
      }),
      providesTags: ["BudgetVariance"],
    }),
    balanceSheet: builder.query({
      query: ({ asOfDate } = {}) => ({
        url: "/api/finance/reports/balance-sheet",
        method: "GET",
        params: asOfDate ? { asOfDate } : undefined,
      }),
      providesTags: ["BalanceSheet"],
    }),
    profitLoss: builder.query({
      query: ({ dateFrom, dateTill }) => ({
        url: "/api/finance/reports/profit-loss",
        method: "GET",
        params: { dateFrom, dateTill },
      }),
      providesTags: ["ProfitLoss"],
    }),
    vatReturn: builder.query({
      query: ({ dateFrom, dateTill }) => ({
        url: "/api/finance/reports/vat-return",
        method: "GET",
        params: { dateFrom, dateTill },
      }),
      providesTags: ["VatReturn"],
    }),
    dimensionGLByCostCentre: builder.query({
      query: ({ costCentreId, dateFrom, dateTill }) => ({
        url: "/api/finance/reports/dimension-gl/cost-centre",
        method: "GET",
        params: { costCentreId, dateFrom, dateTill },
      }),
      providesTags: ["DimensionGL"],
    }),
    dimensionGLByAnalysisCode: builder.query({
      query: ({ analysisCodeId, dateFrom, dateTill }) => ({
        url: "/api/finance/reports/dimension-gl/analysis-code",
        method: "GET",
        params: { analysisCodeId, dateFrom, dateTill },
      }),
      providesTags: ["DimensionGL"],
    }),
    dimensionGLByCashAllocation: builder.query({
      query: ({ cashAllocationCodeId, dateFrom, dateTill }) => ({
        url: "/api/finance/reports/dimension-gl/cash-allocation",
        method: "GET",
        params: { cashAllocationCodeId, dateFrom, dateTill },
      }),
      providesTags: ["DimensionGL"],
    }),
  }),
});

export const {
  useTrialBalanceQuery,
  useLazyTrialBalanceQuery,
  useLazyLedgerQuery,
  useLazyBudgetVarianceQuery,
  useLazyBalanceSheetQuery,
  useLazyProfitLossQuery,
  useLazyVatReturnQuery,
  useLazyDimensionGLByCostCentreQuery,
  useLazyDimensionGLByAnalysisCodeQuery,
  useLazyDimensionGLByCashAllocationQuery,
} = financeReportsApi;
