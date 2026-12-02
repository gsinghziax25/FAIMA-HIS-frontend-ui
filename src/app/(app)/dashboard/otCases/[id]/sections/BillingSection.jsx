"use client";

import React from "react";
import { useT } from "@/lib/i18n/useT";
import BillingPanel from "@/components/billing/BillingPanel";
import ItemsUsedPanel from "@/components/billing/ItemsUsedPanel";
import { OTSectionCard as SectionCard } from "./OTFormControls";

// OT case billing: the consumables / implants used in the case (charged on use, stock
// deducted FEFO) and the case's pending charges, using the shared billing components
// (components/billing). Charges of the case itself AND of the OPD procedure it was
// requested from are listed together; invoicing is for billing roles only.
export const BillingSection = ({ otCase }) => {
  const tb = useT("billing");
  const contextIds = [otCase.id, otCase.opdProcedureId].filter(Boolean);
  return (
    <SectionCard title={tb("billingPanel.title")}>
      <div className="min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-xs md:p-5">
        <ItemsUsedPanel
          contextType="OTCase"
          contextId={otCase.id}
          patientId={otCase.patientId}
          procedureMasterId={otCase.procedureId}
          compact
        />
      </div>
      <div className="mt-6 min-w-0 rounded-xl border border-blue-100 bg-white p-4 shadow-xs md:p-5">
        <BillingPanel
          compact
          sources={["proc"]}
          patientId={otCase.patientId}
          patientName={otCase.patientName}
          contextIds={contextIds}
          title={tb("billingPanel.caseCharges")}
        />
      </div>
    </SectionCard>
  );
};
