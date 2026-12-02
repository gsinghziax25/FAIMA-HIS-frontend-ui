"use client";

import React, { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import PatientNameDisplay from "@/components/reuseableComponents/PatientNameDisplay";
import { Button } from "@/components/ui/button";
import { FiEdit3, FiPlus } from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import TimeConvert from "@/components/helper/TimeConverter";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import {
  useGetEDConsultationsByVisitQuery,
  useCreateEDConsultationMutation,
} from "@/features/api/edApi";

const textareaClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg h-24 outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

// Same SOAP structure as ipdDoctorNotes/page.jsx's SoapFields — kept ED-local
// since this renders inside a modal rather than a full page.
const SoapFields = ({ subjective, objective, assessment, plan, onChange }) => {
  const t = useT("ed");
  return (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">
        {t("edConsult.soap.subjective")}<span className="text-red-500">*</span>
      </label>
      <textarea value={subjective} onChange={(e) => onChange("subjective", e.target.value)} className={textareaClass} />
    </div>
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">
        {t("edConsult.soap.objective")}<span className="text-red-500">*</span>
      </label>
      <textarea value={objective} onChange={(e) => onChange("objective", e.target.value)} className={textareaClass} />
    </div>
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">
        {t("edConsult.soap.assessment")}<span className="text-red-500">*</span>
      </label>
      <textarea value={assessment} onChange={(e) => onChange("assessment", e.target.value)} className={textareaClass} />
    </div>
    <div>
      <label className="block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-gray-500 mb-1">
        {t("edConsult.soap.plan")}<span className="text-red-500">*</span>
      </label>
      <textarea value={plan} onChange={(e) => onChange("plan", e.target.value)} className={textareaClass} />
    </div>
  </div>
  );
};

const NoteCard = ({ note, onAddendum }) => {
  const t = useT("ed");
  return (
  <div className="border border-gray-200 rounded-lg p-3 bg-white">
    <div className="flex items-start justify-between gap-3 flex-wrap">
      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap bg-sky-50 text-sky-700 border-sky-200">
          {t("edConsult.edNote")}
        </span>
        {note?.isAddendum && (
          <span className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap bg-purple-50 text-purple-700 border-purple-300">
            {t("edConsult.addendum")}
          </span>
        )}
      </div>
      <div className="text-end text-xs text-gray-400">
        <div>{TimeConvert({ utcDateTime: note?.consultationDate, showTime: true })}</div>
        <div>{note?.authoredByName || "-"}</div>
      </div>
    </div>

    {note?.isAddendum && note?.amendedNoteSummary && (
      <div className="mt-2 text-xs text-gray-500 bg-gray-50 border border-gray-200 rounded px-3 py-2">
        <span className="font-semibold text-gray-600">{t("edConsult.addendumTo")}</span> {note.amendedNoteSummary}
      </div>
    )}

    <div className="mt-2 space-y-2">
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">{t("edConsult.soap.subjective")}</p>
        <p className="text-sm text-gray-800 whitespace-pre-wrap">{note?.subjective || "-"}</p>
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">{t("edConsult.soap.objective")}</p>
        <p className="text-sm text-gray-800 whitespace-pre-wrap">{note?.objective || "-"}</p>
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">{t("edConsult.soap.assessment")}</p>
        <p className="text-sm text-gray-800 whitespace-pre-wrap">{note?.assessment || "-"}</p>
      </div>
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">{t("edConsult.soap.plan")}</p>
        <p className="text-sm text-gray-800 whitespace-pre-wrap">{note?.plan || "-"}</p>
      </div>
    </div>

    <div className="mt-2 flex justify-end">
      <button
        type="button"
        onClick={() => onAddendum(note)}
        className="cursor-pointer transition hover:scale-105 inline-flex items-center gap-1.5 text-xs font-semibold text-(--primary-red)"
      >
        <FiEdit3 className="w-3.5 h-3.5" /> {t("edConsult.addAddendum")}
      </button>
    </div>
  </div>
  );
};

const EMPTY_FORM = { subjective: "", objective: "", assessment: "", plan: "" };

const EDConsultationModal = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();

  const { data: notesResp, isLoading: notesLoading } = useGetEDConsultationsByVisitQuery(visit?.id, {
    skip: !visit?.id || !open,
  });
  const notes = useMemo(() => notesResp?.data ?? notesResp ?? [], [notesResp]);

  const [createConsultation, { isLoading: saving }] = useCreateEDConsultationMutation();
  const [form, setForm] = useState(EMPTY_FORM);
  const [addendumTarget, setAddendumTarget] = useState(null);
  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  React.useEffect(() => {
    if (open) {
      setForm(EMPTY_FORM);
      setAddendumTarget(null);
    }
  }, [open]);

  const handleSubmit = async () => {
    if (!form.subjective.trim() || !form.objective.trim() || !form.assessment.trim() || !form.plan.trim()) {
      handleApiError(t("edConsult.validation.soap"));
      return;
    }
    if (!currentUser?.id) {
      handleApiError(t("edConsult.validation.user"));
      return;
    }

    try {
      await createConsultation({
        edVisitId: visit.id,
        subjective: form.subjective.trim(),
        objective: form.objective.trim(),
        assessment: form.assessment.trim(),
        plan: form.plan.trim(),
        authoredBy: currentUser.id,
        consultationDate: new Date().toISOString(),
        isAddendum: !!addendumTarget,
        amendedNoteId: addendumTarget?.id ?? null,
      }).unwrap();
      handleApiSuccess(addendumTarget ? t("edConsult.toast.addendumAdded") : t("edConsult.toast.saved"));
      setForm(EMPTY_FORM);
      setAddendumTarget(null);
    } catch (error) {
      handleApiError(error?.data || error, t("edConsult.toast.failed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edConsult.title")}</DialogTitle>
          {visit?.patientName && (
            <PatientNameDisplay
              dark
              className="mt-1"
              nameClassName="text-sm text-white/80"
              name={`${visit.patientName} ${visit.patientMRN ? `(${visit.patientMRN})` : ""} · ${visit.visitNumber}`}
              nameArabic={visit.patientNameArabic}
            />
          )}
        </div>

        <div className="max-h-[75vh] overflow-y-auto p-6 space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-gray-800 mb-1">
              {addendumTarget ? t("edConsult.newAddendum") : t("edConsult.newNote")}
            </h3>
            {addendumTarget && (
              <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                {t("edConsult.correcting", { text: addendumTarget.assessment })}
                <button
                  type="button"
                  onClick={() => setAddendumTarget(null)}
                  className="ms-2 text-primary hover:underline"
                >
                  {t("common.cancel")}
                </button>
              </p>
            )}
            <SoapFields
              subjective={form.subjective}
              objective={form.objective}
              assessment={form.assessment}
              plan={form.plan}
              onChange={setField}
            />
            <div className="flex justify-end mt-3">
              <Button type="button" variant="danger" onClick={handleSubmit} disabled={saving}>
                <FiPlus className="w-4 h-4" /> {saving ? t("common.saving") : addendumTarget ? t("edConsult.addAddendum") : t("edConsult.saveNote")}
              </Button>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-800 mb-2">{t("edConsult.history")}</h3>
            {notesLoading ? (
              <p className="text-xs text-gray-400">{t("common.loading")}</p>
            ) : notes.length === 0 ? (
              <p className="text-sm text-gray-500 border border-gray-200 rounded-md p-6 text-center">
                {t("edConsult.empty")}
              </p>
            ) : (
              <div className="space-y-3">
                {notes.map((note) => (
                  <NoteCard key={note.id} note={note} onAddendum={setAddendumTarget} />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t p-4 flex justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EDConsultationModal;
