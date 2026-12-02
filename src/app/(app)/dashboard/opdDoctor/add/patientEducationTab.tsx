"use client";

import { useMemo, useState } from "react";
import Swal from "sweetalert2";
import { FiBookOpen, FiEdit, FiEye, FiTrash2 } from "react-icons/fi";
import {
  useGetPatientEducationByVisitQuery,
  useAddPatientEducationMutation,
} from "@/features/api/opdWorkflowApi";
import {
  useLazyGetEducationMaterialByIdQuery,
  useUpdatePatientEducationMutation,
  useDeletePatientEducationMutation,
} from "@/features/api/patientEducationApi";
import { useAuth } from "@/hooks/useAuth";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import EducationLibraryPicker from "./components/EducationLibraryPicker";
import EducationMaterialPreviewModal, {
  type EducationMaterial,
} from "./components/EducationMaterialPreviewModal";
import EducationRecordEditDialog, {
  type EducationEditValues,
} from "./components/EducationRecordEditDialog";
import {
  METHODS,
  TOPICS,
  UNDERSTANDING_LEVELS,
  understandingBadge,
  understandingLabel,
} from "./components/educationOptions";

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white";
const labelClass =
  "mb-1 block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-slate-600";
const headingClass = "mb-2 text-sm font-bold text-slate-900";

export default function PatientEducationTab({
  opVisitId,
}: {
  opVisitId: string;
}) {
  const t: any = useT("opd");
  const { lang } = useLocaleFormat();
  const { user } = useAuth();
  const providedBy = user?.userData?.user?.id || user?.userData?.user?.userId;

  const { data: educationResponse } = useGetPatientEducationByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const [addPatientEducation, { isLoading: saving }] =
    useAddPatientEducationMutation();
  const [updatePatientEducation, { isLoading: updating }] =
    useUpdatePatientEducationMutation();
  const [deletePatientEducation] = useDeletePatientEducationMutation();
  const [fetchMaterial] = useLazyGetEducationMaterialByIdQuery();

  const [form, setForm] = useState({
    topic: TOPICS[0],
    method: METHODS[0],
    patientUnderstanding: UNDERSTANDING_LEVELS[0].value,
    notes: "",
  });
  const [previewMaterial, setPreviewMaterial] =
    useState<EducationMaterial | null>(null);
  const [editRecord, setEditRecord] = useState<any | null>(null);

  const rows = useMemo(
    () =>
      asList(educationResponse).map((item: any) => ({
        id: item?.id,
        raw: item,
        materialId: item?.materialId as string | undefined,
        materialTitle: item?.materialTitle as string | undefined,
        topic: item?.topic || "-",
        method: item?.method || "-",
        patientUnderstanding: item?.patientUnderstanding,
        notes: item?.notes || "-",
        providedByName: item?.providedByName || "-",
        date: item?.providedAt
          ? new Date(item.providedAt).toLocaleDateString(dateLocale(lang), {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })
          : "-",
      })),
    [educationResponse, lang]
  );

  const attachedMaterialIds = useMemo(
    () => rows.map((r: any) => r.materialId).filter(Boolean) as string[],
    [rows]
  );

  const handleViewMaterial = async (row: any) => {
    try {
      const result: any = await fetchMaterial({ id: row.materialId }).unwrap();
      const material = result?.data;
      if (material) {
        setPreviewMaterial(material);
        return;
      }
    } catch {
      // material was deleted from the library: fall back to the saved snapshot below
    }
    setPreviewMaterial({
      id: row.materialId,
      title: row.materialTitle,
      category: row.topic,
    });
  };

  const handleEditSubmit = async (values: EducationEditValues) => {
    if (!editRecord) return;
    try {
      await updatePatientEducation({
        ...editRecord,
        topic: values.topic,
        method: values.method,
        patientUnderstanding: values.patientUnderstanding,
        notes: values.notes.trim() || null,
        modifyBy: providedBy,
        modifyOn: new Date().toISOString(),
      }).unwrap();
      setEditRecord(null);
      handleApiSuccess(t("education.toast.updated"));
    } catch (error) {
      handleApiError(
        error,
        t("education.toast.updateFailed"),
        t("education.toast.updateFailed")
      );
    }
  };

  const handleDelete = async (row: any) => {
    const result = await Swal.fire({
      icon: "warning",
      title: t("education.delete.title"),
      text: t("education.delete.text"),
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6B7280",
      confirmButtonText: t("common.yes"),
      cancelButtonText: t("common.cancel"),
    });
    if (!result.isConfirmed) return;
    try {
      await deletePatientEducation(row.id).unwrap();
      handleApiSuccess(t("education.toast.deleted"));
    } catch (error) {
      handleApiError(
        error,
        t("education.toast.deleteFailed"),
        t("education.toast.deleteFailed")
      );
    }
  };

  const columns = useMemo(
    () => [
      {
        header: t("education.columns.topic"),
        accessor: "topic",
        render: (row: any) => {
          const topic =
            row?.topic === "-"
              ? row.topic
              : t(`education.topics.${keySlug(row?.topic)}`, {
                  defaultValue: row?.topic,
                });
          if (!row?.materialId) return topic;
          return (
            <div className="flex flex-col gap-1">
              <span className="font-semibold text-slate-900">
                {row.materialTitle}
              </span>
              <span className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 font-semibold text-blue-700">
                  <FiBookOpen className="h-3 w-3" />
                  {t("education.badge.library")}
                </span>
                {topic}
              </span>
            </div>
          );
        },
      },
      {
        header: t("education.columns.method"),
        accessor: "method",
        render: (row: any) =>
          row?.method === "-"
            ? row.method
            : t(`education.methods.${keySlug(row?.method)}`, {
                defaultValue: row?.method,
              }),
      },
      {
        header: t("education.columns.understanding"),
        accessor: "patientUnderstanding",
        render: (row: any) => (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${understandingBadge(row?.patientUnderstanding)}`}
          >
            {understandingLabel(t, row?.patientUnderstanding)}
          </span>
        ),
      },
      { header: t("education.columns.notes"), accessor: "notes" },
      { header: t("education.columns.providedBy"), accessor: "providedByName" },
      { header: t("education.columns.date"), accessor: "date" },
      {
        header: t("education.columns.actions"),
        accessor: "actions",
        render: (row: any) => (
          <div className="flex items-center gap-3">
            {row.materialId && (
              <button
                type="button"
                onClick={() => handleViewMaterial(row)}
                className="cursor-pointer text-[#446986] transition hover:scale-110"
                title={t("education.actions.viewMaterial")}
                aria-label={t("education.actions.viewMaterial")}
              >
                <FiEye className="h-5 w-5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setEditRecord(row.raw)}
              className="cursor-pointer transition hover:scale-110"
              title={t("common.edit")}
              aria-label={t("common.edit")}
            >
              <FiEdit className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleDelete(row)}
              className="cursor-pointer text-red-600 transition hover:scale-110"
              title={t("common.delete")}
              aria-label={t("common.delete")}
            >
              <FiTrash2 className="h-5 w-5" />
            </button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
  );

  const handleSave = async () => {
    if (!providedBy) {
      handleApiError(t("education.toast.noDoctor"));
      return;
    }
    try {
      await addPatientEducation({
        opVisitId,
        topic: form.topic,
        method: form.method,
        patientUnderstanding: form.patientUnderstanding,
        notes: form.notes || null,
        providedBy,
        providedAt: new Date().toISOString(),
      }).unwrap();
      setForm({
        topic: TOPICS[0],
        method: METHODS[0],
        patientUnderstanding: UNDERSTANDING_LEVELS[0].value,
        notes: "",
      });
      handleApiSuccess(t("education.toast.recorded"));
    } catch (error) {
      handleApiError(error, t("education.toast.recordFailed"), t("education.toast.recordFailed"));
    }
  };

  return (
    <div className="w-full space-y-4 p-4">
      <EducationLibraryPicker
        opVisitId={opVisitId}
        providedBy={providedBy}
        attachedMaterialIds={attachedMaterialIds}
        onPreview={setPreviewMaterial}
      />

      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h3 className={headingClass}>{t("education.sections.teachBack")}</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className={labelClass}>{t("education.fields.topic")}</label>
            <select
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              className={inputClass}
            >
              {TOPICS.map((topic) => (
                <option key={topic} value={topic}>
                  {t(`education.topics.${keySlug(topic)}`, { defaultValue: topic })}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t("education.fields.method")}</label>
            <select
              value={form.method}
              onChange={(e) => setForm({ ...form, method: e.target.value })}
              className={inputClass}
            >
              {METHODS.map((m) => (
                <option key={m} value={m}>
                  {t(`education.methods.${keySlug(m)}`, { defaultValue: m })}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t("education.fields.understanding")}</label>
            <select
              value={form.patientUnderstanding}
              onChange={(e) =>
                setForm({ ...form, patientUnderstanding: e.target.value })
              }
              className={inputClass}
            >
              {UNDERSTANDING_LEVELS.map((u) => (
                <option key={u.value} value={u.value}>
                  {t(`education.understanding.${u.key}`)}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <label className={labelClass}>{t("education.fields.notes")}</label>
            <input
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder={t("education.placeholders.notes")}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-3 flex justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? t("common.saving") : t("education.record")}
          </Button>
        </div>
      </section>

      <section>
        <h3 className={headingClass}>{t("education.sections.given")}</h3>
        <DataTable
          columns={columns}
          data={rows}
          height="18rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </section>

      <EducationMaterialPreviewModal
        open={!!previewMaterial}
        material={previewMaterial}
        lang={lang}
        onClose={() => setPreviewMaterial(null)}
      />
      <EducationRecordEditDialog
        open={!!editRecord}
        record={editRecord}
        isSubmitting={updating}
        onClose={() => setEditRecord(null)}
        onSubmit={handleEditSubmit}
      />
    </div>
  );
}
