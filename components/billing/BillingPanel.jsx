"use client";

import React, { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import { useRepriceChargesMutation, useVoidChargeMutation } from "@/features/api/procedureBillingApi";
import { usePatientByIdQuery } from "@/features/api/patientApi";
import { invoiceApi } from "@/features/api/invoiceApi";
import { useDispatch } from "react-redux";
import { handleApiError, handleApiSuccess, showWarning } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { formatMoney } from "@/lib/billing/currency";
import { labelClass, inputClass, asList, groupByEncounter, EncounterGroupHeader } from "./billingShared";
import ChargeRow from "./ChargeRow";
import MissingChargesPanel from "./MissingChargesPanel";
import useCanBill from "./useCanBill";
import InvoicePaymentsPanel from "./InvoicePaymentsPanel";
import { useInvoiceGenerator } from "./useInvoiceGenerator";
import { SOURCES, SOURCE_LIST, ALL_SOURCE_KEYS, useSourceFeeds } from "./sources";

const errorText = (error, fallback) =>
  error?.data || error?.error ? error : typeof error?.message === "string" && error.message ? error.message : fallback;

const EMPTY_SELECTION = Object.fromEntries(SOURCE_LIST.map((s) => [s.key, []]));

// THE reusable billing interface: the unbilled charges of one patient (optionally
// narrowed to one visit / procedure / case) grouped by encounter, with selection,
// totals, void / refresh-price and "Generate invoice" actions. It is module-agnostic
// and embeddable - the Lab Billing page, the Doctor Station procedures tab and the
// OT / Endoscopy case pages all render this same component.
//
// Standard mirrored: Epic Resolute / Oracle Health PFT charge review - charges
// captured at the point of care post to the patient's encounter account and are
// reviewed + billed by the billing desk, never by the clinician (so the panel is
// read-only unless the user holds a billing role).
//
// Props
//   patientId         (required) the patient
//   patientName?      payer name printed on the invoice (looked up when omitted)
//   appointmentId?    reserved for scoping by booking; invoices already link to the
//                     appointment each charge was captured under
//   opVisitId?        narrow every source to this OPD visit
//   edVisitId?        narrow every source to this ED visit
//   contextIds?       string[] - keep only charges of these procedures / cases
//                     (matches Clinical_Charge.contextId or sourceId)
//   sources?          ('lab'|'rad'|'proc')[]  default all; 'proc' = procedure + item charges
//   readOnly?         list charges + status only, no billing actions
//   compact?          dense variant for embedding in other screens
//   title?            heading shown above the panel
//   showMissingCharges? entity-wide "missing charges" worklist below the sections
//   canBill?          override the role check (the Lab Billing page is menu-gated, so
//                     it passes true); default derives from the signed-in user's role
//   onInvoiceCreated? (invoices: [{ sourceKey, invoiceId, appointmentId, lineCount }]) => void
function BillingPanelInner({
  patientId,
  patientName,
  opVisitId,
  edVisitId,
  contextIds,
  sources,
  readOnly = false,
  compact = false,
  title,
  showMissingCharges = false,
  canBill: canBillOverride,
  onInvoiceCreated,
}) {
  const tl = useT("lab");
  const tb = useT("billing");
  const dispatch = useDispatch();
  const roleCanBill = useCanBill();
  const canBill = !readOnly && (canBillOverride ?? roleCanBill);

  const activeKeys = useMemo(
    () => ALL_SOURCE_KEYS.filter((k) => !sources || sources.includes(k)),
    [sources]
  );
  const feeds = useSourceFeeds({ patientId, opVisitId, edVisitId, contextIds }, activeKeys);

  // Payer name for the invoice: explicit prop, else the patient master.
  const { data: patientRes } = usePatientByIdQuery(patientId, { skip: !patientId || !canBill || !!patientName });
  const fetched = patientRes?.data ?? patientRes;
  const resolvedPatientName =
    patientName ||
    feeds.proc?.items?.[0]?.patientName ||
    [fetched?.patientName, fetched?.patientMiddleName, fetched?.patientLastName].filter(Boolean).join(" ");
  const { generate } = useInvoiceGenerator({ patientId, patientName: resolvedPatientName, enabled: canBill });

  const [repriceCharges] = useRepriceChargesMutation();
  const [voidCharge, { isLoading: voiding }] = useVoidChargeMutation();

  const [selected, setSelected] = useState(EMPTY_SELECTION);
  const [generating, setGenerating] = useState(null); // source key | null
  const [repricingId, setRepricingId] = useState(null);
  const [voidTarget, setVoidTarget] = useState(null); // { item, sourceKey }
  const [voidReason, setVoidReason] = useState("");

  const toggleItem = (key, id) =>
    setSelected((prev) => ({
      ...prev,
      [key]: prev[key].includes(id) ? prev[key].filter((x) => x !== id) : [...prev[key], id],
    }));

  const toggleGroup = (key, billable, allSelected) =>
    setSelected((prev) => {
      const ids = billable.map((i) => i.id);
      const rest = prev[key].filter((id) => !ids.includes(id));
      return { ...prev, [key]: allSelected ? rest : [...rest, ...ids] };
    });

  const chosenFor = (key) => feeds[key].items.filter((i) => i.billable && selected[key].includes(i.id));

  const handleReprice = async (key, item) => {
    setRepricingId(item.id);
    try {
      const res = await repriceCharges({ chargeIds: [item.id] }).unwrap();
      const updated = asList(res).find((x) => x.id === item.id);
      if (updated?.priceMissing) showWarning(tl("labBilling.procedures.stillNoPrice"));
      else handleApiSuccess(tl("labBilling.procedures.repriced"));
      await feeds[key].refetch();
    } catch (error) {
      handleApiError(errorText(error, tl("labBilling.procedures.repriceFailed")));
    } finally {
      setRepricingId(null);
    }
  };

  const closeVoid = () => {
    if (voiding) return;
    setVoidTarget(null);
    setVoidReason("");
  };

  const handleVoid = async () => {
    const reason = voidReason.trim();
    if (!voidTarget || !reason) return;
    const { item, sourceKey } = voidTarget;
    try {
      await voidCharge({ chargeId: item.id, reason }).unwrap();
      setSelected((prev) => ({ ...prev, [sourceKey]: prev[sourceKey].filter((id) => id !== item.id) }));
      setVoidTarget(null);
      setVoidReason("");
      handleApiSuccess(tl("labBilling.procedures.voided"));
      await feeds[sourceKey].refetch();
    } catch (error) {
      handleApiError(errorText(error, tl("labBilling.procedures.voidFailed")));
    }
  };

  const handleGenerate = async (key) => {
    const source = SOURCES[key];
    const chosen = chosenFor(key);
    if (chosen.length === 0) return;
    setGenerating(key);
    try {
      const { invoices, unmatched } = await generate(key, chosen);
      handleApiSuccess(tl(source.successKey, source.successCounts ? { count: invoices.length } : undefined));
      if (unmatched > 0) showWarning(tl("labBilling.errors.notAllMatched", { count: unmatched }));
      // A new invoice is now collectable: refresh the invoices & payments list.
      dispatch(invoiceApi.util.invalidateTags(["InvoiceReceipt"]));
      onInvoiceCreated?.(invoices.map((inv) => ({ ...inv, sourceKey: key })));
    } catch (error) {
      handleApiError(errorText(error, tl("labBilling.errors.generateFailed")));
    } finally {
      // Whatever succeeded is already Billed server-side - always resync the list.
      setSelected((prev) => ({ ...prev, [key]: [] }));
      await feeds[key].refetch();
      setGenerating(null);
    }
  };

  const renderSource = (key) => {
    const source = SOURCES[key];
    const list = feeds[key].items;
    const chosen = chosenFor(key);
    const billableTotal = list.filter((i) => i.billable).reduce((sum, i) => sum + (Number(i.amount) || 0), 0);
    const chosenTotal = chosen.reduce((sum, i) => sum + (Number(i.amount) || 0), 0);

    return (
      <div key={key}>
        <div className="mb-2 flex items-center justify-between">
          <span className={labelClass}>{tl(`labBilling.unbilledCharges.${key}`)}</span>
          <span className="text-xs text-gray-400">{tl("labBilling.itemCount", { count: list.length })}</span>
        </div>

        {list.length === 0 ? (
          <p className="rounded-lg border border-dashed border-gray-200 p-6 text-center text-sm text-gray-400">
            {tl(`labBilling.empty.${key}`)}
          </p>
        ) : (
          <div className="space-y-3">
            {groupByEncounter(list).map((group) => {
              const billable = group.items.filter((i) => i.billable);
              const allSelected = billable.length > 0 && billable.every((i) => selected[key].includes(i.id));
              return (
                <div key={group.key} className="overflow-hidden rounded-lg border border-gray-200">
                  <EncounterGroupHeader
                    source={group.source}
                    count={group.items.length}
                    allSelected={allSelected}
                    disabled={billable.length === 0}
                    selectable={canBill}
                    compact={compact}
                    onToggle={() => toggleGroup(key, billable, allSelected)}
                  />
                  <div className="divide-y divide-gray-100">
                    {group.items.map((item) => (
                      <ChargeRow
                        key={item.id}
                        item={item}
                        source={source}
                        canBill={canBill}
                        readOnly={!canBill}
                        compact={compact}
                        selected={selected[key].includes(item.id)}
                        onToggle={() => toggleItem(key, item.id)}
                        repricing={repricingId === item.id}
                        onReprice={() => handleReprice(key, item)}
                        onVoid={() => setVoidTarget({ item, sourceKey: key })}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className={`flex items-center justify-between border-t border-gray-100 ${compact ? "mt-2 pt-2" : "mt-4 pt-4"}`}>
          <div>
            <p className="text-xs text-gray-500">
              {canBill ? tl(`labBilling.total.${key}`) : tb("billingPanel.pendingTotal")}
            </p>
            <p className={`${compact ? "text-base" : "text-lg"} font-semibold text-gray-800`}>
              <bdi>{formatMoney(canBill ? chosenTotal : billableTotal)}</bdi>
            </p>
          </div>
          {canBill && (
            <Button
              type="button"
              variant="danger"
              disabled={chosen.length === 0 || generating !== null}
              onClick={() => handleGenerate(key)}
            >
              {generating === key
                ? tl("labBilling.generating")
                : tl(`labBilling.generate.${key}`, { count: chosen.length })}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const anyCharges = activeKeys.some((k) => feeds[k].items.length > 0);
  // Embedded read-only views stay quiet when there is nothing to show.
  const quietEmpty = compact && !canBill;

  return (
    <div>
      {title && <h3 className={`${compact ? "mb-2 text-sm" : "mb-3 text-base"} font-semibold text-gray-800`}>{title}</h3>}

      {patientId && quietEmpty && !anyCharges ? (
        <p className="text-xs text-gray-400">{tb("billingPanel.noPending")}</p>
      ) : (
        patientId && (
          <div className={compact ? "space-y-4" : "space-y-8"}>
            {activeKeys.map((key, idx) => (
              <React.Fragment key={key}>
                {idx > 0 && !compact && <div className="border-t border-gray-200" />}
                {renderSource(key)}
              </React.Fragment>
            ))}
          </div>
        )
      )}

      {!canBill && !compact && patientId && (
        <p className="mt-3 text-xs text-gray-400">{tb("billingPanel.viewOnlyHint")}</p>
      )}

      {patientId && (
        <div className={compact ? "mt-4 border-t border-gray-100 pt-3" : "mt-8 border-t border-gray-200 pt-6"}>
          <InvoicePaymentsPanel patientId={patientId} canCollect={canBill} compact={compact} />
        </div>
      )}

      {showMissingCharges && <MissingChargesPanel canReprice={canBill} />}

      <Dialog open={!!voidTarget} onOpenChange={(open) => (open ? null : closeVoid())}>
        <DialogContent className="max-w-md p-6">
          <DialogHeader className="">
            <DialogTitle className="">{tl("labBilling.procedures.voidTitle")}</DialogTitle>
            <DialogDescription className="">
              {tl("labBilling.procedures.voidWarning", { name: voidTarget?.item?.description || "" })}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-1.5">
            <label className={labelClass}>
              {tl("labBilling.procedures.voidReason")} <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={voidReason}
              onChange={(e) => setVoidReason(e.target.value)}
              placeholder={tl("labBilling.procedures.voidReasonPlaceholder")}
              className={inputClass}
            />
            <span className="self-end text-[11px] text-gray-400">
              <bdi>{voidReason.length}/300</bdi>
            </span>
          </div>
          <DialogFooter className="">
            <Button type="button" variant="outline" onClick={closeVoid} disabled={voiding}>
              {tl("labBilling.procedures.keep")}
            </Button>
            <Button type="button" variant="danger" onClick={handleVoid} disabled={voiding || !voidReason.trim()}>
              {voiding ? tl("labBilling.procedures.voiding") : tl("labBilling.procedures.voidConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Keyed by patient so selection / dialogs reset when another patient is chosen.
export default function BillingPanel(props) {
  return <BillingPanelInner key={props.patientId || "none"} {...props} />;
}
