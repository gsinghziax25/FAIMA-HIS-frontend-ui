"use client";

import React, { useEffect, useState } from "react";
import { FaRegCircleXmark } from "react-icons/fa6";
import { Button } from "@/components/ui/button";
import CustomSelect from "@/components/formbuilder/CustomSelect";
import { MdDeleteOutline } from "react-icons/md";
import { useT } from "@/lib/i18n/useT";

const PRIMARY = "#446986";
const PRIMARY_HOVER = "#162B40";

const AppointmentNotes = ({
  isOpen,
  toggleNotesModal,
  appointmentId,
  existingNotes = [],
  onCreate,
  onUpdate,
  isCreating,
  isUpdating,
  editNote,
  setEditNote,
}) => {
  const t = useT("appointment");

  const notesTypeOptions = [
    { label: t("notes.types.general"), value: 0 },
    { label: t("notes.types.nursing"), value: 1 },
    { label: t("notes.types.doctor"), value: 2 },
    { label: t("notes.types.admin"), value: 3 },
  ];

  const initialForm = {
    noteType: 0,
    noteText: "",
  };

  const [formData, setFormData] = useState(initialForm);

  /* ---------- Temporary Notes List ---------- */
  const [notesList, setNotesList] = useState([]);

  /* ---------- Edit Mode ---------- */
  useEffect(() => {
    if (editNote) {
      setFormData({
        id: editNote.id,
        noteType: editNote.noteType,
        noteText: editNote.noteText,
      });
    } else {
      setFormData(initialForm);
      setNotesList([]);
    }
  }, [editNote]);

  if (!isOpen) return null;

  /* ---------- Add Note Locally ---------- */
  function handleAddNote() {
    if (!formData.noteText.trim()) return;

    setNotesList((prev) => [
      ...prev,
      {
        noteType: Number(formData.noteType),
        noteText: formData.noteText,
      },
    ]);

    setFormData(initialForm);
  }

  /* ---------- Remove Temporary Note ---------- */
  function removeNote(index) {
    setNotesList((prev) => prev.filter((_, i) => i !== index));
  }

  /* ---------- Final Submit ---------- */
  async function handleSubmitAll() {
    try {
      const payload = {
        appointmentId,
        notes: notesList,
      };

      await onCreate(payload);

      setNotesList([]);
      setFormData(initialForm);

      toggleNotesModal();
    } catch (error) {
      console.log(error);
    }
  }

  /* ---------- Update Single Note ---------- */
  async function handleUpdate() {
    try {
      const payload = {
        id: formData.id,
        appointmentId,
        noteType: Number(formData.noteType),
        noteText: formData.noteText,
      };

      await onUpdate(payload);

      setEditNote(null);

      toggleNotesModal();
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[.2rem]"
      onClick={toggleNotesModal}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-4xl lg:max-w-5xl border-0 bg-white rounded-t-3xl sm:rounded-xl overflow-hidden shadow-md max-h-[95vh] flex flex-col"
      >
        {/* Header */}
        <div
          className="sticky top-0 z-50 px-6 py-3 flex items-center justify-between bg-(--primary-hover)"
        >
          <div>
            <h2 className="text-xl font-bold text-white">
              {editNote ? t("notes.editTitle") : t("notes.createTitle")}
            </h2>

            <p className="text-sm text-white/80 mt-1">
              {t("notes.subtitle")}
            </p>
          </div>

          <button
            type="button"
            aria-label={t("common.close")}
            onClick={() => {
              setEditNote(null);
              toggleNotesModal();
            }}
            className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-all"
          >
            <FaRegCircleXmark className="w-6 h-6 text-white" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-gray-50">
          {/* Form Card */}
          <div className="p-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Note Type */}
              <CustomSelect
                label={t("notes.noteType")}
                name="noteType"
                options={notesTypeOptions}
                value={formData.noteType}
                setValue={(name, value) =>
                  setFormData((prev) => ({
                    ...prev,
                    [name]: value,
                  }))
                }
                onChange={(value) =>
                  setFormData((prev) => ({
                    ...prev,
                    noteType: value,
                  }))
                }
                placeholder={t("notes.noteTypePlaceholder")}
              />
            </div>

            {/* Textarea */}
            <div className="mt-6">
              <label className="block text-sm font-semibold mb-2 text-gray-700">
                {t("notes.noteDetails")}
              </label>

              <textarea
                rows={5}
                value={formData.noteText}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    noteText: e.target.value,
                  })
                }
                placeholder={t("notes.noteDetailsPlaceholder")}
                className="
                w-full rounded-2xl border border-gray-300
                px-4 py-4 outline-none resize-none
                focus:ring-4 focus:ring-[#446986]/15
                focus:border-[#446986]
                transition-all duration-200
                bg-white
              "
              />

              <div className="flex justify-between items-center mt-2">
                <p className="text-xs text-gray-500">
                  {t("notes.hint")}
                </p>

                <span className="text-xs text-gray-400">
                  {t("notes.characters", { count: formData.noteText.length })}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex justify-end">
              {editNote ? (
                <Button
                  variant="danger"
                  onClick={handleUpdate}
                  disabled={isUpdating}
                  className="min-w-40"
                >
                  {isUpdating ? t("notes.updating") : t("notes.update")}
                </Button>
              ) : (
                <Button variant={"danger"} onClick={handleAddNote} className="min-w-37.5">
                  {t("notes.add")}
                </Button>
              )}
            </div>
          </div>

          {/* Added Notes */}
          {!editNote && notesList.length > 0 && (
            <div className="mt-8 bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">
                    {t("notes.addedNotes")}
                  </h3>

                  <p className="text-sm text-gray-500">
                    {t("notes.reviewHint")}
                  </p>
                </div>

                <div
                  className="px-3 py-1 rounded-full text-sm font-medium"
                  style={{
                    backgroundColor: "#44698615",
                    color: PRIMARY,
                  }}
                >
                  {t("notes.count", { count: notesList.length })}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="text-start px-5 py-4 text-sm font-semibold text-gray-700">
                        {t("notes.columns.type")}
                      </th>

                      <th className="text-start px-5 py-4 text-sm font-semibold text-gray-700">
                        {t("notes.columns.note")}
                      </th>

                      <th className="text-end px-5 py-4 text-sm font-semibold text-gray-700">
                        {t("notes.columns.action")}
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {notesList.map((note, index) => {
                      const typeLabel =
                        notesTypeOptions.find((x) => x.value === note.noteType)
                          ?.label || "-";

                      return (
                        <tr
                          key={index}
                          className="border-t border-gray-100 hover:bg-gray-50 transition-colors"
                        >
                          <td className="px-5 py-4">
                            <span
                              className="px-3 py-1 rounded-full text-xs font-semibold"
                              style={{
                                backgroundColor: "#44698615",
                                color: PRIMARY,
                              }}
                            >
                              {typeLabel}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-sm text-gray-700">
                            {note.noteText}
                          </td>

                          <td className="p-4 text-end">
                            <Button
                              variant={"outline"}
                              aria-label={t("notes.removeNote")}
                              onClick={() => removeNote(index)}
                              className={''}
                            >
                              <MdDeleteOutline className="w-12 h-12" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Footer */}
              <div className="p-5 border-t border-gray-200 bg-gray-50 flex justify-end">
                <Button
                  variant="danger"
                  onClick={handleSubmitAll}
                  disabled={isCreating}
                  className="min-w-45"
                >
                  {isCreating ? t("notes.saving") : t("notes.submitAll")}
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AppointmentNotes;
