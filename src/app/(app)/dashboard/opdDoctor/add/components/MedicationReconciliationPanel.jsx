"use client";

import { useMemo, useState } from "react";
import { ClipboardList, Plus } from "lucide-react";
import { useGetPatientMedicationsQuery } from "@/features/api/patientProblemApi";
import {
  useGetPatientReportedMedicationsByVisitQuery,
  useAddPatientReportedMedicationMutation,
} from "@/features/api/opdWorkflowApi";
import { useAuth } from "@/hooks/useAuth";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const STATUS_STYLES = {
  Active: "bg-green-50 text-green-700 border-green-200",
  Continue: "bg-green-50 text-green-700 border-green-200",
  New: "bg-blue-50 text-blue-700 border-blue-200",
  Changed: "bg-amber-50 text-amber-700 border-amber-200",
  Completed: "bg-gray-100 text-gray-600 border-gray-300",
  Discontinued: "bg-red-50 text-red-700 border-red-200",
  Stopped: "bg-red-50 text-red-700 border-red-200",
};

const SOURCE_STYLES = {
  "OPD Prescription": "bg-blue-50 text-blue-700 border-blue-200",
  "IPD Active Order": "bg-purple-50 text-purple-700 border-purple-200",
  "Discharge Medication": "bg-amber-50 text-amber-700 border-amber-200",
};

const Badge = ({ styles, children }) => (
  <span className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${styles}`}>
    {children}
  </span>
);

export default function MedicationReconciliationPanel({
  patientId,
  opVisitId,
}) {
  const t = useT("opd");
  const { user } = useAuth();
  const reportedBy = user?.userData?.user?.id || user?.userData?.user?.userId;

  const { data: medicationsResponse, isLoading } = useGetPatientMedicationsQuery(
    { patientId, includeAll: true },
    { skip: !patientId }
  );
  const medications = medicationsResponse?.data ?? medicationsResponse ?? [];

  const { data: reportedResponse } = useGetPatientReportedMedicationsByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const reportedMeds = Array.isArray(reportedResponse)
    ? reportedResponse
    : (reportedResponse?.data ?? []);

  const [addReportedMedication, { isLoading: saving }] =
    useAddPatientReportedMedicationMutation();

  const [form, setForm] = useState({
    medicationName: "",
    dose: "",
    frequency: "",
    notes: "",
  });
  const [expanded, setExpanded] = useState(false);

  const handleAdd = async () => {
    if (!form.medicationName.trim()) {
      handleApiError(t("doctorCards.medRecon.validation.name"));
      return;
    }
    try {
      await addReportedMedication({
        opVisitId,
        medicationName: form.medicationName.trim(),
        dose: form.dose || null,
        frequency: form.frequency || null,
        notes: form.notes || null,
        reportedBy,
        reportedAt: new Date().toISOString(),
      }).unwrap();
      setForm({ medicationName: "", dose: "", frequency: "", notes: "" });
      handleApiSuccess(t("doctorCards.medRecon.toast.recorded"));
    } catch (error) {
      handleApiError(
        error,
        t("doctorCards.medRecon.toast.failed"),
        t("doctorCards.medRecon.toast.failed")
      );
    }
  };

  if (!patientId) return null;

  return (
    <div className="mb-4 rounded-xl border border-slate-100 bg-white">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between gap-3 p-4 text-start"
      >
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-indigo-100 p-2">
            <ClipboardList size={16} className="text-indigo-600" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800">
              {t("doctorCards.medRecon.title")}
            </h3>
            <p className="text-xs text-slate-500">
              {t("doctorCards.medRecon.subtitle")}
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-indigo-600">
          {expanded
            ? t("doctorCards.medRecon.hide")
            : t("doctorCards.medRecon.show")}
        </span>
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-slate-100 p-4">
          {isLoading ? (
            <p className="text-sm text-slate-500">
              {t("doctorCards.medRecon.loading")}
            </p>
          ) : medications.length === 0 ? (
            <p className="text-sm text-slate-500">
              {t("doctorCards.medRecon.empty")}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-start text-xs text-slate-500">
                    <th className="pb-2 pe-3 text-start">{t("doctorCards.medRecon.col.medicine")}</th>
                    <th className="pb-2 pe-3 text-start">{t("doctorCards.medRecon.col.status")}</th>
                    <th className="pb-2 pe-3 text-start">{t("doctorCards.medRecon.col.source")}</th>
                    <th className="pb-2 pe-3 text-start">{t("doctorCards.medRecon.col.dose")}</th>
                    <th className="pb-2 text-start">{t("doctorCards.medRecon.col.frequency")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {medications.map((m, i) => (
                    <tr key={i}>
                      <td className="py-2 pe-3 font-medium text-slate-700">
                        {m?.medicineName || "-"}
                      </td>
                      <td className="py-2 pe-3">
                        <Badge
                          styles={
                            STATUS_STYLES[m?.status] ||
                            "bg-gray-100 text-gray-600 border-gray-300"
                          }
                        >
                          {m?.status
                            ? t(`doctorCards.medRecon.status.${keySlug(m.status)}`, {
                                defaultValue: m.status,
                              })
                            : "-"}
                        </Badge>
                      </td>
                      <td className="py-2 pe-3">
                        <Badge
                          styles={
                            SOURCE_STYLES[m?.source] ||
                            "bg-gray-100 text-gray-600 border-gray-300"
                          }
                        >
                          {m?.source
                            ? t(`doctorCards.medRecon.source.${keySlug(m.source)}`, {
                                defaultValue: m.source,
                              })
                            : "-"}
                        </Badge>
                      </td>
                      <td className="py-2 pe-3 text-slate-600">
                        <bdi>{m?.dose || "-"}</bdi>
                      </td>
                      <td className="py-2 text-slate-600">
                        <bdi>{m?.frequency || "-"}</bdi>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <p className="mb-2 text-xs font-semibold text-slate-600">
              {t("doctorCards.medRecon.reportedTitle")}
            </p>

            {reportedMeds.length > 0 && (
              <div className="mb-3 space-y-1.5">
                {reportedMeds.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700"
                  >
                    <span className="font-medium">{r.medicationName}</span>
                    {r.dose ? (
                      <>
                        {" — "}
                        <bdi>{r.dose}</bdi>
                      </>
                    ) : (
                      ""
                    )}
                    {r.frequency ? (
                      <>
                        {" ("}
                        <bdi>{r.frequency}</bdi>
                        {")"}
                      </>
                    ) : (
                      ""
                    )}
                    {r.notes ? (
                      <span className="text-slate-500"> · {r.notes}</span>
                    ) : null}
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
              <input
                value={form.medicationName}
                onChange={(e) =>
                  setForm({ ...form, medicationName: e.target.value })
                }
                placeholder={t("doctorCards.medRecon.namePlaceholder")}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-slate-300 sm:col-span-2"
              />
              <input
                value={form.dose}
                onChange={(e) => setForm({ ...form, dose: e.target.value })}
                placeholder={t("doctorCards.medRecon.dosePlaceholder")}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-slate-300"
              />
              <input
                value={form.frequency}
                onChange={(e) =>
                  setForm({ ...form, frequency: e.target.value })
                }
                placeholder={t("doctorCards.medRecon.frequencyPlaceholder")}
                className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-slate-300"
              />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <input
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={t("doctorCards.medRecon.notesPlaceholder")}
                className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-2 text-sm outline-none focus:border-slate-300"
              />
              <button
                type="button"
                onClick={handleAdd}
                disabled={saving}
                className="flex h-9 items-center gap-1 rounded-lg bg-[#446986] px-3 text-xs font-semibold text-white transition hover:bg-[#375670] disabled:opacity-60"
              >
                <Plus size={14} />
                {t("common.add")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
