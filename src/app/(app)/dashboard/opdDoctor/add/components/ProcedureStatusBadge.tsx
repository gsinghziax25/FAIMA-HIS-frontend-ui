import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/billing/currency";

// Procedure workflow helpers shared by the Doctor Station procedures tab.
//   Minor : Ordered -> InProgress -> Completed          (performed in the Doctor Station)
//   Major : Requested -> Scheduled -> InProgress -> Recovery -> Completed
//           (performed at the OT / Endoscopy station; Doctor Station only requests)
// Any status -> Cancelled. Values are the API's English strings; only labels are translated.

export const MAJOR_STEPS = [
  "Requested",
  "Scheduled",
  "InProgress",
  "Recovery",
  "Completed",
];

export const isMajorProcedure = (item: any) =>
  item?.procedureClass === "Major" || !!item?.stationType;

// Legacy rows have no status — treat them as Ordered.
export const normalizeStatus = (status?: string | null) => status || "Ordered";

const STATUS_STYLE: Record<string, string> = {
  Ordered: "bg-slate-100 text-slate-600",
  Requested: "bg-amber-50 text-amber-700 border border-amber-200",
  Scheduled: "bg-blue-50 text-blue-700 border border-blue-200",
  InProgress: "bg-indigo-50 text-indigo-700 border border-indigo-200",
  Recovery: "bg-purple-50 text-purple-700 border border-purple-200",
  Completed: "bg-green-50 text-green-700 border border-green-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
};

export function useProcedureWorkflowLabels() {
  const t: any = useT("opd");
  const statusLabel = (status?: string | null) => {
    const value = normalizeStatus(status);
    return t(`procWorkflow.status.${keySlug(value)}`, { defaultValue: value });
  };
  const stationLabel = (station?: string | null) =>
    station
      ? t(`procWorkflow.station.${keySlug(station)}`, { defaultValue: station })
      : "";
  return { t, statusLabel, stationLabel };
}

// Pre-service financial clearance (Oracle Health point-of-service hold): the procedure
// charge exists from the order, and the procedure cannot be started until it is billed
// (or an authorised user overrides). Driven by the API's clearanceState.
export const isPaymentHeld = (row: any) => {
  const status = normalizeStatus(row?.status);
  if (status === "Completed" || status === "Cancelled") return false;
  return (
    row?.clearanceState === "AwaitingPayment" ||
    row?.clearanceState === "InvoicedUnpaid" ||
    row?.clearanceState === "PriceMissing"
  );
};

// Compact billing indicator (read-only: billing staff bill the charge from the Lab
// Billing page, doctors never do). Driven by the chargeStatus / chargeAmount /
// chargePriceMissing / clearanceState fields on the procedure row.
function ProcedureBillingIndicator({ row }: { row: any }) {
  const { t } = useProcedureWorkflowLabels();
  const status: string | null | undefined = row?.chargeStatus;
  if (!status) return null;
  const open = normalizeStatus(row?.status) !== "Completed";

  let label: string;
  let style: string;
  let hint: string = t("procBilling.doctor.indicatorHint");
  if (open && row?.clearanceState === "AwaitingPayment") {
    label = t("procBilling.doctor.awaitingPayment", { amount: formatMoney(row?.chargeAmount) });
    style = "bg-red-50 text-red-700 border border-red-200";
    hint = t("procBilling.doctor.awaitingPaymentHint");
  } else if (open && row?.clearanceState === "InvoicedUnpaid") {
    label = t("procBilling.doctor.invoicedUnpaid", { amount: formatMoney(row?.chargeAmount) });
    style = "bg-red-50 text-red-700 border border-red-200";
    hint = t("procBilling.doctor.invoicedUnpaidHint");
  } else if (open && row?.clearanceState === "PriceMissing") {
    label = t("procBilling.doctor.holdNoPrice");
    style = "bg-red-50 text-red-700 border border-red-200";
    hint = t("procBilling.doctor.holdNoPriceHint");
  } else if (open && row?.clearanceState === "Overridden") {
    label = t("procBilling.doctor.holdOverridden");
    style = "bg-amber-50 text-amber-700 border border-amber-200";
    hint = row?.clearanceOverrideReason || t("procBilling.doctor.indicatorHint");
  } else if (status === "Billed" && row?.clearanceState === "Cleared") {
    label = t("procBilling.doctor.paid");
    style = "bg-green-50 text-green-700 border border-green-200";
  } else if (status === "Billed" && row?.clearanceState === "InvoicedUnpaid") {
    label = t("procBilling.doctor.billedUnpaid");
    style = "bg-amber-50 text-amber-700 border border-amber-200";
  } else if (status === "Billed") {
    label = t("procBilling.doctor.billed");
    style = "bg-green-50 text-green-700 border border-green-200";
  } else if (status === "Voided") {
    label = t("procBilling.doctor.voided");
    style = "bg-slate-100 text-slate-500 border border-slate-200";
  } else if (row?.chargePriceMissing) {
    label = t("procBilling.doctor.noPrice");
    style = "bg-amber-50 text-amber-700 border border-amber-200";
  } else {
    label = t("procBilling.doctor.unbilled", { amount: formatMoney(row?.chargeAmount) });
    style = "bg-sky-50 text-sky-700 border border-sky-200";
  }
  return (
    <span
      title={hint}
      className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${style}`}
    >
      <bdi>{label}</bdi>
    </span>
  );
}

// Estimated charge chip for the add dialog — informational only (from the master's
// price); the charge is created when the procedure is ordered and must be settled at
// billing before the procedure can start.
export function ProcedureChargeEstimate({ master }: { master: any }) {
  const { t } = useProcedureWorkflowLabels();
  if (!master) return null;
  const priced = master.price != null && Number(master.price) > 0;
  return (
    <div
      className={`rounded-md border px-3 py-2 text-sm ${
        priced
          ? "border-sky-200 bg-sky-50 text-sky-800"
          : "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {priced ? (
        <>
          {t("procBilling.doctor.estimatedCharge")} <bdi className="font-semibold">{formatMoney(master.price)}</bdi>
          <div className="mt-0.5 text-xs opacity-80">{t("procBilling.doctor.prepayNote")}</div>
        </>
      ) : (
        t("procBilling.doctor.priceNotSet")
      )}
    </div>
  );
}

// Status badge. Major rows also show the station name and a read-only progress
// strip (Requested -> Scheduled -> In progress -> Recovery -> Completed).
export function ProcedureStatusBadge({ row }: { row: any }) {
  const { t, statusLabel, stationLabel } = useProcedureWorkflowLabels();
  const status = normalizeStatus(row?.status);
  const major = isMajorProcedure(row);
  const stepIndex = MAJOR_STEPS.indexOf(status);

  return (
    <div className="flex flex-col items-start gap-1">
      <span
        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
          STATUS_STYLE[status] || STATUS_STYLE.Ordered
        }`}
      >
        {statusLabel(status)}
      </span>
      {major && (
        <>
          {row?.stationType && (
            <span className="text-[11px] text-slate-500">
              {t("procWorkflow.badge.station", {
                station: stationLabel(row.stationType),
              })}
            </span>
          )}
          {status !== "Cancelled" && (
            <ol
              className="flex items-center gap-1"
              aria-label={t("procWorkflow.badge.progress")}
            >
              {MAJOR_STEPS.map((step, i) => (
                <li
                  key={step}
                  title={statusLabel(step)}
                  className={`h-1.5 w-5 rounded-full ${
                    i <= stepIndex ? "bg-[#446986]" : "bg-slate-200"
                  }`}
                />
              ))}
            </ol>
          )}
        </>
      )}
      {status !== "Cancelled" && <ProcedureBillingIndicator row={row} />}
    </div>
  );
}

// Classification chip shown in the add dialog once a master is picked.
export function ProcedureClassChip({ master }: { master: any }) {
  const { t, stationLabel } = useProcedureWorkflowLabels();
  if (!master) return null;
  const major = isMajorProcedure(master);
  return (
    <div
      className={`rounded-md border px-3 py-2 text-sm ${
        major
          ? "border-amber-200 bg-amber-50 text-amber-800"
          : "border-green-200 bg-green-50 text-green-800"
      }`}
    >
      {major
        ? t("procWorkflow.chip.major", { station: stationLabel(master.stationType) })
        : t("procWorkflow.chip.minor")}
    </div>
  );
}

interface ProcedureRowActionsProps {
  row: any;
  busy?: boolean;
  onExecute: (row: any) => void;
  onComplete: (row: any) => void;
  onCancelRequest: (row: any) => void;
  onViewNote: (row: any) => void;
  // Billing roles may lift the pre-service payment hold (reason required, audited).
  canOverrideHold?: boolean;
  onOverrideHold?: (row: any) => void;
}

// Action cell. Minor: Execute -> Complete. Major: no Execute/Complete in the
// Doctor Station, only a read-only hint (+ cancel while still just Requested).
export function ProcedureRowActions({
  row,
  busy,
  onExecute,
  onComplete,
  onCancelRequest,
  onViewNote,
  canOverrideHold,
  onOverrideHold,
}: ProcedureRowActionsProps) {
  const { t, stationLabel } = useProcedureWorkflowLabels();
  const status = normalizeStatus(row?.status);
  const held = isPaymentHeld(row);
  const holdNote = held ? (
    <div className="flex flex-col items-start gap-0.5">
      <span className="text-xs font-medium text-red-600">{t("procBilling.doctor.holdNote")}</span>
      {canOverrideHold && onOverrideHold && (
        <button
          type="button"
          disabled={busy}
          onClick={() => onOverrideHold(row)}
          className="text-xs font-medium text-[#446986] hover:underline disabled:opacity-50"
        >
          {t("procBilling.doctor.overrideHold")}
        </button>
      )}
    </div>
  ) : null;

  if (status === "Completed") {
    return (
      <button
        type="button"
        onClick={() => onViewNote(row)}
        className="text-xs font-medium text-[#446986] hover:underline"
      >
        {t("procTab.actions.viewNote")}
      </button>
    );
  }
  if (status === "Cancelled") {
    return <span className="text-xs text-slate-400">-</span>;
  }

  if (isMajorProcedure(row)) {
    return (
      <div className="flex flex-col items-start gap-1">
        <span className="text-xs text-slate-500">
          {t("procWorkflow.actions.awaiting", {
            station: stationLabel(row.stationType),
          })}
        </span>
        {holdNote}
        {status === "Requested" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onCancelRequest(row)}
            className="text-xs font-medium text-red-600 hover:underline disabled:opacity-50"
          >
            {t("procTab.actions.cancelRequest")}
          </button>
        )}
      </div>
    );
  }

  if (status === "InProgress") {
    return (
      <div className="flex flex-col items-start gap-1">
        <Button type="button" variant="outline" disabled={held} onClick={() => onComplete(row)}>
          {t("procTab.actions.complete")}
        </Button>
        {holdNote}
      </div>
    );
  }
  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        variant="outline"
        disabled={busy || held}
        onClick={() => onExecute(row)}
      >
        {t("procTab.actions.execute")}
      </Button>
      {holdNote}
    </div>
  );
}
