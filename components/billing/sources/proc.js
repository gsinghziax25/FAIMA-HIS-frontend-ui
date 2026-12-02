import { useMemo } from "react";
import {
  useGetUnbilledProcedureChargesQuery,
  useMarkChargesBilledMutation,
  useLinkProcedureSubServiceMutation,
} from "@/features/api/procedureBillingApi";
import { useLinkItemSubServiceMutation } from "@/features/api/itemUsageApi";
import { asList } from "../billingShared";

// Procedures (and the items / consumables used in them) as the third billing source.
//
// Charges here are Clinical_Charge rows the backend captured when an OPD/ED
// procedure was COMPLETED, or when an item was recorded as used (Epic/Oracle Health
// order-driven + supply charge capture; FHIR Procedure.status=completed -> ChargeItem).
// Billing staff - not the doctor - bill them: tick, create the Invoice (type/format
// "Procedure"), one InvoiceService line per charge, then mark each charge Billed.
// Item charges are billed on the SAME "Procedure" invoice as procedure charges.
// Charges captured without a price are not billable; they must be priced under
// Diagnostic Pricing (procedures) / the item master (items) and refreshed.
const isItemCharge = (c) => c.chargeSource === "ItemUsage" && !!c.itemId;

const procSource = {
  key: "proc",
  invoice: {
    serviceName: "PROCEDURE Service",
    serviceCode: "PRC",
    invoiceTypeName: "Procedure",
    remarks: "Procedure charges",
    description: "Auto-created to bill procedures.",
    // Missing type/format gets its own, more specific message than generic config.
    formatMissingKey: "labBilling.errors.procFormatMissing",
  },
  // One invoice per OPD visit (appointment) so each invoice links to the visit it
  // was earned in; charges without an appointment share one invoice.
  invoicePer: "appointment",
  capabilities: { reprice: true, void: true },
  successKey: "labBilling.success.proc",
  successCounts: true,

  useUnbilled({ patientId, opVisitId, edVisitId, contextIds, skip }) {
    const hasFilter = !!(opVisitId || edVisitId);
    const arg = hasFilter ? { patientId, opVisitId, edVisitId } : patientId;
    const { data, refetch, isFetching } = useGetUnbilledProcedureChargesQuery(arg, { skip });
    const contextKey = (contextIds || []).filter(Boolean).join("|");
    const items = useMemo(() => {
      const ids = contextKey ? contextKey.split("|") : null;
      return (
        asList(data)
          // contextIds narrows to charges of specific procedures/cases (e.g. an OT case
          // and the OPD procedure it came from): match contextId or the source row id.
          // Lab / radiology / fee charges live in their own sections.
          .filter((c) => c.chargeSource === "OPDProcedure" || c.chargeSource === "ItemUsage")
          .filter((c) => !ids || ids.includes(c.contextId) || ids.includes(c.sourceId))
          .map((c) => ({
            ...c,
            name: c.description,
            price: c.unitPrice,
            amount: Number(c.amount) || 0,
            // A charge with no price (or priced at zero) is never billable - it would
            // put a 0.00 line on a legal invoice. It stays listed with a "No price" badge.
            billable: !c.priceMissing && Number(c.amount) > 0,
            isCharge: true,
            isItem: isItemCharge(c),
            source: {
              sourceType: c.edVisitId ? "ED" : c.opVisitId ? "OPD" : "WalkIn",
              encounterId: c.edVisitId || c.opVisitId || null,
              sourceNumber: c.visitNumber,
            },
          }))
      );
    }, [data, contextKey]);
    return { items, refetch, isFetching };
  },

  useActions() {
    const [markChargesBilled] = useMarkChargesBilledMutation();
    const [linkProcedureSubService] = useLinkProcedureSubServiceMutation();
    const [linkItemSubService] = useLinkItemSubServiceMutation();
    return {
      // Persist the chargemaster link onto the procedure master, or - for item
      // charges - onto the item master (sub-service code ITM-<itemId>).
      linkSubService: async (line, subServiceId) => {
        if (line.itemId) await linkItemSubService({ itemId: line.itemId, subServiceId }).unwrap();
        else if (line.procedureMasterId) {
          await linkProcedureSubService({ procedureMasterId: line.procedureMasterId, subServiceId }).unwrap();
        }
      },
      markBilled: async (entries) => {
        if (entries.length === 0) return;
        await markChargesBilled({
          items: entries.map((e) => ({
            chargeId: e.line.id,
            invoiceId: e.invoiceId,
            invoiceServiceId: e.invoiceServiceId,
          })),
        }).unwrap();
      },
    };
  },

  toLines(chosen) {
    return chosen.map((c) => {
      const item = isItemCharge(c);
      const key = item ? c.itemId : c.procedureId || c.id;
      return {
        id: c.id,
        itemId: item ? c.itemId : null,
        procedureMasterId: item ? null : c.procedureId || null,
        masterKey: `${item ? "item" : "proc"}:${key}`,
        subServiceId: c.subServiceId,
        subServiceCode: `${item ? "ITM" : "PRC"}-${key}`.slice(0, 40),
        subServiceName: c.description,
        remarks: c.modifier ? `${c.description} [${c.modifier}]` : c.description,
        quantity: Number(c.quantity) || 1,
        unitPrice: Number(c.unitPrice) || 0,
        amount: Number(c.amount) || 0,
        appointmentId: c.appointmentId,
      };
    });
  },
};

export default procSource;
