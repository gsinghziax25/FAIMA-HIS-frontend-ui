"use client";

import { useMemo, useState } from "react";
import {
  useGetPresentIllnessByVisitQuery,
  useAddPresentIllnessMutation,
  useGetMedicalHistoryByPatientQuery,
  useAddMedicalHistoryMutation,
  useGetFamilyHistoryByPatientQuery,
  useAddFamilyHistoryMutation,
} from "@/features/api/opdWorkflowApi";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const HISTORY_TYPES = ["Medical", "Surgical", "Hospitalization", "Obstetric"];
const HISTORY_STATUS = ["Active", "Resolved", "Chronic"];
const RELATIONSHIPS = [
  "Father",
  "Mother",
  "Brother",
  "Sister",
  "Grandfather",
  "Grandmother",
  "Son",
  "Daughter",
];

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const inputClass =
  "h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white";
const labelClass =
  "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600";

export default function HistoryTab({
  opVisitId,
  patientId,
}: {
  opVisitId: string;
  patientId?: string | null;
}) {
  const t = useT("opd");
  // ── Present illness (this visit) ──
  const { data: pihResponse } = useGetPresentIllnessByVisitQuery(opVisitId, {
    skip: !opVisitId,
  });
  const [addPresentIllness, { isLoading: savingPih }] = useAddPresentIllnessMutation();
  const [pih, setPih] = useState({
    description: "",
    timeline: "",
    associatedSymptoms: "",
  });

  // ── Past medical history (patient) ──
  const { data: medicalResponse } = useGetMedicalHistoryByPatientQuery(
    patientId,
    { skip: !patientId }
  );
  const [addMedicalHistory, { isLoading: savingMedical }] = useAddMedicalHistoryMutation();
  const [medical, setMedical] = useState({
    historyType: HISTORY_TYPES[0],
    condition: "",
    status: HISTORY_STATUS[0],
    notes: "",
  });

  // ── Family history (patient) ──
  const { data: familyResponse } = useGetFamilyHistoryByPatientQuery(
    patientId,
    { skip: !patientId }
  );
  const [addFamilyHistory, { isLoading: savingFamily }] = useAddFamilyHistoryMutation();
  const [family, setFamily] = useState({
    relationship: RELATIONSHIPS[0],
    condition: "",
    ageOfOnset: "",
  });

  const enumLabel = (group: string, value: any) =>
    value && value !== "-"
      ? t(`historyTab.${group}.${keySlug(value)}`, { defaultValue: value })
      : value;

  const pihRows = useMemo(
    () =>
      asList(pihResponse).map((item: any) => ({
        description: item?.description || "-",
        timeline: item?.timeline || "-",
        symptoms: item?.associatedSymptoms || "-",
      })),
    [pihResponse]
  );
  const medicalRows = useMemo(
    () =>
      asList(medicalResponse).map((item: any) => ({
        type: enumLabel("types", item?.historyType || "-"),
        condition: item?.condition || "-",
        status: enumLabel("statuses", item?.status || "-"),
        notes: item?.notes || "-",
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [medicalResponse, t]
  );
  const familyRows = useMemo(
    () =>
      asList(familyResponse).map((item: any) => ({
        relationship: enumLabel("relationships", item?.relationship || "-"),
        condition: item?.condition || "-",
        ageOfOnset: item?.ageOfOnset ?? "-",
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [familyResponse, t]
  );

  const savePih = async () => {
    if (!pih.description.trim()) {
      handleApiError(t("historyTab.validation.describeIllness"));
      return;
    }
    try {
      await addPresentIllness(
        buildCreatePayload({ opVisitId, ...pih })
      ).unwrap();
      setPih({ description: "", timeline: "", associatedSymptoms: "" });
      handleApiSuccess(t("historyTab.toast.illnessSaved"));
    } catch (error) {
      handleApiError(error, t("historyTab.toast.illnessSaveFailed"));
    }
  };

  const saveMedical = async () => {
    if (!medical.condition.trim()) {
      handleApiError(t("historyTab.validation.enterCondition"));
      return;
    }
    try {
      await addMedicalHistory(
        buildCreatePayload({ patientId, ...medical })
      ).unwrap();
      setMedical({
        historyType: HISTORY_TYPES[0],
        condition: "",
        status: HISTORY_STATUS[0],
        notes: "",
      });
      handleApiSuccess(t("historyTab.toast.medicalSaved"));
    } catch (error) {
      handleApiError(error, t("historyTab.toast.medicalSaveFailed"));
    }
  };

  const saveFamily = async () => {
    if (!family.condition.trim()) {
      handleApiError(t("historyTab.validation.enterCondition"));
      return;
    }
    try {
      await addFamilyHistory(
        buildCreatePayload({
          patientId,
          relationship: family.relationship,
          condition: family.condition,
          ageOfOnset: family.ageOfOnset ? Number(family.ageOfOnset) : null,
        })
      ).unwrap();
      setFamily({ relationship: RELATIONSHIPS[0], condition: "", ageOfOnset: "" });
      handleApiSuccess(t("historyTab.toast.familySaved"));
    } catch (error) {
      handleApiError(error, t("historyTab.toast.familySaveFailed"));
    }
  };

  return (
    <div className="w-full space-y-8 p-4">
      {/* Present illness — this visit */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800">
          {t("historyTab.presentIllness.title")}
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="md:col-span-3">
            <label className={labelClass}>{t("historyTab.presentIllness.description")}</label>
            <textarea
              value={pih.description}
              onChange={(e) => setPih({ ...pih, description: e.target.value })}
              placeholder={t("historyTab.presentIllness.descriptionPlaceholder")}
              className="min-h-20 w-full rounded-lg border border-slate-200 bg-slate-50 p-2 text-sm text-slate-900 outline-none focus:border-slate-300 focus:bg-white"
            />
          </div>
          <div>
            <label className={labelClass}>{t("historyTab.presentIllness.timeline")}</label>
            <input
              value={pih.timeline}
              onChange={(e) => setPih({ ...pih, timeline: e.target.value })}
              placeholder={t("historyTab.presentIllness.timelinePlaceholder")}
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className={labelClass}>{t("historyTab.presentIllness.associatedSymptoms")}</label>
            <input
              value={pih.associatedSymptoms}
              onChange={(e) =>
                setPih({ ...pih, associatedSymptoms: e.target.value })
              }
              placeholder={t("historyTab.presentIllness.symptomsPlaceholder")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={savePih}
            disabled={savingPih}
          >
            {savingPih ? t("common.saving") : t("historyTab.presentIllness.save")}
          </Button>
        </div>
        <DataTable
          columns={[
            { header: t("historyTab.presentIllness.description"), accessor: "description" },
            { header: t("historyTab.presentIllness.timeline"), accessor: "timeline" },
            { header: t("historyTab.presentIllness.associatedSymptoms"), accessor: "symptoms" },
          ]}
          data={pihRows}
          height="14rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </section>

      {/* Past medical history — patient level */}
      <section className="space-y-3 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-800">
          {t("historyTab.medical.title")}
        </h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div>
            <label className={labelClass}>{t("historyTab.medical.type")}</label>
            <select
              value={medical.historyType}
              onChange={(e) =>
                setMedical({ ...medical, historyType: e.target.value })
              }
              className={inputClass}
            >
              {HISTORY_TYPES.map((ht) => (
                <option key={ht} value={ht}>
                  {enumLabel("types", ht)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t("historyTab.condition")}</label>
            <input
              value={medical.condition}
              onChange={(e) =>
                setMedical({ ...medical, condition: e.target.value })
              }
              placeholder={t("historyTab.medical.conditionPlaceholder")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>{t("historyTab.medical.status")}</label>
            <select
              value={medical.status}
              onChange={(e) =>
                setMedical({ ...medical, status: e.target.value })
              }
              className={inputClass}
            >
              {HISTORY_STATUS.map((st) => (
                <option key={st} value={st}>
                  {enumLabel("statuses", st)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t("common.notes")}</label>
            <input
              value={medical.notes}
              onChange={(e) => setMedical({ ...medical, notes: e.target.value })}
              placeholder={t("historyTab.medical.notesPlaceholder")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={saveMedical}
            disabled={savingMedical}
          >
            {savingMedical ? t("common.saving") : t("historyTab.medical.save")}
          </Button>
        </div>
        <DataTable
          columns={[
            { header: t("historyTab.medical.type"), accessor: "type" },
            { header: t("historyTab.condition"), accessor: "condition" },
            { header: t("historyTab.medical.status"), accessor: "status" },
            { header: t("common.notes"), accessor: "notes" },
          ]}
          data={medicalRows}
          height="14rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </section>

      {/* Family history — patient level */}
      <section className="space-y-3 border-t border-slate-100 pt-6">
        <h3 className="text-sm font-bold text-slate-800">{t("historyTab.family.title")}</h3>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div>
            <label className={labelClass}>{t("historyTab.family.relationship")}</label>
            <select
              value={family.relationship}
              onChange={(e) =>
                setFamily({ ...family, relationship: e.target.value })
              }
              className={inputClass}
            >
              {RELATIONSHIPS.map((rel) => (
                <option key={rel} value={rel}>
                  {enumLabel("relationships", rel)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t("historyTab.condition")}</label>
            <input
              value={family.condition}
              onChange={(e) =>
                setFamily({ ...family, condition: e.target.value })
              }
              placeholder={t("historyTab.family.conditionPlaceholder")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>{t("historyTab.family.ageOfOnset")}</label>
            <input
              type="number"
              value={family.ageOfOnset}
              onChange={(e) =>
                setFamily({ ...family, ageOfOnset: e.target.value })
              }
              placeholder={t("common.optional")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex justify-end">
          <Button
            type="button"
            variant="danger"
            onClick={saveFamily}
            disabled={savingFamily}
          >
            {savingFamily ? t("common.saving") : t("historyTab.family.save")}
          </Button>
        </div>
        <DataTable
          columns={[
            { header: t("historyTab.family.relationship"), accessor: "relationship" },
            { header: t("historyTab.condition"), accessor: "condition" },
            { header: t("historyTab.family.ageOfOnset"), accessor: "ageOfOnset" },
          ]}
          data={familyRows}
          height="14rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </section>
    </div>
  );
}
