"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useGetProcedureMasterQuery } from "@/features/api/procedureApi";
import { useAddOPDConsentMutation } from "@/features/api/opdMasterApi";
import {
  useGetEDProceduresByVisitQuery,
  useCreateEDProcedureOrderMutation,
  useCompleteEDProcedureOrderMutation,
  useCancelEDProcedureOrderMutation,
} from "@/features/api/edApi";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
const PRIORITY_OPTIONS = ["Routine", "Urgent", "STAT"];

// Same CPT-coded bedside procedure catalog seeded into the shared
// OPD_ProcedureMaster table (ED_Procedures_v1.sql) — Category tag is how the
// ED order picker filters down to procedures relevant at the bedside,
// distinct from OT's elective surgical catalog.
const ED_CATEGORY = "Emergency Procedure";

const STATUS_STYLES = {
  Ordered: "bg-slate-100 text-slate-600",
  InProgress: "bg-amber-50 text-amber-700 border border-amber-200",
  Completed: "bg-green-50 text-green-700 border border-green-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const ProceduresPanel = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();
  const edVisitId = visit?.id;

  const { data: ordersResp, refetch } = useGetEDProceduresByVisitQuery(edVisitId, {
    skip: !edVisitId || !open,
    refetchOnMountOrArgChange: true,
  });
  const orders = ordersResp?.data ?? [];

  const { data: masterResp } = useGetProcedureMasterQuery({ pageNumber: 1, pageSize: 200 });
  const catalog = useMemo(
    () => (masterResp?.data ?? []).filter((p) => p.category === ED_CATEGORY),
    [masterResp]
  );

  const [createOrder, { isLoading: ordering }] = useCreateEDProcedureOrderMutation();
  const [completeOrder, { isLoading: completing }] = useCompleteEDProcedureOrderMutation();
  const [cancelOrder] = useCancelEDProcedureOrderMutation();
  const [addConsent] = useAddOPDConsentMutation();

  const [procedureId, setProcedureId] = useState("");
  const [priority, setPriority] = useState("Routine");
  const [indication, setIndication] = useState("");

  const [completingRow, setCompletingRow] = useState(null);
  const [consentGiven, setConsentGiven] = useState(false);
  const [witnessName, setWitnessName] = useState("");
  const [notes, setNotes] = useState("");
  const [complications, setComplications] = useState("None");

  const handleOrder = async () => {
    if (!procedureId) {
      handleApiError(t("edProc.validation.selectProcedure"));
      return;
    }
    if (!indication.trim()) {
      handleApiError(t("edProc.validation.indication"));
      return;
    }
    try {
      await createOrder({
        edVisitId,
        procedureId,
        orderedBy: currentUser?.id || null,
        orderDate: new Date().toISOString(),
        priority,
        indication,
        status: "Ordered",
      }).unwrap();
      handleApiSuccess(t("edProc.toast.ordered"));
      setProcedureId("");
      setIndication("");
      setPriority("Routine");
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edProc.toast.orderFailed"));
    }
  };

  const openComplete = (row) => {
    setCompletingRow(row);
    setConsentGiven(false);
    setWitnessName("");
    setNotes("");
    setComplications("None");
  };

  const handleComplete = async () => {
    if (!completingRow) return;
    if (completingRow.procedureRequiresConsent && !consentGiven) {
      handleApiError(t("edProc.validation.consent"));
      return;
    }
    try {
      if (completingRow.procedureRequiresConsent) {
        await addConsent({
          patientId: visit?.patientId,
          procedureId: completingRow.id,
          consentType: `Procedure: ${completingRow.procedureName}`,
          isConsented: true,
          consentedAt: new Date().toISOString(),
          witnessName: witnessName || null,
          entityId: currentUser?.selectedEntityId,
          tenantId: currentUser?.tenantId,
        }).unwrap();
      }
      await completeOrder({
        id: completingRow.id,
        performedBy: currentUser?.id,
        complications,
        notes,
        timeOutCompleted: true,
      }).unwrap();
      handleApiSuccess(t("edProc.toast.completed"));
      setCompletingRow(null);
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edProc.toast.completeFailed"));
    }
  };

  const handleCancel = async (row) => {
    const reason = window.prompt(t("edProc.cancelPrompt"));
    if (reason === null) return;
    try {
      await cancelOrder({ id: row.id, reason }).unwrap();
      handleApiSuccess(t("edProc.toast.cancelled"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edProc.toast.cancelFailed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edProc.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={`${visit.patientName} ${visit.patientMRN ? `(${visit.patientMRN})` : ""}`}
              nameArabic={visit.patientNameArabic}
            />
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          <div className="border border-gray-200 rounded-lg p-3.5 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500">{t("edProc.orderHeading")}</p>
            <select value={procedureId} onChange={(e) => setProcedureId(e.target.value)} className={inputClass}>
              <option value="">{t("edProc.selectProcedure")}</option>
              {catalog.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.code} — {p.name}
                  {p.requiresConsent ? ` ${t("edProc.consentRequiredSuffix")}` : ""}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <select value={priority} onChange={(e) => setPriority(e.target.value)} className={`${inputClass} max-w-[140px]`}>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {t(`edProc.priority.${keySlug(p)}`, { defaultValue: p })}
                  </option>
                ))}
              </select>
              <input
                value={indication}
                onChange={(e) => setIndication(e.target.value)}
                placeholder={t("edProc.indicationPlaceholder")}
                className={inputClass}
              />
            </div>
            <div className="flex justify-end">
              <Button type="button" variant="danger" onClick={handleOrder} disabled={ordering}>
                {ordering ? t("edProc.ordering") : t("edProc.orderButton")}
              </Button>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-2">{t("edProc.orderedSoFar")}</p>
            {orders.length === 0 ? (
              <p className="text-sm text-gray-400">{t("edProc.empty")}</p>
            ) : (
              <div className="space-y-2">
                {orders.map((row) => (
                  <div key={row.id} className="border border-gray-200 rounded-lg px-3.5 py-2.5 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-sm font-medium text-gray-800">{row.procedureName}</span>
                        {row.procedureCode && (
                          <span className="ms-2 text-[10px] font-mono text-blue-600 bg-blue-50 rounded px-1.5 py-0.5">
                            {row.procedureCode}
                          </span>
                        )}
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[row.status] || STATUS_STYLES.Ordered}`}>
                        {t(`edProc.status.${keySlug(row.status)}`, { defaultValue: row.status })}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {t(`edProc.priority.${keySlug(row.priority)}`, { defaultValue: row.priority })} · {row.indication}
                    </p>
                    {row.status === "Completed" && (
                      <p className="text-xs text-gray-500">
                        {t("edProc.performedBy", { name: row.performedByName || "-" })} · {t("edProc.complicationsInline", { value: row.complications || t("edProc.none") })}
                      </p>
                    )}
                    {row.status === "Cancelled" && row.cancellationReason && (
                      <p className="text-xs text-red-500">{t("edProc.cancelledReason", { reason: row.cancellationReason })}</p>
                    )}
                    {(row.status === "Ordered" || row.status === "InProgress") && (
                      <div className="flex items-center gap-3 pt-1">
                        <button type="button" onClick={() => openComplete(row)} className="text-xs font-semibold text-primary hover:underline">
                          {t("edProc.markCompleted")}
                        </button>
                        <button type="button" onClick={() => handleCancel(row)} className="text-xs font-semibold text-red-500 hover:underline">
                          {t("common.cancel")}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {completingRow && (
            <div className="rounded-lg border border-primary/30 bg-primary/5 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">{t("edProc.completeTitle", { name: completingRow.procedureName })}</p>
                <button type="button" onClick={() => setCompletingRow(null)} className="text-xs text-gray-400 hover:text-gray-600">
                  {t("common.close")}
                </button>
              </div>

              {completingRow.procedureRequiresConsent && (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-2.5 space-y-2">
                  <p className="text-xs font-semibold text-amber-800">
                    {t("edProc.consentNotice")}
                  </p>
                  <label className="flex items-center gap-2 text-sm text-gray-700">
                    <input type="checkbox" checked={consentGiven} onChange={(e) => setConsentGiven(e.target.checked)} />
                    {t("edProc.consentObtained")}
                  </label>
                  <input
                    value={witnessName}
                    onChange={(e) => setWitnessName(e.target.value)}
                    placeholder={t("edProc.witnessPlaceholder")}
                    className={inputClass}
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("edProc.procedureNotes")}</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className={`${inputClass} min-h-16`} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">{t("edProc.complications")}</label>
                <input value={complications} onChange={(e) => setComplications(e.target.value)} className={inputClass} />
              </div>

              <div className="flex justify-end">
                <Button type="button" variant="danger" onClick={handleComplete} disabled={completing}>
                  {completing ? t("common.saving") : t("edProc.markCompleted")}
                </Button>
              </div>
            </div>
          )}
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProceduresPanel;
