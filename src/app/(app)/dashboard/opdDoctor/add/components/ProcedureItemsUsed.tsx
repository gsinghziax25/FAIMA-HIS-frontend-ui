import { useState } from "react";
import { FiPackage } from "react-icons/fi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/Dialog";
import BillingPanelJs from "@/components/billing/BillingPanel";
import ItemsUsedPanelJs from "@/components/billing/ItemsUsedPanel";
import { useT } from "@/lib/i18n/useT";
import { isMajorProcedure, normalizeStatus } from "./ProcedureStatusBadge";

// The common billing components are plain JS; type them loosely here.
const BillingPanel: any = BillingPanelJs;
const ItemsUsedPanel: any = ItemsUsedPanelJs;

// Items / consumables used in a procedure are recorded while it is in progress or
// after completion (supply charge capture on use). Major procedures are performed
// and documented at the OT / Endoscopy station, so their items are recorded on
// that case page, not here.
export const canRecordItems = (row: any) => {
  const status = normalizeStatus(row?.status);
  return !isMajorProcedure(row) && (status === "InProgress" || status === "Completed");
};

// "Items used" row action: opens the shared ItemsUsedPanel in a modal for this
// OPD procedure (context type OPDProcedure).
export function ProcedureItemsUsedAction({
  row,
  patientId,
}: {
  row: any;
  patientId: string;
}) {
  const t: any = useT("opd");
  const [open, setOpen] = useState(false);
  if (!canRecordItems(row)) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#446986] hover:underline"
      >
        <FiPackage className="h-3.5 w-3.5" />
        {t("procItems.action")}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto p-6">
          <DialogHeader className="">
            <DialogTitle className="">
              {t("procItems.title", { name: row.procedureName })}
            </DialogTitle>
            <DialogDescription className="">{t("procItems.description")}</DialogDescription>
          </DialogHeader>
          <ItemsUsedPanel
            contextType="OPDProcedure"
            contextId={row.id}
            patientId={patientId}
            procedureMasterId={row.procedureId}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}

// Read-only billing summary under the procedures table: the visit's pending
// procedure + item charges. Billing itself happens at the billing desk (Lab Billing).
export function ProcedureBillingSummary({
  patientId,
  opVisitId,
}: {
  patientId: string;
  opVisitId: string;
}) {
  const t: any = useT("opd");
  if (!patientId || !opVisitId) return null;
  return (
    <div className="mt-3 border-t border-gray-100 pt-3">
      <BillingPanel
        readOnly
        compact
        sources={["proc"]}
        patientId={patientId}
        opVisitId={opVisitId}
        title={t("procItems.billingTitle")}
      />
    </div>
  );
}
