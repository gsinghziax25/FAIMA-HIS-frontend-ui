import { useMemo } from "react";
import {
  useGetUnbilledProcedureChargesQuery,
  useMarkChargesBilledMutation,
} from "@/features/api/procedureBillingApi";
import { asList } from "../billingShared";
import { matchesEncounter } from "./helpers";

// Lab and radiology orders are Clinical_Charge rows like every other billable event (one billing
// engine; Oracle Health Charge Services): the charge is created when the order is PLACED, the
// billing desk bills it, and the order screens hold the next step until it is paid. These helpers
// adapt that charge feed to the BillingPanel's source contract.
const encounterOf = (c) => ({
  sourceType: c.ipdAdmissionId ? "IPD" : c.edVisitId ? "ED" : c.opVisitId ? "OPD" : "WalkIn",
  encounterId: c.ipdAdmissionId || c.edVisitId || c.opVisitId || null,
  sourceNumber: c.ipdAdmissionNumber || c.visitNumber || null,
});

export function useOrderChargeFeed(chargeSource, { patientId, opVisitId, edVisitId, skip }) {
  const { data, refetch, isFetching } = useGetUnbilledProcedureChargesQuery(
    { patientId, chargeSource },
    { skip }
  );
  const items = useMemo(
    () =>
      asList(data)
        .map((c) => ({
          ...c,
          masterId: c.masterId,
          name: c.description,
          price: c.unitPrice,
          amount: Number(c.amount) || 0,
          // A charge without a price is never billable (it would put a 0.00 line on a legal invoice).
          billable: !c.priceMissing && Number(c.amount) > 0,
          isCharge: true,
          source: encounterOf(c),
        }))
        .filter((i) => matchesEncounter(i, { opVisitId, edVisitId })),
    [data, opVisitId, edVisitId]
  );
  return { items, refetch, isFetching };
}

export function useOrderChargeBilling() {
  const [markChargesBilled] = useMarkChargesBilledMutation();
  return async (entries) => {
    if (entries.length === 0) return;
    await markChargesBilled({
      items: entries.map((e) => ({
        chargeId: e.line.id,
        invoiceId: e.invoiceId,
        invoiceServiceId: e.invoiceServiceId,
      })),
    }).unwrap();
  };
}
