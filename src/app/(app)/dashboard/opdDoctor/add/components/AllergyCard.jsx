"use client";

import React, { useState } from "react";
import {
  ShieldAlert,
  Pill,
  Leaf,
  AlertTriangle,
  Calendar,
  Plus,
  Loader2,
} from "lucide-react";
import {
  useGetPatientAllergiesQuery,
  useAddPatientAllergyMutation,
  useUpdatePatientAllergyMutation,
} from "@/features/api/opdWorkflowApi";
import {
  useGetAllergenTypeMasterQuery,
  useGetReactionTypeMasterQuery,
  useGetAllergySeverityMasterQuery,
} from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const severityStyles = {
  Mild: "bg-green-50 text-green-700 border-green-200",
  Moderate: "bg-amber-50 text-amber-700 border-amber-200",
  Severe: "bg-red-50 text-red-700 border-red-200",
};

const typeIcon = (type) => {
  switch (type?.toLowerCase()) {
    case "drug":
      return Pill;
    case "environmental":
      return Leaf;
    default:
      return ShieldAlert;
  }
};

const emptyForm = () => ({
  allergen: "",
  allergyType: "",
  reaction: "",
  severity: "",
  onsetDate: "",
});

const AllergyItem = ({ allergy, editable, onEdit }) => {
  const t = useT("opd");
  const fmt = useLocaleFormat();
  const Icon = typeIcon(allergy.allergyTypeName);

  const formattedDate = allergy.onsetDate ? fmt.date(allergy.onsetDate) : "-";

  return (
    <div
      className={`rounded-lg border border-gray-100 bg-gray-50 p-3 ${
        editable ? "cursor-pointer transition hover:border-red-200" : ""
      }`}
      onClick={editable ? () => onEdit(allergy) : undefined}
      title={editable ? t("doctorCards.allergy.clickToEdit") : undefined}
    >
      {/* Header */}
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-red-50 p-2 text-red-500">
            <Icon size={18} />
          </div>

          <div>
            <h4 className="font-semibold text-gray-800">{allergy.allergen}</h4>
            <p className="text-xs text-gray-500">{allergy.allergyTypeName}</p>
          </div>
        </div>

        <span
          className={`rounded-md border px-2 py-1 text-xs font-medium ${
            severityStyles[allergy.severity] ||
            "bg-gray-50 text-gray-700 border-gray-200"
          }`}
        >
          {allergy.severity}
        </span>
      </div>

      {/* Details */}
      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} className="text-gray-400" />
          <span className="text-gray-500">
            {t("doctorCards.allergy.reaction")}:
          </span>
          <span className="font-medium text-gray-700">{allergy.reaction}</span>
        </div>

        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-gray-400" />
          <span className="text-gray-500">
            {t("doctorCards.allergy.onset")}:
          </span>
          <span className="font-medium text-gray-700">{formattedDate}</span>
        </div>
      </div>
    </div>
  );
};

// `editable` gates the add/edit UI. Nurse Station already has its own
// dedicated AllergySection add flow and reuses this card purely for
// read-only display — leaving `editable` off there keeps that unchanged.
// Doctor Station passes `editable`, since a physician documenting or
// amending an allergy mid-consult is standard Epic/Cerner practice, not
// something reserved for the role that first recorded it.
export default function AllergyCard({
  patientId,
  opVisitId,
  editable = false,
}) {
  const t = useT("opd");
  const { data: allergiesResponse, isLoading } = useGetPatientAllergiesQuery(
    patientId,
    { skip: !patientId }
  );
  const allergies = allergiesResponse?.data?.allergies || [];

  const { data: allergyTypeData } = useGetAllergenTypeMasterQuery(undefined, {
    skip: !editable,
  });
  const { data: reactionTypeData } = useGetReactionTypeMasterQuery(undefined, {
    skip: !editable,
  });
  const { data: severityData } = useGetAllergySeverityMasterQuery(undefined, {
    skip: !editable,
  });
  const allergyTypeOptions = (allergyTypeData?.data ?? []).filter(
    (i) => i.isActive
  );
  const reactionTypeOptions = (reactionTypeData?.data ?? []).filter(
    (i) => i.isActive
  );
  const severityOptions = (severityData?.data ?? []).filter((i) => i.isActive);

  const [addPatientAllergy, { isLoading: adding }] =
    useAddPatientAllergyMutation();
  const [updatePatientAllergy, { isLoading: updating }] =
    useUpdatePatientAllergyMutation();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const openForNew = () => {
    setForm(emptyForm());
    setEditingId(null);
    setFormError("");
    setDrawerOpen(true);
  };

  const openForEdit = (allergy) => {
    setForm({
      allergen: allergy.allergen || "",
      allergyType: allergy.allergyTypeName || "",
      reaction: allergy.reaction || "",
      severity: allergy.severity || "",
      onsetDate: allergy.onsetDate ? allergy.onsetDate.slice(0, 10) : "",
    });
    setEditingId(allergy.id);
    setFormError("");
    setDrawerOpen(true);
  };

  const handleSave = async () => {
    if (
      !form.allergen.trim() ||
      !form.allergyType ||
      !form.reaction ||
      !form.severity
    ) {
      setFormError(t("doctorCards.allergy.validation.required"));
      return;
    }
    setFormError("");
    try {
      if (editingId) {
        await updatePatientAllergy({
          id: editingId,
          patientId,
          allergen: form.allergen.trim(),
          allergyType: form.allergyType,
          reaction: form.reaction,
          severity: form.severity,
          onsetDate: form.onsetDate || null,
        }).unwrap();
        handleApiSuccess(t("doctorCards.allergy.toast.updated"));
      } else {
        await addPatientAllergy({
          patientId,
          visitId: opVisitId,
          allergen: form.allergen.trim(),
          allergyType: form.allergyType,
          reaction: form.reaction,
          severity: form.severity,
          onsetDate: form.onsetDate || null,
        }).unwrap();
        handleApiSuccess(t("doctorCards.allergy.toast.recorded"));
      }
      setDrawerOpen(false);
    } catch (error) {
      handleApiError(
        error?.data?.message || error,
        t("doctorCards.allergy.toast.saveFailed"),
        t("doctorCards.allergy.toast.saveFailed")
      );
    }
  };

  if (!patientId) return null;

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-5">
        {t("doctorCards.allergy.loading")}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            {t("doctorCards.allergy.title")}
          </h3>
          <p className="text-xs text-gray-500">
            {t("doctorCards.allergy.subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {allergies.length > 0 && (
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-medium text-red-600">
              {t("doctorCards.allergy.count", { count: allergies.length })}
            </span>
          )}
          {editable && (
            <button
              type="button"
              onClick={openForNew}
              title={t("doctorCards.allergy.addTitle")}
              className="rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-red-500 hover:text-white"
            >
              <Plus size={14} />
            </button>
          )}
        </div>
      </div>

      {allergies.length === 0 ? (
        <div className="py-6 text-center">
          <ShieldAlert className="mx-auto mb-2 text-gray-300" size={34} />
          <p className="text-sm font-medium text-gray-600">
            {t("doctorCards.allergy.emptyTitle")}
          </p>
          <p className="text-xs text-gray-400">
            {t("doctorCards.allergy.emptyDescription")}
          </p>
          {editable && (
            <button
              type="button"
              onClick={openForNew}
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              <Plus size={14} />
              {t("doctorCards.allergy.addButton")}
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {allergies.map((allergy) => (
            <AllergyItem
              key={allergy.id}
              allergy={allergy}
              editable={editable}
              onEdit={openForEdit}
            />
          ))}
        </div>
      )}

      {editable && drawerOpen && (
        <div className="fixed inset-0 z-100 flex justify-end">
          <div
            className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
            <div className="border-b border-slate-100 p-5">
              <h3 className="text-lg font-bold text-slate-900">
                {editingId
                  ? t("doctorCards.allergy.drawer.editTitle")
                  : t("doctorCards.allergy.drawer.addTitle")}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {t("doctorCards.allergy.drawer.subtitle")}
              </p>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.allergy.allergen")}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  value={form.allergen}
                  onChange={(e) =>
                    setForm({ ...form, allergen: e.target.value })
                  }
                  placeholder={t("doctorCards.allergy.allergenPlaceholder")}
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.allergy.allergenType")}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.allergyType}
                  onChange={(e) =>
                    setForm({ ...form, allergyType: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                >
                  <option value="">{t("doctorCards.allergy.select")}</option>
                  {allergyTypeOptions.map((o) => (
                    <option key={o.id} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.allergy.reaction")}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.reaction}
                  onChange={(e) =>
                    setForm({ ...form, reaction: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                >
                  <option value="">{t("doctorCards.allergy.select")}</option>
                  {reactionTypeOptions.map((o) => (
                    <option key={o.id} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.allergy.severity")}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.severity}
                  onChange={(e) =>
                    setForm({ ...form, severity: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                >
                  <option value="">{t("doctorCards.allergy.select")}</option>
                  {severityOptions.map((o) => (
                    <option key={o.id} value={o.name}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  {t("doctorCards.allergy.onsetDate")}
                </label>
                <input
                  type="date"
                  max={new Date().toISOString().split("T")[0]}
                  value={form.onsetDate}
                  onChange={(e) =>
                    setForm({ ...form, onsetDate: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm outline-none focus:border-red-400 focus:bg-white"
                />
              </div>
              {formError && <p className="text-xs text-red-500">{formError}</p>}
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                {t("common.cancel")}
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={adding || updating}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              >
                {adding || updating ? (
                  <span className="flex items-center gap-1.5">
                    <Loader2 size={14} className="animate-spin" />{" "}
                    {t("common.saving")}
                  </span>
                ) : editingId ? (
                  t("doctorCards.allergy.update")
                ) : (
                  t("doctorCards.allergy.save")
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
