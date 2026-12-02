import { opdWorkflowApi } from "./opdWorkflowApi";

// Items / consumables used in a procedure or case (HIS.OPDAPI `api/opd/item-usage/*`).
//
// Standard mirrored: Epic Supply Chain / OpTime supply charge capture and Oracle
// Health Materials Management "preference cards" — items are charged ON USE
// (documented consumption), the per-procedure default kit pre-fills the usage,
// bundled items are costed but not charged, stock is decremented with a ledger and
// reversed on correction. FHIR: Procedure.usedReference / SupplyDelivery / ChargeItem.
//
// Injected into opdWorkflowApi (same slice as procedureBillingApi), so the shared
// "ClinicalCharge" tag is invalidated here too: recording or reversing a usage
// creates/voids a Clinical_Charge. Slices OTHER than opdWorkflowApi (inventory,
// OT) do not see these tags — callers that also show their data refetch() explicitly.
export const itemUsageApi = opdWorkflowApi
  .enhanceEndpoints({ addTagTypes: ["ItemUsage", "ProcedureKit", "ClinicalCharge"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Default kit + optional add-ons of a procedure master. The rows are the
      // InventoryServiceItem mappings of the master's SubService (shared with the Service
      // Master consumable mapping). Each row:
      //   { id, itemId, itemCode, itemName, itemKind, unit, defaultQty, isBundled,
      //     itemRole ('Default'|'AddOn'), displayOrder, salePrice, isBillable, availableQty }
      getProcedureKit: builder.query({
        query: (procedureMasterId) => ({
          url: `/api/opd/item-usage/kit/${procedureMasterId}`,
          method: "GET",
        }),
        providesTags: (result, error, procedureMasterId) => [{ type: "ProcedureKit", id: procedureMasterId }],
      }),

      // Replace the kit (default items + add-ons) of a procedure master. The server creates
      // the procedure's billable SubService on first save if it does not have one yet.
      saveProcedureKit: builder.mutation({
        query: ({ procedureMasterId, items }) => ({
          url: `/api/opd/item-usage/kit/${procedureMasterId}`,
          method: "PUT",
          body: { items }, // [{ itemId, defaultQty, isBundled, itemRole, displayOrder }]
        }),
        invalidatesTags: (result, error, { procedureMasterId }) => [{ type: "ProcedureKit", id: procedureMasterId }],
      }),

      // Items recorded against one procedure / case.
      getItemUsage: builder.query({
        query: ({ contextType, contextId }) => ({
          url: `/api/opd/item-usage/usage?contextType=${encodeURIComponent(contextType)}&contextId=${encodeURIComponent(
            contextId
          )}`,
          method: "GET",
        }),
        providesTags: (result, error, { contextType, contextId }) => [
          { type: "ItemUsage", id: `${contextType}:${contextId}` },
          "ItemUsage",
        ],
      }),

      // Record consumption (stock deducted + charge created server-side).
      recordItemUsage: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/item-usage/usage",
          method: "POST",
          body: payload, // { contextType, contextId, items:[{ itemId, batchId?, storeId?, qty, billingMode? }], notes? }
        }),
        invalidatesTags: ["ItemUsage", "ClinicalCharge"],
      }),

      // Reverse a usage (stock restored, pending charge voided).
      reverseItemUsage: builder.mutation({
        query: ({ id, reason }) => ({
          url: `/api/opd/item-usage/usage/${id}/reverse`,
          method: "POST",
          body: { reason },
        }),
        invalidatesTags: ["ItemUsage", "ClinicalCharge"],
      }),

      // Picker source: active items with price and available stock.
      searchBillableItems: builder.query({
        query: ({ search, contextType } = {}) => {
          const params = new URLSearchParams();
          if (search?.trim()) params.set("search", search.trim());
          if (contextType) params.set("contextType", contextType);
          const qs = params.toString();
          return { url: `/api/opd/item-usage/available-items${qs ? `?${qs}` : ""}`, method: "GET" };
        },
      }),

      // Persist the chargemaster (SubServiceMaster) link onto the item master.
      linkItemSubService: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/item-usage/item/link-subservice",
          method: "POST",
          body: payload, // { itemId, subServiceId }
        }),
        invalidatesTags: ["ClinicalCharge"],
      }),
    }),
  });

export const {
  useGetProcedureKitQuery,
  useLazyGetProcedureKitQuery,
  useSaveProcedureKitMutation,
  useGetItemUsageQuery,
  useRecordItemUsageMutation,
  useReverseItemUsageMutation,
  useSearchBillableItemsQuery,
  useLinkItemSubServiceMutation,
} = itemUsageApi;
