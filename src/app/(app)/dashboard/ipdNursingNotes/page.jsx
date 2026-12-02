"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Select from "@/components/ui/Select";
import {
  FiCalendar,
  FiClipboard,
  FiEdit3,
  FiPlus,
  FiUser,
} from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import TimeConvert from "@/components/helper/TimeConverter";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload, getCurrentUser } from "@/utils/buildPayloadMeta";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import {
  useGetClinicalNotesByAdmissionQuery,
  useCreateClinicalNoteMutation,
} from "@/features/api/ipdNotesIoApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";

const NOTE_TYPES = [
  "Progress Note",
  "Shift Assessment",
  "Incident Note",
  "General",
];

const noteTypeLabel = (t, value) =>
  t(`nursingNotes.noteType.${keySlug(value)}`, { defaultValue: value });

const textareaClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg h-28 outline-none transition focus:outline-none focus:ring-primary focus:ring-1";
// Small-caps style field caption on a note card; Arabic has no letter case.
const captionClass =
  "text-xs sm:text-sm font-semibold text-primary uppercase rtl:normal-case tracking-wide rtl:tracking-normal";

const NoteTypeBadge = ({ type }) => {
  const t = useT("ipd");
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-(--primary-light) px-3 py-1 text-xs font-semibold text-primary">
      {noteTypeLabel(t, type || "General")}
    </span>
  );
};

const DarFields = ({
  dataText,
  actionText,
  responseText,
  onDataTextChange,
  onActionTextChange,
  onResponseTextChange,
  errors = {},
  onBlur,
}) => {
  const t = useT("ipd");
  return (
    <div className="space-y-4 grid grid-cols-2 gap-4">
      <div>
        <label className="block font-medium mb-1 md:text-sm lg:text-base">
          {t("nursingNotes.dar.data")}
          <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-400 mb-2">
          {t("nursingNotes.dar.dataHint")}
        </p>
        {/* <textarea
          value={dataText}
          onChange={(e) => onDataTextChange(e.target.value)}
          className={textareaClass}
        /> */}
        <textarea
          value={dataText}
          onChange={(e) => onDataTextChange(e.target.value)}
          onBlur={() => onBlur?.("dataText")}
          className={`${textareaClass} ${
            errors.dataText ? "border-red-500 focus:ring-red-500" : ""
          }`}
        />

        {errors.dataText && (
          <p className="text-xs text-red-500 mt-1">{errors.dataText}</p>
        )}
      </div>
      <div>
        <label className="block font-medium mb-1 md:text-sm lg:text-base">
          {t("nursingNotes.dar.action")}
          <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-400 mb-2">
          {t("nursingNotes.dar.actionHint")}
        </p>
        <textarea
          value={actionText}
          onChange={(e) => onActionTextChange(e.target.value)}
          onBlur={() => onBlur?.("actionText")}
          className={`${textareaClass} ${
            errors.actionText ? "border-red-500 focus:ring-red-500" : ""
          }`}
        />

        {errors.actionText && (
          <p className="text-xs text-red-500 mt-1">{errors.actionText}</p>
        )}
      </div>
      <div>
        <label className="block font-medium mb-1 md:text-sm lg:text-base">
          {t("nursingNotes.dar.response")}
          <span className="text-red-500">*</span>
        </label>
        <p className="text-xs text-gray-400 mb-2">
          {t("nursingNotes.dar.responseHint")}
        </p>
        {/* <textarea
          value={responseText}
          onChange={(e) => onResponseTextChange(e.target.value)}
          className={textareaClass}
        /> */}
        <textarea
          value={responseText}
          onChange={(e) => onResponseTextChange(e.target.value)}
          onBlur={() => onBlur?.("responseText")}
          className={`${textareaClass} ${
            errors.responseText ? "border-red-500 focus:ring-red-500" : ""
          }`}
        />

        {errors.responseText && (
          <p className="text-xs text-red-500 mt-1">{errors.responseText}</p>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Add Addendum dialog — submits a NEW note with isAddendum: true and
// amendedNoteId pointing at the note being corrected. Reuses the same
// NoteType + DarFields shape as the main entry form.
// ---------------------------------------------------------------------------
const AddendumDialog = ({ open, onOpenChange, admissionId, targetNote }) => {
  const t = useT("ipd");
  const [noteType, setNoteType] = useState(NOTE_TYPES[0]);
  const [dataText, setDataText] = useState("");
  const [actionText, setActionText] = useState("");
  const [responseText, setResponseText] = useState("");
  const [errors, setErrors] = useState({
    dataText: "",
    actionText: "",
    responseText: "",
  });

  const [createClinicalNote, { isLoading: submitting }] =
    useCreateClinicalNoteMutation();

  React.useEffect(() => {
    if (open) {
      setNoteType(targetNote?.noteType || NOTE_TYPES[0]);
      setDataText("");
      setActionText("");
      setResponseText("");
    }
  }, [open, targetNote]);

  React.useEffect(() => {
    if (open) {
      setNoteType(targetNote?.noteType || NOTE_TYPES[0]);
      setDataText("");
      setActionText("");
      setResponseText("");

      setErrors({
        dataText: "",
        actionText: "",
        responseText: "",
      });
    }
  }, [open, targetNote]);

  // const handleSubmit = async () => {
  //   if (!dataText.trim() || !actionText.trim() || !responseText.trim()) {
  //     handleApiError(t("nursingNotes.validation.dar"));
  //     return;
  //   }
  //   const currentUser = getCurrentUser();
  //   if (!currentUser?.id) {
  //     handleApiError(t("nursingNotes.validation.user"));
  //     return;
  //   }

  //   const payload = buildCreatePayload({
  //     admissionId,
  //     noteType,
  //     dataText: dataText.trim(),
  //     actionText: actionText.trim(),
  //     responseText: responseText.trim(),
  //     authoredBy: currentUser.id,
  //     noteDateTime: new Date().toISOString(),
  //     isAddendum: true,
  //     amendedNoteId: targetNote?.id,
  //   });

  //   try {
  //     await createClinicalNote(payload).unwrap();
  //     handleApiSuccess(t("nursingNotes.toast.addendumAdded"));
  //     onOpenChange(false);
  //   } catch (error) {
  //     handleApiError(error?.data || error);
  //   }
  // };

  const handleSubmit = async () => {
    const newErrors = {
      dataText: !dataText.trim()
        ? t("nursingNotes.validation.dataRequired")
        : "",
      actionText: !actionText.trim()
        ? t("nursingNotes.validation.actionRequired")
        : "",
      responseText: !responseText.trim()
        ? t("nursingNotes.validation.responseRequired")
        : "",
    };

    setErrors(newErrors);

    // Stop submission if any field is empty
    if (Object.values(newErrors).some(Boolean)) {
      return;
    }

    const currentUser = getCurrentUser();

    if (!currentUser?.id) {
      handleApiError(t("nursingNotes.validation.user"));
      return;
    }

    const payload = buildCreatePayload({
      admissionId,
      noteType,
      dataText: dataText.trim(),
      actionText: actionText.trim(),
      responseText: responseText.trim(),
      authoredBy: currentUser.id,
      noteDateTime: new Date().toISOString(),
      isAddendum: true,
      amendedNoteId: targetNote?.id,
    });

    try {
      await createClinicalNote(payload).unwrap();
      handleApiSuccess(t("nursingNotes.toast.addendumAdded"));
      onOpenChange(false);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleFieldChange = (field, value, setter) => {
    setter(value);

    if (value.trim()) {
      setErrors((prev) => ({
        ...prev,
        [field]: "",
      }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-4xl p-0 overflow-hidden z-100"
        showCloseButton
      >
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("nursingNotes.addendum.title")}
          </DialogTitle>
          {targetNote?.dataText && (
            <p className="text-sm text-white/80 mt-1 line-clamp-2">
              {t("nursingNotes.addendum.correcting", {
                text: targetNote.dataText,
              })}
            </p>
          )}
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("nursingNotes.noteTypeLabel")}
              <span className="text-red-500">*</span>
            </label>
            <Select
                value={noteType}
                onChange={setNoteType}
                options={NOTE_TYPES.map((typeOpt) => ({
                  label: noteTypeLabel(t, typeOpt),
                  value: typeOpt,
                }))}
                searchable={false}
              />
          </div>
          {/* <DarFields
            dataText={dataText}
            actionText={actionText}
            responseText={responseText}
            onDataTextChange={setDataText}
            onActionTextChange={setActionText}
            onResponseTextChange={setResponseText}
          /> */}
          <DarFields
            dataText={dataText}
            actionText={actionText}
            responseText={responseText}
            onDataTextChange={(value) =>
              handleFieldChange("dataText", value, setDataText)
            }
            onActionTextChange={(value) =>
              handleFieldChange("actionText", value, setActionText)
            }
            onResponseTextChange={(value) =>
              handleFieldChange("responseText", value, setResponseText)
            }
            errors={errors}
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
            {submitting ? t("common.saving") : t("nursingNotes.addendum.title")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const NoteCard = ({ note, onAddendum }) => {
  const t = useT("ipd");
  return (
    <article className="rounded-xl border border-gray-200 bg-(--primary-light)/40 p-3 shadow-sm sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <h3 className="flex items-center gap-3 text-lg font-bold text-primary sm:text-xl">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 shadow-sm">
              <FiClipboard aria-hidden="true" className="h-5 w-5" />
            </span>
            {t("nursingNotes.history")}
          </h3>
          <div className="flex flex-wrap items-center gap-2 mt-4">
            <NoteTypeBadge type={note?.noteType} />
            {note?.isAddendum && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-white px-3 py-1 text-xs font-semibold text-primary">
                {t("nursingNotes.addendum.badge")}
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-primary">
          <div className="flex items-center gap-2">
            <FiCalendar aria-hidden="true" className="h-4 w-4 shrink-0" />
            {TimeConvert({ utcDateTime: note?.noteDateTime, showTime: true })}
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
                {t("nursingNotes.addendum.to")}
              </span>{" "}
              <span className="break-words">
                {note.amendedNoteSummary || note.amendedNoteId}
              </span>
            </div>
          )}

        <div className="divide-y divide-primary/15 px-3 sm:px-4">
          {["data", "action", "response"].map((field) => (
            <section key={field} className="py-3">
              <h4
                className={captionClass + " border-s-[3px] border-primary ps-3"}
              >
                {t("nursingNotes.dar." + field)}
              </h4>
              <p className="mt-1 ps-3.5 text-sm leading-relaxed whitespace-pre-wrap break-words text-gray-800">
                {note?.[`${field}Text`] || "-"}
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
            <FiEdit3 className="w-4 h-4" /> {t("nursingNotes.addendum.title")}
          </Button>
        </div>
      </div>
    </article>
  );
};

const IpdNursingNotesPage = () => {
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
    useGetClinicalNotesByAdmissionQuery(admissionId, { skip: !admissionId });
  const notes = useMemo(() => notesResp?.data ?? notesResp ?? [], [notesResp]);

  const [createClinicalNote, { isLoading: submitting }] =
    useCreateClinicalNoteMutation();

  const [noteType, setNoteType] = useState(NOTE_TYPES[0]);
  const [dataText, setDataText] = useState("");
  const [actionText, setActionText] = useState("");
  const [responseText, setResponseText] = useState("");
  const [addendumTarget, setAddendumTarget] = useState(null);

  const handleSubmit = async () => {
    if (!admissionId) return;
    if (!dataText.trim() || !actionText.trim() || !responseText.trim()) {
      handleApiError(t("nursingNotes.validation.dar"));
      return;
    }
    const currentUser = getCurrentUser();
    if (!currentUser?.id) {
      handleApiError(t("nursingNotes.validation.user"));
      return;
    }

    const payload = buildCreatePayload({
      admissionId,
      noteType,
      dataText: dataText.trim(),
      actionText: actionText.trim(),
      responseText: responseText.trim(),
      authoredBy: currentUser.id,
      noteDateTime: new Date().toISOString(),
      isAddendum: false,
      amendedNoteId: null,
    });

    try {
      await createClinicalNote(payload).unwrap();
      handleApiSuccess(t("nursingNotes.toast.saved"));
      setDataText("");
      setActionText("");
      setResponseText("");
      setNoteType(NOTE_TYPES[0]);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("nursingNotes.pickerTitle")}
        description={t("nursingNotes.pickerDescription")}
        onSelect={(admission) =>
          router.replace(
            `/dashboard/ipdNursingNotes?admissionId=${admission.id}`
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
            <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
              <FiEdit3 className="w-5 h-5" /> {t("nursingNotes.title")}
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/ipdNursingNotes")}
          >
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" />{" "}
            {t("nursingNotes.exit")}
          </Button>
        </div>

        {admission && <InpatientPatientBanner admission={admission} />}

        {/* ── Entry form ─────────────────────────────────────────────── */}
        <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {t("nursingNotes.newNote")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("nursingNotes.noteTypeLabel")}
                <span className="text-red-500">*</span>
              </label>
              <Select
                value={noteType}
                onChange={setNoteType}
                options={NOTE_TYPES.map((typeOpt) => ({
                  label: noteTypeLabel(t, typeOpt),
                  value: typeOpt,
                }))}
                searchable={false}
              />
            </div>
          </div>
          <DarFields
            dataText={dataText}
            actionText={actionText}
            responseText={responseText}
            onDataTextChange={setDataText}
            onActionTextChange={setActionText}
            onResponseTextChange={setResponseText}
          />
          <div className="flex justify-end mt-6">
            <Button
              variant="danger"
              onClick={handleSubmit}
              disabled={submitting}
            >
              <FiPlus className="w-5 h-5" />{" "}
              {submitting ? t("common.saving") : t("nursingNotes.saveNote")}
            </Button>
          </div>
        </div>

        {/* ── History ────────────────────────────────────────────────── */}
        <h2 className="sr-only">{t("nursingNotes.history")}</h2>
        {notesLoading ? (
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <TableSkeleton rows={4} columns={3} />
          </div>
        ) : notes.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-md p-10 text-center text-sm text-gray-500">
            {t("nursingNotes.empty")}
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

export default IpdNursingNotesPage;
