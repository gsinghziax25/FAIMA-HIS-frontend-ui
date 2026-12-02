"use client";

import React, { use, useState } from "react";
import { useRouter } from "next/navigation";
import { FiClipboard } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildUpdatePayload } from "@/utils/buildPayloadMeta";
import {
  useGetEndoscopyCaseByIdQuery,
  useUpdateEndoscopyCaseMutation,
  useRecordEndoscopyTimeOutMutation,
  useStartEndoscopyCaseMutation,
  useStartEndoscopyRecoveryMutation,
  useCompleteEndoscopyCaseMutation,
  useCancelEndoscopyCaseMutation,
} from "@/features/api/endoscopyApi";
import CaseSummaryCard from "../components/CaseSummaryCard";
import PreProcedureCard from "../components/PreProcedureCard";
import ProcedureDocumentationCard from "../components/ProcedureDocumentationCard";
import RecoveryCard from "../components/RecoveryCard";
import CaseBillingCard from "../components/CaseBillingCard";
import WorkflowStepper from "../components/WorkflowStepper";
import CompleteCaseDialog from "../components/CompleteCaseDialog";
import CancelCaseDialog from "../components/CancelCaseDialog";

const str = (v) => v ?? "";
const numOrNull = (v) => (v === "" || v == null || Number.isNaN(Number(v)) ? null : Number(v));

const toForm = (c) => ({
  endoscopistId: str(c.endoscopistId),
  roomName: str(c.roomName),
  assistantNotes: str(c.assistantNotes),
  consentVerified: !!c.consentVerified,
  npoConfirmed: !!c.npoConfirmed,
  allergiesChecked: !!c.allergiesChecked,
  anticoagulantReviewed: !!c.anticoagulantReviewed,
  sedation: str(c.sedation),
  sedationDrugs: str(c.sedationDrugs),
  scopeUsed: str(c.scopeUsed),
  bowelPrepScore: c.bowelPrepScore == null ? "" : String(c.bowelPrepScore),
  extentReached: str(c.extentReached),
  findings: str(c.findings),
  interventions: str(c.interventions),
  biopsyTaken: !!c.biopsyTaken,
  biopsyDetails: str(c.biopsyDetails),
  specimenSent: !!c.specimenSent,
  complications: str(c.complications),
  aldreteScore: c.aldreteScore == null ? "" : String(c.aldreteScore),
  recoveryNotes: str(c.recoveryNotes),
  dischargeAdvice: str(c.dischargeAdvice),
  followUpAdvice: str(c.followUpAdvice),
});

const toPayloadFields = (form) => ({
  endoscopistId: form.endoscopistId || null,
  roomName: form.roomName.trim() || null,
  assistantNotes: form.assistantNotes.trim() || null,
  consentVerified: form.consentVerified,
  npoConfirmed: form.npoConfirmed,
  allergiesChecked: form.allergiesChecked,
  anticoagulantReviewed: form.anticoagulantReviewed,
  sedation: form.sedation || null,
  sedationDrugs: form.sedationDrugs.trim() || null,
  scopeUsed: form.scopeUsed.trim() || null,
  bowelPrepScore: numOrNull(form.bowelPrepScore),
  extentReached: form.extentReached.trim() || null,
  findings: form.findings.trim() || null,
  interventions: form.interventions.trim() || null,
  biopsyTaken: form.biopsyTaken,
  biopsyDetails: form.biopsyDetails.trim() || null,
  specimenSent: form.specimenSent,
  complications: form.complications.trim() || null,
  aldreteScore: numOrNull(form.aldreteScore),
  recoveryNotes: form.recoveryNotes.trim() || null,
  dischargeAdvice: form.dischargeAdvice.trim() || null,
  followUpAdvice: form.followUpAdvice.trim() || null,
});

// Endoscopy procedure record. One document, top to bottom, like an endoscopy procedure report
// (Epic Cupid / GI Lab): case banner -> pre-procedure checklist + time-out -> procedure findings ->
// recovery & discharge. Fields unlock phase by phase; every transition saves the form first.
const CaseDocument = ({ endoCase }) => {
  const t = useT("opd");
  const router = useRouter();
  const c = endoCase;
  const [form, setForm] = useState(() => toForm(c));
  const [busy, setBusy] = useState(false);
  const [completeOpen, setCompleteOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const [updateCase] = useUpdateEndoscopyCaseMutation();
  const [recordTimeOut] = useRecordEndoscopyTimeOutMutation();
  const [startCase] = useStartEndoscopyCaseMutation();
  const [startRecovery] = useStartEndoscopyRecoveryMutation();
  const [completeCase] = useCompleteEndoscopyCaseMutation();
  const [cancelCase, { isLoading: cancelling }] = useCancelEndoscopyCaseMutation();

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const status = c.status;
  const isScheduled = status === "Scheduled";
  const isInProgress = status === "InProgress";
  const isRecovery = status === "Recovery";
  const isOpen = isScheduled || isInProgress || isRecovery;

  const canEditTeam = isScheduled || isInProgress;
  const canEditChecklist = isScheduled;
  const canEditSedation = isScheduled || isInProgress;
  const canEditDoc = isInProgress || isRecovery;
  const canEditRecovery = isRecovery;

  const save = () => updateCase(buildUpdatePayload({ ...c, ...toPayloadFields(form) })).unwrap();

  // Saves the form (when the case is still open) and then runs a lifecycle transition.
  const runStep = async (step, successKey) => {
    setBusy(true);
    try {
      if (isOpen) await save();
      await step();
      handleApiSuccess(t(successKey));
    } catch (error) {
      handleApiError(error?.data || error);
    } finally {
      setBusy(false);
    }
  };

  const handleSave = () => runStep(async () => {}, "endoscopy.detail.toast.saved");
  const handleTimeOut = () => runStep(() => recordTimeOut(c.id).unwrap(), "endoscopy.detail.toast.timeOutRecorded");
  const handleStart = () => runStep(() => startCase(c.id).unwrap(), "endoscopy.detail.toast.started");
  const handleRecovery = () => runStep(() => startRecovery(c.id).unwrap(), "endoscopy.detail.toast.recoveryStarted");
  const handleComplete = async (overrideReason) => {
    await runStep(
      () => completeCase({ id: c.id, overrideReason }).unwrap(),
      "endoscopy.detail.toast.completed"
    );
    setCompleteOpen(false);
  };
  const handleCancel = async (reason) => {
    try {
      await cancelCase({ id: c.id, reason }).unwrap();
      handleApiSuccess(t("endoscopy.list.toast.cancelled"));
      setCancelOpen(false);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const startReady = !!form.endoscopistId && form.consentVerified && c.timeOutDone;
  const recoveryReady = form.findings.trim().length > 0;

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap mb-6">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiClipboard className="w-5 h-5" /> {t("endoscopy.detail.title")} <bdi>{c.caseNumber}</bdi>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {c.patientName} — {c.procedureName}
          </p>
        </div>
        <Button variant="outline" onClick={() => router.push("/dashboard/endoscopyCases")}>
          <GiExitDoor className="w-5 h-5" /> {t("endoscopy.detail.exit")}
        </Button>
      </div>

      <WorkflowStepper status={status} />

      <CaseSummaryCard endoCase={c} />
      <PreProcedureCard
        endoCase={c}
        form={form}
        setField={setField}
        canEditChecklist={canEditChecklist}
        canEditTeam={canEditTeam}
        onTimeOut={handleTimeOut}
        busy={busy}
      />
      <ProcedureDocumentationCard
        endoCase={c}
        form={form}
        setField={setField}
        canEditSedation={canEditSedation}
        canEditDoc={canEditDoc}
      />
      <RecoveryCard endoCase={c} form={form} setField={setField} canEdit={canEditRecovery} />
      <CaseBillingCard endoCase={c} />

      {isOpen && (
        <div className="sticky bottom-0 -mx-4 md:-mx-6 px-4 md:px-6 py-3 bg-white border-t border-gray-300 flex flex-wrap items-center justify-end gap-2">
          {isScheduled && !startReady && (
            <span className="text-xs text-gray-500 me-auto">{t("endoscopy.detail.startBlocked")}</span>
          )}
          {isInProgress && !recoveryReady && (
            <span className="text-xs text-gray-500 me-auto">{t("endoscopy.detail.recoveryBlocked")}</span>
          )}
          {isScheduled && (
            <Button variant="dangerOutline" onClick={() => setCancelOpen(true)} disabled={busy}>
              {t("endoscopy.detail.cancelCase")}
            </Button>
          )}
          <Button variant="outline" onClick={handleSave} disabled={busy}>
            {t("endoscopy.detail.save")}
          </Button>
          {isScheduled && (
            <Button variant="danger" onClick={handleStart} disabled={busy || !startReady}>
              {t("endoscopy.detail.start")}
            </Button>
          )}
          {isInProgress && (
            <Button variant="danger" onClick={handleRecovery} disabled={busy || !recoveryReady}>
              {t("endoscopy.detail.moveToRecovery")}
            </Button>
          )}
          {isRecovery && (
            <Button variant="danger" onClick={() => setCompleteOpen(true)} disabled={busy}>
              {t("endoscopy.detail.complete")}
            </Button>
          )}
        </div>
      )}

      <CompleteCaseDialog
        open={completeOpen}
        onOpenChange={setCompleteOpen}
        aldreteScore={form.aldreteScore}
        onConfirm={handleComplete}
        submitting={busy}
      />
      <CancelCaseDialog
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        endoCase={c}
        onConfirm={handleCancel}
        submitting={cancelling}
      />
    </div>
  );
};

export default function EndoscopyCaseDetailPage({ params }) {
  const t = useT("opd");
  const { id } = use(params);
  const { data: caseResp, isLoading } = useGetEndoscopyCaseByIdQuery({ id }, { skip: !id });
  const endoCase = caseResp?.data;

  if (isLoading || !endoCase) {
    return <div className="p-4 md:p-6 mt-18 w-full text-sm text-gray-400">{t("endoscopy.common.loading")}</div>;
  }

  // Remount (fresh form from the server record) whenever a lifecycle step lands; plain saves keep the
  // in-progress form so the clinician never loses typing to a background refetch.
  return <CaseDocument key={`${endoCase.id}:${endoCase.status}:${endoCase.timeOutDone}`} endoCase={endoCase} />;
}
