import { opdWorkflowApi } from "./opdWorkflowApi";

// Procedure charge capture + billing + chargemaster pricing (HIS.OPDAPI
// `api/opd/charges/*`).
//
// A Clinical_Charge row is created by the backend when an OPD procedure is
// completed (Epic/Oracle Health order-driven charge capture); billing staff bill
// the Pending charges from the Lab Billing page ("Procedures" source) and price
// the procedure masters in Diagnostic Pricing ("Procedures" tab).
//
// Injected into opdWorkflowApi (same base query / store registration as the other
// OPD workflow endpoints). RTK Query tag invalidation does not cross api slices,
// so callers that also show data from another slice still refetch() explicitly.
export const procedureBillingApi = opdWorkflowApi
  .enhanceEndpoints({ addTagTypes: ["ClinicalCharge", "ProcedurePricing", "FeeRule"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Pending charges for a patient (procedures, items used, OT/endoscopy cases),
      // newest first. `arg` is either the patientId string (all visits — the Lab
      // Billing page) or `{ patientId, opVisitId?, edVisitId?, chargeSource?, contextId? }`
      // to narrow it to one visit / source / procedure-or-case (embedded BillingPanel).
      getUnbilledProcedureCharges: builder.query({
        query: (arg) => {
          const { patientId, opVisitId, edVisitId, chargeSource, contextId } =
            typeof arg === "object" && arg !== null ? arg : { patientId: arg };
          const params = new URLSearchParams();
          if (opVisitId) params.set("opVisitId", opVisitId);
          if (edVisitId) params.set("edVisitId", edVisitId);
          if (chargeSource) params.set("chargeSource", chargeSource);
          if (contextId) params.set("contextId", contextId);
          const qs = params.toString();
          return {
            url: `/api/opd/charges/patient/${patientId}/unbilled${qs ? `?${qs}` : ""}`,
            method: "GET",
          };
        },
        providesTags: ["ClinicalCharge"],
      }),

      // Pending charges captured without a price (all patients of the entity).
      getMissingPriceCharges: builder.query({
        query: () => ({
          url: "/api/opd/charges/missing-price",
          method: "GET",
        }),
        providesTags: ["ClinicalCharge"],
      }),

      // Re-read the master price/CPT/sub-service for Pending charges.
      repriceCharges: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/charges/reprice",
          method: "POST",
          body: payload, // { chargeIds: [guid] }
        }),
        invalidatesTags: ["ClinicalCharge"],
      }),

      // Mark charges Billed once their InvoiceService lines exist.
      markChargesBilled: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/charges/mark-billed",
          method: "POST",
          body: payload, // { items: [{ chargeId, invoiceId, invoiceServiceId }] }
        }),
        invalidatesTags: ["ClinicalCharge"],
      }),

      // Billing policy: registration fee amount + follow-up free window.
      getFeeRules: builder.query({
        query: () => ({ url: "/api/opd/charges/fee-rules", method: "GET" }),
        providesTags: ["FeeRule"],
      }),
      saveFeeRule: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/charges/fee-rules",
          method: "PUT",
          body: payload, // { feeType: 'Registration'|'FollowUp', amount?, freeDays?, isActive }
        }),
        invalidatesTags: ["FeeRule"],
      }),

      // Lift the pre-service payment hold on ONE charge (lab order, radiology study, procedure ...).
      // Reason required; audited on the charge. Billing roles only (UI-enforced).
      overrideChargeClearance: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/charges/override-clearance",
          method: "POST",
          body: payload, // { chargeId, reason }
        }),
        invalidatesTags: ["ClinicalCharge"],
      }),

      // Void a Pending charge (reason required).
      voidCharge: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/charges/void",
          method: "POST",
          body: payload, // { chargeId, reason }
        }),
        invalidatesTags: ["ClinicalCharge"],
      }),

      // Persist the chargemaster (SubServiceMaster) link onto the procedure master.
      linkProcedureSubService: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/charges/link-subservice",
          method: "POST",
          body: payload, // { procedureMasterId, subServiceId }
        }),
      }),

      // Chargemaster rows (procedure masters) for the Diagnostic Pricing tab.
      getProcedurePricing: builder.query({
        query: ({ search } = {}) => ({
          url: `/api/opd/charges/procedure-pricing${
            search?.trim() ? `?search=${encodeURIComponent(search.trim())}` : ""
          }`,
          method: "GET",
        }),
        providesTags: ["ProcedurePricing"],
      }),

      bulkUpdateProcedurePricing: builder.mutation({
        query: (payload) => ({
          url: "/api/opd/charges/procedure-pricing/bulk",
          method: "POST",
          body: payload, // { items: [{ id, price, cptCode }] }
        }),
        invalidatesTags: ["ProcedurePricing", "ClinicalCharge"],
      }),
    }),
  });

export const {
  useGetUnbilledProcedureChargesQuery,
  useGetMissingPriceChargesQuery,
  useRepriceChargesMutation,
  useMarkChargesBilledMutation,
  useVoidChargeMutation,
  useOverrideChargeClearanceMutation,
  useGetFeeRulesQuery,
  useSaveFeeRuleMutation,
  useLinkProcedureSubServiceMutation,
  useGetProcedurePricingQuery,
  useBulkUpdateProcedurePricingMutation,
} = procedureBillingApi;
