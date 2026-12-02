"use client";

import React, { useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import BillingPanel from "@/components/billing/BillingPanel";
import ItemsUsedPanel from "@/components/billing/ItemsUsedPanel";
import { SectionCard } from "@/src/app/(app)/dashboard/otCases/[id]/shared";

// Endoscopy case billing: items / consumables used (charged on use, stock deducted)
// and the case's pending charges, via the shared billing components. Collapsible so
// the procedure record stays compact; it opens by default once the procedure has
// started, which is when supplies are actually consumed.
const CaseBillingCard = ({ endoCase }) => {
  const tb = useT("billing");
  const started = ["InProgress", "Recovery", "Completed"].includes(endoCase.status);
  const [open, setOpen] = useState(started);
  const contextIds = [endoCase.id, endoCase.opdProcedureId].filter(Boolean);

  return (
    <SectionCard
      title={tb("billingPanel.title")}
      headerExtra={
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-1 text-sm font-medium text-[#446986] hover:underline"
        >
          {open ? tb("billingPanel.hide") : tb("billingPanel.show")}
          <FiChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
        </button>
      }
    >
      {open && (
        <>
          <ItemsUsedPanel
            contextType="EndoCase"
            contextId={endoCase.id}
            patientId={endoCase.patientId}
            readOnly={endoCase.status === "Cancelled"}
            compact
          />
          <div className="mt-6 border-t border-gray-200 pt-4">
            <BillingPanel
              compact
              sources={["proc"]}
              patientId={endoCase.patientId}
              patientName={endoCase.patientName}
              contextIds={contextIds}
              title={tb("billingPanel.caseCharges")}
            />
          </div>
        </>
      )}
    </SectionCard>
  );
};

export default CaseBillingCard;
