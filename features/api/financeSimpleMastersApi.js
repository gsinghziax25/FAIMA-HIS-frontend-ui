import { createApi } from "@reduxjs/toolkit/query/react";
import { baseQueryWithReauth } from "@/features/api/baseApi9";

// HIS.FinanceAPI — the "simple" Chart-of-Accounts reference masters (Cost Centre, Analysis
// Code, Sub-Ledger Type, Bank, VAT Master, TDS Master). Bundled into one slice since they're
// all part of the same masters domain area and share an identical CRUD shape — see
// R:\BitGallon\HIS_Server_Git\.claude\skills\finance-migration\references\frontend-integration.md
function masterEndpoints(builder, resourcePath, tagType, pluralTagType = `${tagType}s`) {
  return {
    [pluralTagType]: builder.query({
      query: () => ({ url: `/api/finance/${resourcePath}`, method: "GET" }),
      providesTags: [tagType],
    }),
    [`${tagType}ById`]: builder.query({
      query: (id) => ({ url: `/api/finance/${resourcePath}/${id}`, method: "GET" }),
      providesTags: [tagType],
    }),
    [`create${tagType}`]: builder.mutation({
      query: (payload) => ({ url: `/api/finance/${resourcePath}`, method: "POST", body: payload }),
      invalidatesTags: [tagType],
    }),
    [`update${tagType}`]: builder.mutation({
      query: ({ id, ...payload }) => ({ url: `/api/finance/${resourcePath}/${id}`, method: "PUT", body: payload }),
      invalidatesTags: [tagType],
    }),
    [`delete${tagType}`]: builder.mutation({
      query: (id) => ({ url: `/api/finance/${resourcePath}/${id}`, method: "DELETE" }),
      invalidatesTags: [tagType],
    }),
  };
}

export const financeSimpleMastersApi = createApi({
  reducerPath: "financeSimpleMastersApi",
  baseQuery: baseQueryWithReauth,
  tagTypes: ["CostCentre", "AnalysisCode", "CashAllocationCode", "SubLedgerType", "Bank", "VatMaster", "TdsMaster", "UnitOfMeasure", "AssetClass", "DimensionType", "DimensionValue"],
  endpoints: (builder) => ({
    ...masterEndpoints(builder, "cost-centres", "CostCentre"),
    ...masterEndpoints(builder, "analysis-codes", "AnalysisCode"),
    ...masterEndpoints(builder, "cash-allocation-codes", "CashAllocationCode"),
    ...masterEndpoints(builder, "sub-ledger-types", "SubLedgerType"),
    ...masterEndpoints(builder, "banks", "Bank"),
    ...masterEndpoints(builder, "vat-masters", "VatMaster"),
    ...masterEndpoints(builder, "tds-masters", "TdsMaster"),
    ...masterEndpoints(builder, "units-of-measure", "UnitOfMeasure"),
    ...masterEndpoints(builder, "asset-classes", "AssetClass", "AssetClasses"),
    ...masterEndpoints(builder, "dimension-types", "DimensionType", "DimensionTypes"),
    ...masterEndpoints(builder, "dimension-values", "DimensionValue", "DimensionValues"),
    // Overrides the generic no-arg query above so the DimensionValue master page can filter by
    // DimensionTypeId (a DimensionValue always belongs to exactly one DimensionType).
    dimensionValuesByType: builder.query({
      query: (dimensionTypeId) => ({
        url: "/api/finance/dimension-values",
        method: "GET",
        params: dimensionTypeId ? { dimensionTypeId } : undefined,
      }),
      providesTags: ["DimensionValue"],
    }),
  }),
});

export const {
  useCostCentresQuery,
  useCostCentreByIdQuery,
  useCreateCostCentreMutation,
  useUpdateCostCentreMutation,
  useDeleteCostCentreMutation,

  useAnalysisCodesQuery,
  useAnalysisCodeByIdQuery,
  useCreateAnalysisCodeMutation,
  useUpdateAnalysisCodeMutation,
  useDeleteAnalysisCodeMutation,

  useCashAllocationCodesQuery,
  useCashAllocationCodeByIdQuery,
  useCreateCashAllocationCodeMutation,
  useUpdateCashAllocationCodeMutation,
  useDeleteCashAllocationCodeMutation,

  useSubLedgerTypesQuery,
  useSubLedgerTypeByIdQuery,
  useCreateSubLedgerTypeMutation,
  useUpdateSubLedgerTypeMutation,
  useDeleteSubLedgerTypeMutation,

  useBanksQuery,
  useBankByIdQuery,
  useCreateBankMutation,
  useUpdateBankMutation,
  useDeleteBankMutation,

  useVatMastersQuery,
  useVatMasterByIdQuery,
  useCreateVatMasterMutation,
  useUpdateVatMasterMutation,
  useDeleteVatMasterMutation,

  useTdsMastersQuery,
  useTdsMasterByIdQuery,
  useCreateTdsMasterMutation,
  useUpdateTdsMasterMutation,
  useDeleteTdsMasterMutation,

  useUnitOfMeasuresQuery,
  useUnitOfMeasureByIdQuery,
  useCreateUnitOfMeasureMutation,
  useUpdateUnitOfMeasureMutation,
  useDeleteUnitOfMeasureMutation,

  useAssetClassesQuery,
  useAssetClassByIdQuery,
  useCreateAssetClassMutation,
  useUpdateAssetClassMutation,
  useDeleteAssetClassMutation,

  useDimensionTypesQuery,
  useDimensionTypeByIdQuery,
  useCreateDimensionTypeMutation,
  useUpdateDimensionTypeMutation,
  useDeleteDimensionTypeMutation,

  useDimensionValuesQuery,
  useDimensionValueByIdQuery,
  useCreateDimensionValueMutation,
  useUpdateDimensionValueMutation,
  useDeleteDimensionValueMutation,
  useDimensionValuesByTypeQuery,
} = financeSimpleMastersApi;
