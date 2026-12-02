"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  FiCalendar,
  FiClipboard,
  FiEdit3,
  FiPlus,
  FiUser,
} from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import {
  useGetConsultationsByAdmissionQuery,
  useCreateConsultationMutation,
} from "@/features/api/ipdConsultationApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";
import { Stethoscope } from "lucide-react";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

const textareaClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg h-28 outline-none transition focus:outline-none focus:ring-primary focus:ring-1";
// Small-caps style field caption on a note card; Arabic has no letter case.
const captionClass =
  "text-xs sm:text-sm font-semibold text-primary uppercase rtl:normal-case tracking-wide rtl:tracking-normal";

// ---------------------------------------------------------------------------
// Physician SOAP structure — the doctor-authored counterpart to the DAR
// nursing notes on ipdNursingNotes/page.jsx. Shared by the main entry form
// and the addendum dialog so the four fields/helper text can't drift.
// ---------------------------------------------------------------------------
const SoapFields = ({
  subjective,
  objective,
  assessment,
  plan,
  onSubjectiveChange,
  onObjectiveChange,
  onAssessmentChange,
  onPlanChange,
}) => {
  const t = useT("ipd");
  return (
    <div className="space-y-4 grid grid-cols-2 gap-4">
      <div>
        <label className="block font-medium mb-1 md:text-sm lg:text-base">
          {t("doctorNotes.soap.subjective")}
          <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-400 mb-2">
          {t("doctorNotes.soap.subjectiveHint")}
        </p>
        <textarea
          value={subjective}
          onChange={(e) => onSubjectiveChange(e.target.value)}
          className={textareaClass}
        />
      </div>
      <div>
        <label className="block font-medium mb-1 md:text-sm lg:text-base">
          {t("doctorNotes.soap.objective")}
          <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-400 mb-2">
          {t("doctorNotes.soap.objectiveHint")}
        </p>
        <textarea
          value={objective}
          onChange={(e) => onObjectiveChange(e.target.value)}
          className={textareaClass}
        />
      </div>
      <div>
        <label className="block font-medium mb-1 md:text-sm lg:text-base">
          {t("doctorNotes.soap.assessment")}
          <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-400 mb-2">
          {t("doctorNotes.soap.assessmentHint")}
        </p>
        <textarea
          value={assessment}
          onChange={(e) => onAssessmentChange(e.target.value)}
          className={textareaClass}
        />
      </div>
      <div>
        <label className="block font-medium mb-1 md:text-sm lg:text-base">
          {t("doctorNotes.soap.plan")}
          <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-400 mb-2">
          {t("doctorNotes.soap.planHint")}
        </p>
        <textarea
          value={plan}
          onChange={(e) => onPlanChange(e.target.value)}
          className={textareaClass}
        />
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Add Addendum dialog — submits a NEW note with isAddendum: true and
// amendedNoteId pointing at the note being corrected, same pattern as
// ipdNursingNotes/page.jsx's AddendumDialog.
// ---------------------------------------------------------------------------
const AddendumDialog = ({ open, onOpenChange, admissionId, targetNote }) => {
  const t = useT("ipd");
  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  const [createConsultation, { isLoading: submitting }] =
    useCreateConsultationMutation();

  React.useEffect(() => {
    if (open) {
      setSubjective("");
      setObjective("");
      setAssessment("");
      setPlan("");
    }
  }, [open]);

  const handleSubmit = async () => {
    if (
      !subjective.trim() ||
      !objective.trim() ||
      !assessment.trim() ||
      !plan.trim()
    ) {
      handleApiError(t("doctorNotes.validation.soap"));
      return;
    }
    const currentUser = getCurrentUser();
    if (!currentUser?.id) {
      handleApiError(t("doctorNotes.validation.user"));
      return;
    }

    const payload = buildCreatePayload({
      admissionId,
      subjective: subjective.trim(),
      objective: objective.trim(),
      assessment: assessment.trim(),
      plan: plan.trim(),
      authoredBy: currentUser.id,
      consultationDate: new Date().toISOString(),
      isAddendum: true,
      amendedNoteId: targetNote?.id,
    });

    try {
      await createConsultation(payload).unwrap();
      handleApiSuccess(t("doctorNotes.toast.addendumAdded"));
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-lg p-0 overflow-hidden z-100"
        showCloseButton
      >
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("doctorNotes.addendum.title")}
          </DialogTitle>
          {targetNote?.assessment && (
            <p className="text-sm text-white/80 mt-1 line-clamp-2">
              {t("doctorNotes.addendum.correcting", {
                text: targetNote.assessment,
              })}
            </p>
          )}
        </div>
        <div className="p-6 space-y-4">
          <SoapFields
            subjective={subjective}
            objective={objective}
            assessment={assessment}
            plan={plan}
            onSubjectiveChange={setSubjective}
            onObjectiveChange={setObjective}
            onAssessmentChange={setAssessment}
            onPlanChange={setPlan}
          />
        </div>
        <div className="border-t p-4 flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleSubmit}
            disabled={submitting}
          >
            {submitting ? t("common.saving") : t("doctorNotes.addendum.title")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// One note card in the reverse-chronological history list.
// ---------------------------------------------------------------------------
const NoteCard = ({ note, onAddendum }) => {
  const t = useT("ipd");
  return (
    <article className="rounded-xl border border-gray-200 bg-(--primary-light)/40 p-3 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h3 className="flex items-center gap-3 text-lg font-bold text-primary sm:text-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 shadow-sm">
              <FiClipboard
                aria-hidden="true"
                className="h-5 w-5 text-white-600"
              />
            </span>
            {t("doctorNotes.history")}
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-(--primary-light) px-3 py-1 text-xs font-semibold text-primary">
              {t("doctorNotes.physicianNote")}
            </span>
            {note?.isAddendum && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-white px-3 py-1 text-xs font-semibold text-primary">
                {t("doctorNotes.addendum.badge")}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-primary">
          <div className="flex items-center gap-2">
            <FiCalendar aria-hidden="true" className="h-4 w-4 shrink-0" />
            {UtcToLocal(note?.consultationDate)}
          </div>
          <div className="flex items-center gap-2 border-s border-primary/30 ps-4">
            <FiUser aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span className="break-all">
              {note?.authoredByName || note?.authoredBy || "-"}
            </span>
          </div>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-primary/10 bg-white shadow-sm">
        {note?.isAddendum &&
          (note?.amendedNoteSummary || note?.amendedNoteId) && (
            <div className="border-b border-primary/15 bg-(--primary-light) px-4 py-2.5 text-sm text-primary">
              <span className="font-semibold">
                {t("doctorNotes.addendum.to")}
              </span>{" "}
              <span className="break-words">
                {note.amendedNoteSummary || note.amendedNoteId}
              </span>
            </div>
          )}
        <div className="divide-y divide-primary/15 px-3 sm:px-4">
          {["subjective", "objective", "assessment", "plan"].map((field) => (
            <section key={field} className="py-3">
              <h4
                className={captionClass + " border-s-[3px] border-primary ps-3"}
              >
                {t("doctorNotes.soap." + field)}
              </h4>
              <p className="mt-1 ps-3.5 text-sm leading-relaxed whitespace-pre-wrap break-words text-gray-800">
                {note?.[field] || "-"}
              </p>
            </section>
          ))}
        </div>
        <div className="mx-3 flex justify-end border-t border-primary/15 py-3 sm:mx-4">
          <Button
            type="button"
            variant="danger"
            size="sm"
            onClick={() => onAddendum(note)}
          >
            <FiEdit3 className="h-4 w-4" /> {t("doctorNotes.addendum.title")}
          </Button>
        </div>
      </div>
    </article>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const IpdDoctorNotesPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const searchParams = useSearchParams();
  const admissionId = searchParams.get("admissionId");

  const { data: admissionResp } = useGetAdmissionByIdQuery(
    { id: admissionId },
    { skip: !admissionId }
  );
  const admission = admissionResp?.data;

  const { data: notesResp, isLoading: notesLoading } =
    useGetConsultationsByAdmissionQuery(admissionId, {
      skip: !admissionId,
    });
  const notes = useMemo(() => notesResp?.data ?? notesResp ?? [], [notesResp]);

  const [createConsultation, { isLoading: submitting }] =
    useCreateConsultationMutation();

  const [subjective, setSubjective] = useState("");
  const [objective, setObjective] = useState("");
  const [assessment, setAssessment] = useState("");
  const [plan, setPlan] = useState("");
  const [addendumTarget, setAddendumTarget] = useState(null);

  const handleSubmit = async () => {
    if (!admissionId) return;
    if (
      !subjective.trim() ||
      !objective.trim() ||
      !assessment.trim() ||
      !plan.trim()
    ) {
      handleApiError(t("doctorNotes.validation.soap"));
      return;
    }
    const currentUser = getCurrentUser();
    if (!currentUser?.id) {
      handleApiError(t("doctorNotes.validation.user"));
      return;
    }

    const payload = buildCreatePayload({
      admissionId,
      subjective: subjective.trim(),
      objective: objective.trim(),
      assessment: assessment.trim(),
      plan: plan.trim(),
      authoredBy: currentUser.id,
      consultationDate: new Date().toISOString(),
      isAddendum: false,
      amendedNoteId: null,
    });

    try {
      await createConsultation(payload).unwrap();
      handleApiSuccess(t("doctorNotes.toast.saved"));
      setSubjective("");
      setObjective("");
      setAssessment("");
      setPlan("");
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("doctorNotes.pickerTitle")}
        description={t("doctorNotes.pickerDescription")}
        onSelect={(admission) =>
          router.replace(
            `/dashboard/ipdDoctorNotes?admissionId=${admission.id}`
          )
        }
      />
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <div className="mb-6">
            <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-3">
              <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-blue-100 shadow-sm">
                <Stethoscope className="w-6 h-6 text-white-600" />
              </span>

              {t("doctorNotes.title")}
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/ipdDoctorNotes")}
          >
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
            {t("doctorNotes.exit")}
          </Button>
        </div>
        {admission && <InpatientPatientBanner admission={admission} />}
        {/* ── Entry form ─────────────────────────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {t("doctorNotes.newNote")}
          </h2>
          <SoapFields
            subjective={subjective}
            objective={objective}
            assessment={assessment}
            plan={plan}
            onSubjectiveChange={setSubjective}
            onObjectiveChange={setObjective}
            onAssessmentChange={setAssessment}
            onPlanChange={setPlan}
          />
          <div className="flex justify-end mt-6">
            <Button
              variant="danger"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <FiPlus className="w-5 h-5" />{" "}
              {submitting ? t("common.saving") : t("doctorNotes.saveNote")}
            </Button>
          </div>
        </div>
        {/* ── History ────────────────────────────────────────────────── */}
        <h2 className="sr-only">{t("doctorNotes.history")}</h2>
        {notesLoading ? (
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <TableSkeleton rows={4} columns={3} />
          </div>
        ) : notes.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-md p-10 text-center text-sm text-gray-500">
            {t("doctorNotes.empty")}
          </div>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <NoteCard
                key={note.id}
                note={note}
                onAddendum={setAddendumTarget}
              />
            ))}
          </div>
        )}
      </div>

      <AddendumDialog
        open={Boolean(addendumTarget)}
        onOpenChange={(open) => !open && setAddendumTarget(null)}
        admissionId={admissionId}
        targetNote={addendumTarget}
      />
    </>
  );
};

export default IpdDoctorNotesPage;
