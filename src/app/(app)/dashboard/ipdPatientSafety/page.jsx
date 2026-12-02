"use client";

import React, { useMemo, useState } from "react";
import SafetyEntryForm from "./SafetyEntryForm";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiShield, FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import {
  useGetFallRiskAssessmentsByAdmissionQuery,
  useCreateFallRiskAssessmentMutation,
  useGetPressureInjuryAssessmentsByAdmissionQuery,
  useCreatePressureInjuryAssessmentMutation,
  useGetPressureInjuriesByAdmissionQuery,
  useCreatePressureInjuryMutation,
  useUpdatePressureInjuryStatusMutation,
  useGetSafetyIncidentsByAdmissionQuery,
  useCreateSafetyIncidentMutation,
  useReviewSafetyIncidentMutation,
  useCloseSafetyIncidentMutation,
  useGetInfectionEventsByAdmissionQuery,
  useCreateInfectionEventMutation,
  useResolveInfectionEventMutation,
  useGetBloodTransfusionsByAdmissionQuery,
  useCreateBloodTransfusionMutation,
} from "@/features/api/ipdPatientSafetyApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

const TABS = [
  { id: "falls", label: "Fall Risk" },
  { id: "skin", label: "Skin Integrity" },
  { id: "incidents", label: "Safety Incidents" },
  { id: "infection", label: "Infection Control" },
  { id: "transfusion", label: "Blood Transfusion" },
];

const INFECTION_TYPE_OPTIONS = [
  "CLABSI",
  "CAUTI",
  "VAP",
  "SSI",
  "C. diff",
  "MRSA",
  "Other",
];
const DEVICE_TYPE_OPTIONS = [
  "Central Line",
  "Urinary Catheter",
  "Ventilator",
  "None",
];
const INFECTION_STATUS_STYLES = {
  Active: "bg-red-50 text-red-700 border-red-300",
  Resolved: "bg-green-50 text-green-700 border-green-200",
};

const PRODUCT_TYPE_OPTIONS = [
  "PRBC",
  "FFP",
  "Platelets",
  "Cryoprecipitate",
  "WholeBlood",
];

// ---------------------------------------------------------------------------
// Morse Fall Scale — six subscales, each option carries its own point value.
// ---------------------------------------------------------------------------
const MORSE_ITEMS = [
  {
    key: "historyOfFalling",
    label: "History of falling (immediate or within 3 months)",
    options: [
      { label: "No", value: 0 },
      { label: "Yes", value: 25 },
    ],
  },
  {
    key: "secondaryDiagnosis",
    label: "Secondary diagnosis (more than one medical diagnosis)",
    options: [
      { label: "No", value: 0 },
      { label: "Yes", value: 15 },
    ],
  },
  {
    key: "ambulatoryAid",
    label: "Ambulatory aid",
    options: [
      { label: "None / bed rest / nurse assist", value: 0 },
      { label: "Crutches / cane / walker", value: 15 },
      { label: "Furniture", value: 30 },
    ],
  },
  {
    key: "ivOrHeparinLock",
    label: "IV / heparin lock",
    options: [
      { label: "No", value: 0 },
      { label: "Yes", value: 20 },
    ],
  },
  {
    key: "gait",
    label: "Gait",
    options: [
      { label: "Normal / bed rest / immobile", value: 0 },
      { label: "Weak", value: 10 },
      { label: "Impaired", value: 20 },
    ],
  },
  {
    key: "mentalStatus",
    label: "Mental status",
    options: [
      { label: "Oriented to own ability", value: 0 },
      { label: "Overestimates / forgets limitations", value: 15 },
    ],
  },
];

const FALL_RISK_STYLES = {
  Low: "bg-green-50 text-green-700 border-green-200",
  Moderate: "bg-amber-50 text-amber-700 border-amber-200",
  High: "bg-red-50 text-red-700 border-red-300",
};

// ---------------------------------------------------------------------------
// Braden Scale — five subscales 1-4, Friction & Shear 1-3. Lower total = higher risk.
// ---------------------------------------------------------------------------
const BRADEN_ITEMS = [
  {
    key: "sensoryPerception",
    label: "Sensory Perception",
    options: [
      { label: "1 — Completely Limited", value: 1 },
      { label: "2 — Very Limited", value: 2 },
      { label: "3 — Slightly Limited", value: 3 },
      { label: "4 — No Impairment", value: 4 },
    ],
  },
  {
    key: "moisture",
    label: "Moisture",
    options: [
      { label: "1 — Constantly Moist", value: 1 },
      { label: "2 — Very Moist", value: 2 },
      { label: "3 — Occasionally Moist", value: 3 },
      { label: "4 — Rarely Moist", value: 4 },
    ],
  },
  {
    key: "activity",
    label: "Activity",
    options: [
      { label: "1 — Bedfast", value: 1 },
      { label: "2 — Chairfast", value: 2 },
      { label: "3 — Walks Occasionally", value: 3 },
      { label: "4 — Walks Frequently", value: 4 },
    ],
  },
  {
    key: "mobility",
    label: "Mobility",
    options: [
      { label: "1 — Completely Immobile", value: 1 },
      { label: "2 — Very Limited", value: 2 },
      { label: "3 — Slightly Limited", value: 3 },
      { label: "4 — No Limitation", value: 4 },
    ],
  },
  {
    key: "nutrition",
    label: "Nutrition",
    options: [
      { label: "1 — Very Poor", value: 1 },
      { label: "2 — Probably Inadequate", value: 2 },
      { label: "3 — Adequate", value: 3 },
      { label: "4 — Excellent", value: 4 },
    ],
  },
  {
    key: "frictionShear",
    label: "Friction & Shear",
    options: [
      { label: "1 — Problem", value: 1 },
      { label: "2 — Potential Problem", value: 2 },
      { label: "3 — No Apparent Problem", value: 3 },
    ],
  },
];

const BRADEN_RISK_STYLES = {
  Severe: "bg-red-50 text-red-700 border-red-300",
  High: "bg-orange-50 text-orange-700 border-orange-200",
  Moderate: "bg-amber-50 text-amber-700 border-amber-200",
  Mild: "bg-blue-50 text-blue-700 border-blue-200",
  "No Risk": "bg-green-50 text-green-700 border-green-200",
};

const PI_STAGE_OPTIONS = [
  "Stage 1",
  "Stage 2",
  "Stage 3",
  "Stage 4",
  "Unstageable",
  "Deep Tissue Injury",
];
const PI_STATUS_STYLES = {
  Open: "bg-red-50 text-red-700 border-red-300",
  Healing: "bg-amber-50 text-amber-700 border-amber-200",
  Healed: "bg-green-50 text-green-700 border-green-200",
};

const INCIDENT_TYPE_OPTIONS = [
  "Fall",
  "Medication Error",
  "Pressure Injury",
  "Equipment Malfunction",
  "Wrong-Site/Wrong-Patient",
  "Communication Error",
  "Other",
];
const SEVERITY_OPTIONS = [
  "Near Miss",
  "No Harm",
  "Harm - Temporary",
  "Harm - Permanent",
  "Death",
];
const SEVERITY_STYLES = {
  "Near Miss": "bg-gray-100 text-gray-600 border-gray-300",
  "No Harm": "bg-blue-50 text-blue-700 border-blue-200",
  "Harm - Temporary": "bg-amber-50 text-amber-700 border-amber-200",
  "Harm - Permanent": "bg-red-50 text-red-700 border-red-300",
  Death: "bg-red-100 text-red-900 border-red-400",
};
const INCIDENT_STATUS_STYLES = {
  Reported: "bg-amber-50 text-amber-700 border-amber-200",
  "Under Review": "bg-blue-50 text-blue-700 border-blue-200",
  Closed: "bg-green-50 text-green-700 border-green-200",
};

const Badge = ({ text, styles }) => (
  <span
    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
      styles || "bg-gray-100 text-gray-600 border-gray-300"
    }`}
  >
    {text || "-"}
  </span>
);

// Static enum values (stored/sent in English) -> translated label at render time.
// Unknown values fall back to the raw value.
const makeLv = (t) => (group, value) =>
  value
    ? t(`safetyReg.${group}.${keySlug(value)}`, { defaultValue: value })
    : value;

// ---------------------------------------------------------------------------
// Fall Risk tab
// ---------------------------------------------------------------------------
const FallRiskTab = ({ admissionId }) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  const { data: resp, isLoading } = useGetFallRiskAssessmentsByAdmissionQuery(
    admissionId,
    { skip: !admissionId }
  );
  const items = useMemo(() => resp?.data ?? resp ?? [], [resp]);
  const [createFallRiskAssessment, { isLoading: submitting }] =
    useCreateFallRiskAssessmentMutation();

  const handleSubmit = async ({ interventions, ...values }) => {
    if (submitting) return;
    const scores = Object.fromEntries(
      MORSE_ITEMS.map(({ key }) => [key, Number(values[key])])
    );
    const payload = buildCreatePayload({
      admissionId,
      assessmentDateTime: new Date().toISOString(),
      historyOfFalling: scores.historyOfFalling,
      secondaryDiagnosis: scores.secondaryDiagnosis,
      ambulatoryAid: scores.ambulatoryAid,
      ivOrHeparinLock: scores.ivOrHeparinLock,
      gait: scores.gait,
      mentalStatus: scores.mentalStatus,
      interventionsInitiated: interventions.trim() || null,
    });
    try {
      await createFallRiskAssessment(payload).unwrap();
      handleApiSuccess(t("safetyReg.toasts.fallSaved"));
      return true;
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">
          {t("safetyReg.fall.title")}
        </h2>
        <p className="text-xs text-gray-400 mb-4">
          {t("safetyReg.fall.subtitle")}
        </p>
        <SafetyEntryForm
          fields={[
            ...MORSE_ITEMS.map((item) => ({
              name: item.key,
              label: t(`safetyReg.morse.${item.key}.label`),
              type: "select",
              required: true,
              options: item.options.map((option) => ({
                value: String(option.value),
                label: `${t(`safetyReg.morse.${item.key}.o${option.value}`)} (${
                  option.value
                })`,
              })),
            })),
            {
              name: "interventions",
              label: t("safetyReg.fall.interventionsLabel"),
              type: "textarea",
              gridCols: 4,
              placeholder: t("safetyReg.fall.interventionsPlaceholder"),
            },
            {
              name: "scorePreview",
              type: "custom",
              gridCols: 4,
              render: ({ watch }) => {
                const values = MORSE_ITEMS.map(({ key }) => watch(key));
                const complete = values.every(
                  (value) => value !== "" && value != null
                );
                const total = values.reduce(
                  (sum, value) => sum + Number(value || 0),
                  0
                );
                const risk =
                  total >= 45 ? "High" : total >= 25 ? "Moderate" : "Low";
                return (
                  <div className="flex items-center gap-2 text-sm">
                    <span>
                      {t("safetyReg.scoreLabel")} {complete ? total : "\u2014"}
                    </span>
                    {complete && (
                      <Badge
                        text={lv("riskLevel", risk)}
                        styles={FALL_RISK_STYLES[risk]}
                      />
                    )}
                  </div>
                );
              },
            },
          ]}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitText={t("safetyReg.saveAssessment")}
        />
      </div>

      <h3 className="text-base font-semibold text-gray-800 mb-2">
        {t("safetyReg.fall.history")}
      </h3>
      <DataTable
        data={items}
        loading={isLoading}
        showGlobalSearch={false}
        showSearchAndFilter={false}
        pagination={false}
        notfound={t("safetyReg.fall.empty")}
        columns={[
          {
            header: t("safetyReg.cols.dateTime"),
            accessor: "assessmentDateTime",
            render: (row) => UtcToLocal(row.assessmentDateTime),
          },
          {
            header: t("safetyReg.cols.score"),
            accessor: "totalScore",
          },
          {
            header: t("safetyReg.cols.riskLevel"),
            accessor: "riskLevel",
            render: (row) => (
              <Badge
                text={lv("riskLevel", row.riskLevel)}
                styles={FALL_RISK_STYLES[row.riskLevel]}
              />
            ),
          },
          {
            header: t("safetyReg.cols.assessedBy"),
            accessor: "assessedByName",
            render: (row) => row.assessedByName || "-",
          },
          {
            header: t("safetyReg.cols.interventions"),
            accessor: "interventionsInitiated",
            render: (row) => (
              <div
                className="max-w-50 truncate"
                title={row.interventionsInitiated}
              >
                {row.interventionsInitiated || "-"}
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Log Pressure Injury dialog
// ---------------------------------------------------------------------------
const LogPressureInjuryDialog = ({
  open,
  onOpenChange,
  onSubmit,
  submitting,
}) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="w-[calc(100%-2rem)] max-w-xl max-h-[calc(100dvh-2rem)] overflow-y-auto bg-white p-5 sm:p-6 gap-5"
        closeClassName="text-gray-500 hover:text-gray-800 [&_svg]:text-current"
      >
        <div className="border-b border-gray-200 pb-4 pe-8">
          <DialogTitle className="text-lg leading-6 text-gray-800">
            {t("safetyReg.piDialog.title")}
          </DialogTitle>
        </div>
        <SafetyEntryForm
          key={String(open)}
          fields={[
            {
              name: "location",
              label: t("safetyReg.piDialog.location"),
              type: "text",
              required: true,
            },
            {
              name: "stage",
              label: t("safetyReg.piDialog.stage"),
              type: "select",
              required: true,
              options: PI_STAGE_OPTIONS.map((value) => ({
                value,
                label: lv("stage", value),
              })),
            },
            {
              name: "presentOnAdmission",
              label: t("safetyReg.piDialog.presentOnAdmission"),
              type: "boolean",
            },
            {
              name: "sizeNotes",
              label: t("safetyReg.piDialog.sizeNotes"),
              type: "text",
            },
            {
              name: "treatmentPlan",
              gridCols: 4,
              label: t("safetyReg.piDialog.treatmentPlan"),
              type: "textarea",
            },
          ]}
          onSubmit={onSubmit}
          submitting={submitting}
          submitText={t("safetyReg.piLog.logInjury")}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

// ---------------------------------------------------------------------------
// Skin Integrity tab — Braden assessment + pressure injury occurrence log
// ---------------------------------------------------------------------------
const SkinIntegrityTab = ({ admissionId }) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  const { data: bradenResp, isLoading: bradenLoading } =
    useGetPressureInjuryAssessmentsByAdmissionQuery(admissionId, {
      skip: !admissionId,
    });
  const bradenItems = useMemo(
    () => bradenResp?.data ?? bradenResp ?? [],
    [bradenResp]
  );
  const [createPressureInjuryAssessment, { isLoading: submittingBraden }] =
    useCreatePressureInjuryAssessmentMutation();

  const { data: piResp, isLoading: piLoading } =
    useGetPressureInjuriesByAdmissionQuery(admissionId, { skip: !admissionId });
  const piItems = useMemo(() => piResp?.data ?? piResp ?? [], [piResp]);
  const [createPressureInjury, { isLoading: submittingPI }] =
    useCreatePressureInjuryMutation();
  const [updatePressureInjuryStatus] = useUpdatePressureInjuryStatusMutation();
  const [logDialogOpen, setLogDialogOpen] = useState(false);

  const handleSubmitBraden = async ({ preventionMeasures, ...values }) => {
    const braden = Object.fromEntries(
      BRADEN_ITEMS.map(({ key }) => [key, Number(values[key])])
    );
    const payload = buildCreatePayload({
      admissionId,
      assessmentDateTime: new Date().toISOString(),
      ...braden,
      preventionMeasures: preventionMeasures.trim() || null,
    });
    try {
      await createPressureInjuryAssessment(payload).unwrap();
      handleApiSuccess(t("safetyReg.toasts.skinSaved"));
      return true;
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleLogInjury = async (fields) => {
    const payload = buildCreatePayload({
      admissionId,
      identifiedDateTime: new Date().toISOString(),
      ...fields,
    });
    try {
      await createPressureInjury(payload).unwrap();
      handleApiSuccess(t("safetyReg.toasts.injuryLogged"));
      setLogDialogOpen(false);
      return true;
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleStatusChange = async (row, status) => {
    try {
      await updatePressureInjuryStatus({ id: row.id, status }).unwrap();
      handleApiSuccess(
        t("safetyReg.toasts.marked", { status: lv("piStatus", status) })
      );
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">
          {t("safetyReg.braden.title")}
        </h2>
        <p className="text-xs text-gray-400 mb-4">
          {t("safetyReg.braden.subtitle")}
        </p>
        <SafetyEntryForm
          fields={[
            ...BRADEN_ITEMS.map((item) => ({
              name: item.key,
              label: t(`safetyReg.braden.${item.key}.label`),
              type: "select",
              required: true,
              options: item.options.map((option) => ({
                value: String(option.value),
                label: `${option.value} - ${t(
                  `safetyReg.braden.${item.key}.o${option.value}`
                )}`,
              })),
            })),
            {
              name: "preventionMeasures",
              gridCols: 4,
              label: t("safetyReg.braden.preventionLabel"),
              type: "textarea",
              placeholder:
                "e.g. 2-hourly repositioning, pressure-relief mattress....",
            },
            {
              name: "scorePreview",
              type: "custom",
              gridCols: 4,
              render: ({ watch }) => {
                const values = BRADEN_ITEMS.map(({ key }) => watch(key));
                const complete = values.every(
                  (value) => value !== "" && value != null
                );
                const total = values.reduce(
                  (sum, value) => sum + Number(value || 0),
                  0
                );
                const risk =
                  total <= 9
                    ? "Severe"
                    : total <= 12
                    ? "High"
                    : total <= 14
                    ? "Moderate"
                    : total <= 18
                    ? "Mild"
                    : "No Risk";
                return (
                  <div className="flex items-center gap-2">
                    <span>
                      {t("safetyReg.scoreLabel")} {complete ? total : "\u2014"}
                    </span>
                    {complete && (
                      <Badge
                        text={lv("riskLevel", risk)}
                        styles={BRADEN_RISK_STYLES[risk]}
                      />
                    )}
                  </div>
                );
              },
            },
          ]}
          onSubmit={handleSubmitBraden}
          submitting={submittingBraden}
          submitText={t("safetyReg.saveAssessment")}
        />
      </div>

      <h3 className="text-base font-semibold text-gray-800 mb-2">
        {t("safetyReg.braden.history")}
      </h3>
      <div className="mb-8">
        <DataTable
          data={bradenItems}
          loading={bradenLoading}
          showGlobalSearch={false}
          showSearchAndFilter={false}
          pagination={false}
          notfound={t("safetyReg.braden.empty")}
          columns={[
            {
              header: t("safetyReg.cols.dateTime"),
              accessor: "assessmentDateTime",
              render: (row) => UtcToLocal(row.assessmentDateTime),
            },
            { header: t("safetyReg.cols.score"), accessor: "totalScore" },
            {
              header: t("safetyReg.cols.riskLevel"),
              accessor: "riskLevel",
              render: (row) => (
                <Badge
                  text={lv("riskLevel", row.riskLevel)}
                  styles={BRADEN_RISK_STYLES[row.riskLevel]}
                />
              ),
            },
            {
              header: t("safetyReg.cols.assessedBy"),
              accessor: "assessedByName",
              render: (row) => row.assessedByName || "-",
            },
          ]}
        />
      </div>

      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base font-semibold text-gray-800">
          {t("safetyReg.piLog.title")}
        </h3>
        <Button
          size="sm"
          variant="danger"
          onClick={() => setLogDialogOpen(true)}
        >
          <FiPlus className="w-4 h-4" /> {t("safetyReg.piLog.logInjury")}
        </Button>
      </div>
      <DataTable
        data={piItems}
        loading={piLoading}
        showGlobalSearch={false}
        showSearchAndFilter={false}
        pagination={false}
        notfound={t("safetyReg.piLog.empty")}
        columns={[
          { header: t("safetyReg.cols.location"), accessor: "location" },
          {
            header: t("safetyReg.cols.stage"),
            accessor: "stage",
            render: (row) => lv("stage", row.stage),
          },
          {
            header: t("safetyReg.cols.presentOnAdmission"),
            accessor: "presentOnAdmission",
            render: (row) =>
              row.presentOnAdmission
                ? t("common.yes")
                : t("safetyReg.piLog.hospitalAcquired"),
          },
          {
            header: t("safetyReg.cols.identified"),
            accessor: "identifiedDateTime",
            render: (row) => UtcToLocal(row.identifiedDateTime),
          },
          {
            header: t("safetyReg.cols.status"),
            accessor: "status",
            render: (row) => (
              <Badge
                text={lv("piStatus", row.status)}
                styles={PI_STATUS_STYLES[row.status]}
              />
            ),
          },
          {
            header: t("safetyReg.cols.action"),
            accessor: "actions",
            isAction: true,
            render: (row) => (
              <div className="flex items-center gap-2">
                {row.status === "Open" && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleStatusChange(row, "Healing")}
                  >
                    {t("safetyReg.piLog.markHealing")}
                  </Button>
                )}
                {row.status === "Healing" && (
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => handleStatusChange(row, "Healed")}
                  >
                    {t("safetyReg.piLog.markHealed")}
                  </Button>
                )}
              </div>
            ),
          },
        ]}
      />

      <LogPressureInjuryDialog
        open={logDialogOpen}
        onOpenChange={setLogDialogOpen}
        onSubmit={handleLogInjury}
        submitting={submittingPI}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Safety Incidents tab
// ---------------------------------------------------------------------------
const ReviewIncidentDialog = ({
  open,
  onOpenChange,
  incident,
  onConfirm,
  submitting,
}) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{t("safetyReg.incident.reviewDialogTitle")}</DialogTitle>
        <p className="text-sm text-gray-500 mt-1">
          {lv("incidentType", incident?.incidentType)} —{" "}
          {lv("severity", incident?.severityLevel)}
        </p>
        <SafetyEntryForm
          key={String(open)}
          fields={[
            {
              name: "reviewNotes",
              label: t("safetyReg.incident.reviewNotesPlaceholder"),
              type: "textarea",
            },
          ]}
          onSubmit={(values) => onConfirm(values.reviewNotes)}
          submitting={submitting}
          submitText={t("common.confirm")}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

const CloseIncidentDialog = ({
  open,
  onOpenChange,
  incident,
  onConfirm,
  submitting,
}) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogTitle>{t("safetyReg.incident.closeIncident")}</DialogTitle>
        <p className="text-sm text-gray-500 mt-1">
          {lv("incidentType", incident?.incidentType)} —{" "}
          {lv("severity", incident?.severityLevel)}
        </p>
        <SafetyEntryForm
          key={String(open)}
          fields={[
            {
              name: "correctiveAction",
              label: t("safetyReg.incident.correctiveActionPlaceholder"),
              type: "textarea",
            },
          ]}
          onSubmit={(values) => onConfirm(values.correctiveAction)}
          submitting={submitting}
          submitText={t("safetyReg.incident.closeIncident")}
          onCancel={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

const SafetyIncidentsTab = ({ admissionId }) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  const { data: resp, isLoading } = useGetSafetyIncidentsByAdmissionQuery(
    admissionId,
    { skip: !admissionId }
  );
  const items = useMemo(() => resp?.data ?? resp ?? [], [resp]);
  const [createSafetyIncident, { isLoading: submitting }] =
    useCreateSafetyIncidentMutation();
  const [reviewSafetyIncident, { isLoading: reviewing }] =
    useReviewSafetyIncidentMutation();
  const [closeSafetyIncident, { isLoading: closing }] =
    useCloseSafetyIncidentMutation();

  const [reviewTarget, setReviewTarget] = useState(null);
  const [closeTarget, setCloseTarget] = useState(null);

  const handleSubmit = async ({
    incidentType,
    severityLevel,
    description,
    immediateAction,
  }) => {
    if (!description.trim()) {
      handleApiError(t("safetyReg.toasts.describeIncident"));
      return;
    }
    const payload = buildCreatePayload({
      admissionId,
      incidentType,
      incidentDateTime: new Date().toISOString(),
      severityLevel,
      description: description.trim(),
      immediateActionTaken: immediateAction.trim() || null,
    });
    try {
      await createSafetyIncident(payload).unwrap();
      handleApiSuccess(t("safetyReg.toasts.incidentReported"));
      return true;
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleReview = async (reviewNotes) => {
    try {
      await reviewSafetyIncident({
        id: reviewTarget.id,
        reviewNotes: reviewNotes || null,
      }).unwrap();
      handleApiSuccess(t("safetyReg.toasts.incidentReview"));
      setReviewTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleClose = async (correctiveAction) => {
    try {
      await closeSafetyIncident({
        id: closeTarget.id,
        correctiveAction: correctiveAction || null,
      }).unwrap();
      handleApiSuccess(t("safetyReg.toasts.incidentClosed"));
      setCloseTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">
          {t("safetyReg.incident.reportTitle")}
        </h2>
        <SafetyEntryForm
          fields={[
            {
              name: "incidentType",
              label: t("safetyReg.incident.type"),
              type: "select",
              required: true,
              options: INCIDENT_TYPE_OPTIONS.map((value) => ({
                value,
                label: lv("incidentType", value),
              })),
            },
            {
              name: "severityLevel",
              label: t("safetyReg.incident.severity"),
              type: "select",
              required: true,
              options: SEVERITY_OPTIONS.map((value) => ({
                value,
                label: lv("severity", value),
              })),
            },
            {
              name: "description",
              label: t("safetyReg.incident.description"),
              type: "textarea",
              required: true,
            },
            {
              name: "immediateAction",
              label: t("safetyReg.incident.immediateAction"),
              type: "textarea",
            },
          ]}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitText={t("safetyReg.incident.report")}
        />
      </div>

      <h3 className="text-base font-semibold text-gray-800 mb-2">
        {t("safetyReg.incident.listTitle")}
      </h3>
      <DataTable
        data={items}
        loading={isLoading}
        showGlobalSearch={false}
        showSearchAndFilter={false}
        pagination={false}
        notfound={t("safetyReg.incident.empty")}
        columns={[
          {
            header: t("safetyReg.cols.type"),
            accessor: "incidentType",
            render: (row) => <>{lv("incidentType", row.incidentType)}</>,
          },
          {
            header: t("safetyReg.cols.severity"),
            accessor: "severityLevel",
            render: (row) => (
              <>
                <Badge
                  text={lv("severity", row.severityLevel)}
                  styles={SEVERITY_STYLES[row.severityLevel]}
                />
              </>
            ),
          },
          {
            header: t("safetyReg.cols.occurred"),
            accessor: "incidentDateTime",
            render: (row) => <>{UtcToLocal(row.incidentDateTime)}</>,
          },
          {
            header: t("safetyReg.cols.reportedBy"),
            accessor: "reportedByName",
            render: (row) => <>{row.reportedByName || "-"}</>,
          },
          {
            header: t("safetyReg.cols.status"),
            accessor: "status",
            render: (row) => (
              <>
                <Badge
                  text={lv("incidentStatus", row.status)}
                  styles={INCIDENT_STATUS_STYLES[row.status]}
                />
              </>
            ),
          },
          {
            header: t("safetyReg.cols.action"),
            accessor: "actions",
            isAction: true,
            render: (row) => (
              <>
                <div className="flex gap-2">
                  {row.status === "Reported" && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => setReviewTarget(row)}
                    >
                      {t("safetyReg.incident.review")}
                    </Button>
                  )}
                  {row.status === "Under Review" && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setCloseTarget(row)}
                    >
                      {t("common.close")}
                    </Button>
                  )}
                </div>
              </>
            ),
          },
        ]}
      />

      <ReviewIncidentDialog
        open={!!reviewTarget}
        onOpenChange={(o) => !o && setReviewTarget(null)}
        incident={reviewTarget}
        onConfirm={handleReview}
        submitting={reviewing}
      />
      <CloseIncidentDialog
        open={!!closeTarget}
        onOpenChange={(o) => !o && setCloseTarget(null)}
        incident={closeTarget}
        onConfirm={handleClose}
        submitting={closing}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Infection Control tab
// ---------------------------------------------------------------------------
const InfectionControlTab = ({ admissionId }) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  const { data: resp, isLoading } = useGetInfectionEventsByAdmissionQuery(
    admissionId,
    { skip: !admissionId }
  );
  const items = useMemo(() => resp?.data ?? resp ?? [], [resp]);
  const [createInfectionEvent, { isLoading: submitting }] =
    useCreateInfectionEventMutation();
  const [resolveInfectionEvent] = useResolveInfectionEventMutation();

  const handleSubmit = async ({
    infectionType,
    organism,
    site,
    deviceAssociated,
    deviceType,
    treatmentNotes,
  }) => {
    const payload = buildCreatePayload({
      admissionId,
      infectionType,
      onsetDate: new Date().toISOString(),
      organism: organism.trim() || null,
      deviceAssociated,
      deviceType: deviceAssociated ? deviceType : null,
      site: site.trim() || null,
      treatmentNotes: treatmentNotes.trim() || null,
    });
    try {
      await createInfectionEvent(payload).unwrap();
      handleApiSuccess(t("safetyReg.toasts.infectionLogged"));
      return true;
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleResolve = async (row) => {
    try {
      await resolveInfectionEvent(row.id).unwrap();
      handleApiSuccess(t("safetyReg.toasts.markedResolved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">
          {t("safetyReg.infection.title")}
        </h2>
        <p className="text-xs text-gray-400 mb-4">
          {t("safetyReg.infection.subtitle")}
        </p>
        <SafetyEntryForm
          fields={[
            {
              name: "infectionType",
              label: t("safetyReg.infection.type"),
              type: "select",
              required: true,
              options: INFECTION_TYPE_OPTIONS.map((value) => ({
                value,
                label: lv("infectionType", value),
              })),
            },
            {
              name: "organism",
              label: t("safetyReg.infection.organism"),
              type: "text",
              placeholder: "e.g. MRSA, E. coli, Candida albicans..",
            },
            {
              name: "site",
              label: t("safetyReg.infection.site"),
              type: "text",
              placeholder: "e.g. Bloodstream, Urinary tract....",
            },
            {
              name: "deviceAssociated",
              className: "sm:pt-7",
              label: t("safetyReg.infection.deviceAssociated"),
              type: "checkbox",
              clearOnUncheck: ["deviceType"],
            },
            {
              name: "deviceType",
              className: "sm:col-start-3",
              label: t("safetyReg.infection.deviceType"),
              type: "select",
              showWhen: "deviceAssociated",
              requiredWhen: "deviceAssociated",
              options: DEVICE_TYPE_OPTIONS.map((value) => ({
                value,
                label: lv("deviceType", value),
              })),
            },

            {
              name: "treatmentNotes",
              gridCols: 4,
              label: t("safetyReg.infection.treatmentNotes"),
              type: "textarea",
            },
          ]}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitText={t("safetyReg.infection.log")}
        />
      </div>

      <h3 className="text-base font-semibold text-gray-800 mb-2">
        {t("safetyReg.infection.listTitle")}
      </h3>
      <DataTable
        data={items}
        loading={isLoading}
        showGlobalSearch={false}
        showSearchAndFilter={false}
        pagination={false}
        notfound={t("safetyReg.infection.empty")}
        columns={[
          {
            header: t("safetyReg.cols.type"),
            accessor: "infectionType",
            render: (row) => <>{lv("infectionType", row.infectionType)}</>,
          },
          {
            header: t("safetyReg.cols.organism"),
            accessor: "organism",
            render: (row) => <>{row.organism || "-"}</>,
          },
          {
            header: t("safetyReg.cols.device"),
            accessor: "deviceAssociated",
            render: (row) => (
              <>
                {row.deviceAssociated
                  ? row.deviceType
                    ? lv("deviceType", row.deviceType)
                    : t("common.yes")
                  : t("common.no")}
              </>
            ),
          },
          {
            header: t("safetyReg.cols.onset"),
            accessor: "onsetDate",
            render: (row) => <>{UtcToLocal(row.onsetDate)}</>,
          },
          {
            header: t("safetyReg.cols.status"),
            accessor: "status",
            render: (row) => (
              <>
                <Badge
                  text={lv("infectionStatus", row.status)}
                  styles={INFECTION_STATUS_STYLES[row.status]}
                />
              </>
            ),
          },
          {
            header: t("safetyReg.cols.action"),
            accessor: "actions",
            isAction: true,
            render: (row) => (
              <>
                {row.status === "Active" && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleResolve(row)}
                  >
                    {t("safetyReg.infection.markResolved")}
                  </Button>
                )}
              </>
            ),
          },
        ]}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Blood Transfusion tab
// ---------------------------------------------------------------------------
const BloodTransfusionTab = ({ admissionId }) => {
  const t = useT("ipd");
  const lv = makeLv(t);
  const { data: resp, isLoading } = useGetBloodTransfusionsByAdmissionQuery(
    admissionId,
    { skip: !admissionId }
  );
  const items = useMemo(() => resp?.data ?? resp ?? [], [resp]);
  const [createBloodTransfusion, { isLoading: submitting }] =
    useCreateBloodTransfusionMutation();

  const handleSubmit = async ({
    productType,
    unitNumber,
    volumeMl,
    consentObtained,
    reactionObserved,
    reactionDetails,
  }) => {
    if (!consentObtained) {
      handleApiError(t("safetyReg.toasts.consentRequired"));
      return;
    }
    if (reactionObserved && !reactionDetails.trim()) {
      handleApiError(t("safetyReg.toasts.describeReaction"));
      return;
    }
    const now = new Date().toISOString();
    const payload = buildCreatePayload({
      admissionId,
      productType,
      unitNumber: unitNumber.trim() || null,
      volumeMl: volumeMl == null || volumeMl === "" ? null : Number(volumeMl),
      consentObtained,
      startTime: now,
      reactionObserved,
      reactionDetails: reactionObserved ? reactionDetails.trim() : null,
    });
    try {
      await createBloodTransfusion(payload).unwrap();
      handleApiSuccess(t("safetyReg.toasts.transfusionLogged"));
      return true;
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <div>
      <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-1">
          {t("safetyReg.transfusion.title")}
        </h2>
        <p className="text-xs text-gray-400 mb-4">
          {t("safetyReg.transfusion.subtitle")}
        </p>
        <SafetyEntryForm
          fields={[
            {
              name: "productType",
              label: t("safetyReg.transfusion.productType"),
              type: "select",
              required: true,
              options: PRODUCT_TYPE_OPTIONS.map((value) => ({
                value,
                label: lv("productType", value),
              })),
            },
            {
              name: "unitNumber",
              label: t("safetyReg.transfusion.unitNumber"),
              type: "text",
            },
            {
              name: "volumeMl",
              label: t("safetyReg.transfusion.volume"),
              type: "float",
            },
            {
              name: "consentObtained",
              className: "sm:pt-7",
              label: t("safetyReg.transfusion.consent"),
              type: "checkbox",
              required: true,
            },
            {
              name: "reactionObserved",
              label: t("safetyReg.transfusion.reactionObserved"),
              type: "checkbox",
              clearOnUncheck: ["reactionDetails"],
            },
            {
              name: "reactionDetails",
              label: t("safetyReg.transfusion.reactionDetails"),
              type: "textarea",
              gridCols: 4,
              showWhen: "reactionObserved",
              requiredWhen: "reactionObserved",
              placeholder: t("safetyReg.transfusion.reactionPlaceholder"),
            },
          ]}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitText={t("safetyReg.transfusion.log")}
        />
      </div>

      <h3 className="text-base font-semibold text-gray-800 mb-2">
        {t("safetyReg.transfusion.history")}
      </h3>
      <DataTable
        data={items}
        loading={isLoading}
        showGlobalSearch={false}
        showSearchAndFilter={false}
        pagination={false}
        notfound={t("safetyReg.transfusion.empty")}
        columns={[
          {
            header: t("safetyReg.cols.product"),
            accessor: "productType",
            render: (row) => <>{lv("productType", row.productType)}</>,
          },
          {
            header: t("safetyReg.cols.unitNo"),
            accessor: "unitNumber",
            render: (row) => (
              <>{row.unitNumber ? <bdi>{row.unitNumber}</bdi> : "-"}</>
            ),
          },
          {
            header: t("safetyReg.cols.volume"),
            accessor: "volumeMl",
            render: (row) => (
              <>{row.volumeMl ? <bdi>{`${row.volumeMl} mL`}</bdi> : "-"}</>
            ),
          },
          {
            header: t("safetyReg.cols.started"),
            accessor: "startTime",
            render: (row) => <>{UtcToLocal(row.startTime)}</>,
          },
          {
            header: t("safetyReg.cols.administeredBy"),
            accessor: "administeredByName",
            render: (row) => <>{row.administeredByName || "-"}</>,
          },
          {
            header: t("safetyReg.cols.reaction"),
            accessor: "reactionObserved",
            render: (row) => (
              <>
                {row.reactionObserved ? (
                  <span
                    title={row.reactionDetails}
                    className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap bg-red-50 text-red-700 border-red-300"
                  >
                    {t("safetyReg.cols.reaction")}
                  </span>
                ) : (
                  <span className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap bg-green-50 text-green-700 border-green-200">
                    {t("safetyReg.transfusion.noReaction")}
                  </span>
                )}
              </>
            ),
          },
        ]}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
const IpdPatientSafetyPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const searchParams = useSearchParams();
  const admissionId = searchParams.get("admissionId");
  const [activeTab, setActiveTab] = useState("falls");

  const { data: admissionResp } = useGetAdmissionByIdQuery(
    { id: admissionId },
    { skip: !admissionId }
  );
  const admission = admissionResp?.data;

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("safetyReg.picker.title")}
        description={t("safetyReg.picker.description")}
        onSelect={(admission) =>
          router.replace(
            `/dashboard/ipdPatientSafety?admissionId=${admission.id}`
          )
        }
      />
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div className="mb-6">
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiShield className="w-5 h-5" /> {t("safetyReg.title")}
          </h1>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/ipdPatientSafety")}
        >
          <GiExitDoor className="w-5 h-5" /> {t("safetyReg.exit")}
        </Button>
      </div>

      {admission && <InpatientPatientBanner admission={admission} />}

      <div className="flex gap-2 mb-6 border-b border-gray-200">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium cursor-pointer border-b-2 -mb-px transition ${
              activeTab === tab.id
                ? "border-(--primary-red) text-(--primary-red)"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t(`safetyReg.tabs.${tab.id}`)}
          </button>
        ))}
      </div>

      {activeTab === "falls" && <FallRiskTab admissionId={admissionId} />}
      {activeTab === "skin" && <SkinIntegrityTab admissionId={admissionId} />}
      {activeTab === "incidents" && (
        <SafetyIncidentsTab admissionId={admissionId} />
      )}
      {activeTab === "infection" && (
        <InfectionControlTab admissionId={admissionId} />
      )}
      {activeTab === "transfusion" && (
        <BloodTransfusionTab admissionId={admissionId} />
      )}
    </div>
  );
};

export default IpdPatientSafetyPage;
