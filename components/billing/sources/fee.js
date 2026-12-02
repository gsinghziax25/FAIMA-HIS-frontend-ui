import { useMemo } from "react";
import { useGetUnbilledProcedureChargesQuery } from "@/features/api/procedureBillingApi";
import { asList } from "../billingShared";
import { matchesEncounter } from "./helpers";
import { useOrderChargeBilling } from "./orderCharges";

// Registration and consultation fees as a billing source (investigation doc 4.1). Like every other
// source these are Clinical_Charge rows: the registration fee is created when a patient is
// registered (only if the billing desk has set a Registration fee rule), the consultation fee when
// the patient is checked in to an OPD visit (priced from the booked service, else the provider's
// consultation fee; skipped when the booking already produced a consultation invoice or the visit
// is a free follow-up). The billing desk bills them here; payments are collected on the invoice.
const FEE_SOURCES = ["Registration", "Consultation"];

const feeSource = {
  key: "fee",
  invoice: {
    serviceName: "CONSULTATION Service",
    serviceCode: "CON",
    invoiceTypeName: "OPD",
    remarks: "Registration and consultation fees",
    description: "Auto-created to bill registration and consultation fees.",
  },
  invoicePer: "run",
  // A waived fee is voided (reason required); a consultation without a fee on file can be repriced.
  capabilities: { reprice: true, void: true },
  successKey: "labBilling.success.fee",

  useUnbilled({ patientId, opVisitId, edVisitId, skip }) {
    const { data, refetch, isFetching } = useGetUnbilledProcedureChargesQuery(patientId, { skip });
    const items = useMemo(
      () =>
        asList(data)
          .filter((c) => FEE_SOURCES.includes(c.chargeSource))
          .map((c) => ({
            ...c,
            name: c.description,
            price: c.unitPrice,
            amount: Number(c.amount) || 0,
            billable: !c.priceMissing && Number(c.amount) > 0,
            isCharge: true,
            source: {
              sourceType: c.opVisitId ? "OPD" : "WalkIn",
              encounterId: c.opVisitId || null,
              sourceNumber: c.visitNumber || c.contextNumber || null,
            },
          }))
          .filter((i) => matchesEncounter(i, { opVisitId, edVisitId })),
      [data, opVisitId, edVisitId]
    );
    return { items, refetch, isFetching };
  },

  useActions() {
    const markCharges = useOrderChargeBilling();
    return {
      // Fees have no master row to persist the chargemaster link on; it is re-resolved by code.
      linkSubService: async () => {},
      markBilled: markCharges,
    };
  },

  toLines(chosen) {
    return chosen.map((c) => {
      const registration = c.chargeSource === "Registration";
      const key = registration ? "REG" : `CON-${c.masterId || "GEN"}`;
      const price = Number(c.unitPrice) || 0;
      return {
        id: c.id,
        masterKey: `fee:${key}`,
        subServiceId: c.subServiceId,
        subServiceCode: key.slice(0, 40),
        subServiceName: c.description,
        remarks: c.description,
        quantity: Number(c.quantity) || 1,
        unitPrice: price,
        amount: Number(c.amount) || price,
      };
    });
  },
};

export default feeSource;
