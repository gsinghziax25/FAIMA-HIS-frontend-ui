"use client";

import { useMemo, useState } from "react";
import {
  useGetReviewOfSystemsByVisitQuery,
  useAddReviewOfSystemsMutation,
  useGetSystemExaminationByVisitQuery,
  useAddSystemExaminationMutation,
} from "@/features/api/opdWorkflowApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const BODY_SYSTEMS = [
  "General",
  "Cardiovascular",
  "Respiratory",
  "Gastrointestinal",
  "Genitourinary",
  "Neurological",
  "Musculoskeletal",
  "Skin",
  "ENT",
  "Psychiatric",
];

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white";
const labelClass =
  "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600";

export default function ExaminationTab({ opVisitId }: { opVisitId: string }) {
  const t = useT("opd");
  const systemLabel = (name: any) =>
    name && name !== "-"
      ? t(`examinationTab.systems.${keySlug(name)}`, { defaultValue: name })
      : name;
  // ── Review of systems ──
  const { data: rosResponse } = useGetReviewOfSystemsByVisitQuery(opVisitId, {
    skip: !opVisitId,
  });
  const [addReviewOfSystems, { isLoading: savingRos }] =
    useAddReviewOfSystemsMutation();
  const [ros, setRos] = useState({
    systemName: BODY_SYSTEMS[0],
    hasSymptoms: false,
    symptoms: "",
    notes: "",
  });

  // ── System examination ──
  const { data: examResponse } = useGetSystemExaminationByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const [addSystemExamination, { isLoading: savingExam }] =
    useAddSystemExaminationMutation();
  const [exam, setExam] = useState({
    systemName: BODY_SYSTEMS[0],
    findings: "",
    isNormal: true,
  });

  const rosRows = useMemo(
    () =>
      asList(rosResponse).map((item: any) => ({
        system: systemLabel(item?.systemName || "-"),
        hasSymptoms: item?.hasSymptoms ? t("common.yes") : t("common.no"),
        symptoms: item?.symptoms || "-",
        notes: item?.notes || "-",
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rosResponse, t]
  );
  const examRows = useMemo(
    () =>
      asList(examResponse).map((item: any) => ({
        system: systemLabel(item?.systemName || "-"),
        findings: item?.findings || "-",
        isNormal:
          item?.isNormal === false
            ? t("examinationTab.abnormal")
            : t("examinationTab.normal"),
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [examResponse, t]
  );

  const saveRos = async () => {
    if (ros.hasSymptoms && !ros.symptoms.trim()) {
      handleApiError(t("examinationTab.validation.describeSymptoms"));
      return;
    }
    try {
      await addReviewOfSystems(
        buildCreatePayload({ opVisitId, ...ros })
      ).unwrap();
      setRos({
        systemName: BODY_SYSTEMS[0],
        hasSymptoms: false,
        symptoms: "",
        notes: "",
      });
      handleApiSuccess(t("examinationTab.toast.rosSaved"));
    } catch (error) {
      handleApiError(error, t("examinationTab.toast.rosSaveFailed"));
    }
  };

  const saveExam = async () => {
    if (!exam.findings.trim()) {
      handleApiError(t("examinationTab.validation.enterFindings"));
      return;
    }
    try {
      await addSystemExamination(
        buildCreatePayload({ opVisitId, ...exam })
      ).unwrap();
      setExam({ systemName: BODY_SYSTEMS[0], findings: "", isNormal: true });
      handleApiSuccess(t("examinationTab.toast.findingsSaved"));
    } catch (error) {
      handleApiError(error, t("examinationTab.toast.findingsSaveFailed"));
    }
  };

  return (
    <div className="w-full space-y-8 p-4">
      {/* Review of systems */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800">{t("examinationTab.ros.title")}</h3>
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-4">
          <div>
            <label className={labelClass}>{t("examinationTab.system")}</label>
            <select
              value={ros.systemName}
              onChange={(e) => setRos({ ...ros, systemName: e.target.value })}
              className={inputClass}
            >
              {BODY_SYSTEMS.map((s) => (
                <option key={s} value={s}>
                  {systemLabel(s)}
                </option>
              ))}
            </select>
          </div>
          <div className="flex h-9 items-center gap-2">
            <input
              id="ros-has-symptoms"
              type="checkbox"
              checked={ros.hasSymptoms}
              onChange={(e) =>
                setRos({ ...ros, hasSymptoms: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300"
            />
            <label
              htmlFor="ros-has-symptoms"
              className="text-sm font-medium text-slate-700"
            >
              {t("examinationTab.ros.hasSymptoms")}
            </label>
          </div>
          <div>
            <label className={labelClass}>{t("examinationTab.ros.symptoms")}</label>
            <input
              value={ros.symptoms}
              onChange={(e) => setRos({ ...ros, symptoms: e.target.value })}
              placeholder={ros.hasSymptoms ? t("examinationTab.ros.describeSymptoms") : t("common.none")}
              disabled={!ros.hasSymptoms}
              className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-60`}
            />
          </div>
          <div>
            <label className={labelClass}>{t("common.notes")}</label>
            <input
              value={ros.notes}
              onChange={(e) => setRos({ ...ros, notes: e.target.value })}
              placeholder={t("examinationTab.ros.notesPlaceholder")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={saveRos}
            disabled={savingRos}
          >
            {savingRos ? t("common.saving") : t("examinationTab.ros.save")}
          </Button>
        </div>
        <DataTable
          columns={[
            { header: t("examinationTab.system"), accessor: "system" },
            { header: t("examinationTab.ros.symptomsQuestion"), accessor: "hasSymptoms" },
            { header: t("examinationTab.ros.details"), accessor: "symptoms" },
            { header: t("common.notes"), accessor: "notes" },
          ]}
          data={rosRows}
          height="14rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </section>

      {/* Systemic examination */}
      <section className="space-y-3 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-800">
          {t("examinationTab.systemic.title")}
        </h3>
        <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-4">
          <div>
            <label className={labelClass}>{t("examinationTab.system")}</label>
            <select
              value={exam.systemName}
              onChange={(e) => setExam({ ...exam, systemName: e.target.value })}
              className={inputClass}
            >
              {BODY_SYSTEMS.map((s) => (
                <option key={s} value={s}>
                  {systemLabel(s)}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>{t("examinationTab.systemic.findings")}</label>
            <input
              value={exam.findings}
              onChange={(e) => setExam({ ...exam, findings: e.target.value })}
              placeholder={t("examinationTab.systemic.findingsPlaceholder")}
              className={inputClass}
            />
          </div>
          <div className="flex h-9 items-center gap-2">
            <input
              id="exam-is-normal"
              type="checkbox"
              checked={exam.isNormal}
              onChange={(e) => setExam({ ...exam, isNormal: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300"
            />
            <label
              htmlFor="exam-is-normal"
              className="text-sm font-medium text-slate-700"
            >
              {t("examinationTab.normal")}
            </label>
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={saveExam}
            disabled={savingExam}
          >
            {savingExam ? t("common.saving") : t("examinationTab.systemic.save")}
          </Button>
        </div>
        <DataTable
          columns={[
            { header: t("examinationTab.system"), accessor: "system" },
            { header: t("examinationTab.systemic.findings"), accessor: "findings" },
            { header: t("examinationTab.systemic.status"), accessor: "isNormal" },
          ]}
          data={examRows}
          height="14rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </section>
    </div>
  );
}
