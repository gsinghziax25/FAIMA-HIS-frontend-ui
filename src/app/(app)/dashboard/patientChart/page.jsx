"use client";

import React, { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";
import { Button } from "@/components/ui/button";
import {
  FiUser,
  FiPhone,
  FiClipboard,
  FiShield,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildUpdatePayload } from "@/utils/buildPayloadMeta";
import { usePatientByIdQuery } from "@/features/api/patientApi";
import {
  useGetPatientProblemsQuery,
  useUpdatePatientProblemMutation,
  useGetPatientMedicationsQuery,
  useGetPatientEncountersQuery,
  useGetIpdHistoryNotesQuery,
} from "@/features/api/patientProblemApi";
import {
  useGetPatientAllergiesQuery,
  useGetImmunizationsByPatientQuery,
  useGetMedicalHistoryByPatientQuery,
  useGetFamilyHistoryByPatientQuery,
} from "@/features/api/opdWorkflowApi";
import { useSocialHistoryByIdQuery } from "@/features/api/socialHistoryApi";
import PatientSearchPicker from "./components/PatientSearchPicker";
import AllergyBanner from "./components/AllergyBanner";
import ChartNavigator, { CHART_SECTIONS } from "./components/ChartNavigator";

// ---------------------------------------------------------------------------
// This page is a READ-ONLY aggregated view. An EMR/patient chart mirrors data
// recorded during actual clinical processes (OPD visit intake, IPD admission/
// nursing, doctor consultations) — it is not itself a data-entry point. Every
// section below states where that data actually gets captured; nothing here
// creates new clinical records. (An earlier version of this page had "Add"
// dialogs directly on the chart — that was a design mistake, corrected.)
// ---------------------------------------------------------------------------

const GENDER_KEYS = { 0: "male", 1: "female", 2: "other" };
const genderLabel = (t, gender) =>
  GENDER_KEYS[gender]
    ? t(`chartPage.header.gender.${GENDER_KEYS[gender]}`)
    : "-";

// Translates a fixed English enum value coming from the API/code (value stays English
// everywhere else) — falls back to the raw value when the dictionary has no entry.
const enumLabel = (t, group, value) =>
  value
    ? t(`chartPage.badges.${group}.${keySlug(value)}`, { defaultValue: value })
    : "-";

const patientFullName = (p) =>
  [p?.title, p?.patientName, p?.patientMiddleName, p?.patientLastName]
    .filter(Boolean)
    .join(" ")
    .trim() || "-";

// Defensive unwrap — tolerates either the CRUD-manager { data: [...] }
// convention or a raw array, same pattern ipdNursingNotes/page.jsx uses.
const toArray = (resp) => {
  const data = resp?.data ?? resp;
  return Array.isArray(data) ? data : [];
};

const Badge = ({ children, styles }) => (
  <span
    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${styles}`}
  >
    {children}
  </span>
);

const CLINICAL_STATUS_STYLES = {
  Active: "bg-green-50 text-green-700 border-green-200",
  Resolved: "bg-gray-100 text-gray-600 border-gray-300",
  Inactive: "bg-amber-50 text-amber-700 border-amber-200",
  Chronic: "bg-purple-50 text-purple-700 border-purple-200",
};
const ClinicalStatusBadge = ({ status }) => {
  const t = useT("chart");
  return (
    <Badge
      styles={CLINICAL_STATUS_STYLES[status] || CLINICAL_STATUS_STYLES.Active}
    >
      {enumLabel(t, "clinicalStatus", status || "Active")}
    </Badge>
  );
};

const VERIFICATION_STYLES = {
  Unconfirmed: "bg-gray-100 text-gray-600 border-gray-300",
  Provisional: "bg-amber-50 text-amber-700 border-amber-200",
  Differential: "bg-blue-50 text-blue-700 border-blue-200",
  Confirmed: "bg-green-50 text-green-700 border-green-200",
  Refuted: "bg-red-50 text-red-700 border-red-200",
};
const VerificationBadge = ({ status }) => {
  const t = useT("chart");
  return (
    <Badge
      styles={
        VERIFICATION_STYLES[status] ||
        "bg-gray-100 text-gray-600 border-gray-300"
      }
    >
      {enumLabel(t, "verification", status)}
    </Badge>
  );
};

const MEDICATION_SOURCE_STYLES = {
  "OPD Prescription": "bg-blue-50 text-blue-700 border-blue-200",
  "IPD Active Order": "bg-purple-50 text-purple-700 border-purple-200",
  "Discharge Medication": "bg-amber-50 text-amber-700 border-amber-200",
};
const MedicationSourceBadge = ({ source }) => {
  const t = useT("chart");
  return (
    <Badge
      styles={
        MEDICATION_SOURCE_STYLES[source] ||
        "bg-gray-100 text-gray-600 border-gray-300"
      }
    >
      {enumLabel(t, "medicationSource", source)}
    </Badge>
  );
};

// FHIR MedicationRequest.status-style values across all 3 sources: Active (OPD/IPD) |
// Completed (OPD) | Discontinued (IPD) | Continue/New/Changed/Stopped (discharge reconciliation).
const MEDICATION_STATUS_STYLES = {
  Active: "bg-green-50 text-green-700 border-green-200",
  Continue: "bg-green-50 text-green-700 border-green-200",
  New: "bg-blue-50 text-blue-700 border-blue-200",
  Changed: "bg-amber-50 text-amber-700 border-amber-200",
  Completed: "bg-gray-100 text-gray-600 border-gray-300",
  Discontinued: "bg-red-50 text-red-700 border-red-200",
  Stopped: "bg-red-50 text-red-700 border-red-200",
};
const MedicationStatusBadge = ({ status }) => {
  const t = useT("chart");
  return (
    <Badge
      styles={
        MEDICATION_STATUS_STYLES[status] ||
        "bg-gray-100 text-gray-600 border-gray-300"
      }
    >
      {enumLabel(t, "medicationStatus", status)}
    </Badge>
  );
};

const ENCOUNTER_TYPE_STYLES = {
  OPD: "bg-blue-50 text-blue-700 border-blue-200",
  IPD: "bg-purple-50 text-purple-700 border-purple-200",
};
const EncounterTypeBadge = ({ type }) => {
  const t = useT("chart");
  return (
    <Badge
      styles={
        ENCOUNTER_TYPE_STYLES[type] ||
        "bg-gray-100 text-gray-600 border-gray-300"
      }
    >
      {enumLabel(t, "encounterType", type)}
    </Badge>
  );
};

const SEVERITY_TEXT_STYLES = {
  Severe: "text-red-600",
  Moderate: "text-orange-600",
  Mild: "text-green-600",
};

// A small, muted note per section naming the real clinical process that
// populates it — replaces the "Add" buttons this page used to have.
const SourceNote = ({ children }) => {
  const t = useT("chart");
  return (
    <p className="text-xs text-gray-400 mb-3">
      {t("chartPage.source.label", { source: children })}
    </p>
  );
};

// Free-text H&P notes already captured on IPD admissions (PastSurgicalHistory /
// FamilySocialHistory) — kept visually distinct from the structured OPD tables above
// since the source is a free-text admission note, not a discrete problem-list row.
const IpdHistoryNotes = ({ notes, label }) => {
  const t = useT("chart");
  const { date: formatShortDate } = useLocaleFormat();
  if (!notes || notes.length === 0) return null;
  return (
    <div className="mt-5 pt-4 border-t border-gray-100">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
        {label}
      </p>
      <div className="space-y-3">
        {notes.map((n) => (
          <div
            key={n.admissionId}
            className="bg-gray-50 border border-gray-100 rounded-md p-3"
          >
            <p className="text-xs text-gray-400 mb-1">
              {t("chartPage.ipdNotes.admission")}{" "}
              <bdi>{n.admissionNumber || "-"}</bdi> &middot;{" "}
              {formatShortDate(n.admissionDate)}
            </p>
            <p className="text-sm text-gray-800 whitespace-pre-wrap">
              {n.text}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Card shell — matches the bg-white/border/rounded-md chrome used throughout
// ipdVitals/ipdMedications/ipdNursingNotes/ipdIntakeOutput.
// ---------------------------------------------------------------------------
const ChartCard = ({ icon, title, headerExtra, children }) => (
  <div className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-6">
    <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
      <h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
        {icon} {title}
      </h2>
      {headerExtra}
    </div>
    {children}
  </div>
);

// Two-state segmented toggle — Active (default, matches a chart's default med list) vs
// All (every FHIR MedicationRequest.status, so a discontinued/completed order stays
// visible instead of disappearing) — same Active/All split Epic's Medication List uses.
const MedicationScopeToggle = ({ showAll, onChange }) => {
  const t = useT("chart");
  return (
    <div className="inline-flex rounded-md border border-gray-300 overflow-hidden text-xs font-medium">
      <button
        type="button"
        onClick={() => onChange(false)}
        className={`px-3 py-1.5 cursor-pointer transition ${
          !showAll
            ? "bg-(--primary-red) text-white"
            : "bg-white text-gray-600 hover:bg-gray-50"
        }`}
      >
        {t("chartPage.medications.scopeActive")}
      </button>
      <button
        type="button"
        onClick={() => onChange(true)}
        className={`px-3 py-1.5 cursor-pointer transition border-s border-gray-300 ${
          showAll
            ? "bg-(--primary-red) text-white"
            : "bg-white text-gray-600 hover:bg-gray-50"
        }`}
      >
        {t("chartPage.medications.scopeAll")}
      </button>
    </div>
  );
};

const PatientChartPage = () => {
  const t = useT("chart");
  const { date: formatDate } = useLocaleFormat();
  const router = useRouter();
  const searchParams = useSearchParams();
  const patientId = searchParams.get("patientId");

  const [activeSection, setActiveSection] = useState(CHART_SECTIONS[0].id);
  const [showAllMedications, setShowAllMedications] = useState(false);

  const { data: patientResp } = usePatientByIdQuery(patientId, {
    skip: !patientId,
  });
  const patient = patientResp?.data;

  const { data: problemsResp, isLoading: problemsLoading } =
    useGetPatientProblemsQuery(patientId, { skip: !patientId });
  const problems = useMemo(() => toArray(problemsResp), [problemsResp]);

  const { data: medicationsResp, isLoading: medicationsLoading } =
    useGetPatientMedicationsQuery(
      { patientId, includeAll: showAllMedications },
      { skip: !patientId }
    );
  const medications = useMemo(
    () => toArray(medicationsResp),
    [medicationsResp]
  );

  const { data: allergiesResp, isLoading: allergiesLoading } =
    useGetPatientAllergiesQuery(patientId, { skip: !patientId });
  // opdWorkflowApi's getPatientAllergies nests the list under data.allergies
  // (see opdNurse/add/hooks/useAllergy.js) — fall back to a raw array/data
  // shape defensively in case this differs when there's no active visit.
  const allergies = useMemo(() => {
    const data = allergiesResp?.data;
    if (Array.isArray(data?.allergies)) return data.allergies;
    if (Array.isArray(data)) return data;
    return [];
  }, [allergiesResp]);

  const { data: immunizationsResp, isLoading: immunizationsLoading } =
    useGetImmunizationsByPatientQuery(patientId, { skip: !patientId });
  const immunizations = useMemo(
    () => toArray(immunizationsResp),
    [immunizationsResp]
  );

  const { data: medicalHistoryResp, isLoading: medicalHistoryLoading } =
    useGetMedicalHistoryByPatientQuery(patientId, { skip: !patientId });
  const medicalHistory = useMemo(
    () => toArray(medicalHistoryResp),
    [medicalHistoryResp]
  );

  const { data: familyHistoryResp, isLoading: familyHistoryLoading } =
    useGetFamilyHistoryByPatientQuery(patientId, { skip: !patientId });
  const familyHistory = useMemo(
    () => toArray(familyHistoryResp),
    [familyHistoryResp]
  );

  const { data: socialHistoryResp, isLoading: socialHistoryLoading } =
    useSocialHistoryByIdQuery({ id: patientId }, { skip: !patientId });
  const socialHistory = useMemo(() => {
    const data = socialHistoryResp;
    if (Array.isArray(data)) return data[0] || null;
    return data || null;
  }, [socialHistoryResp]);

  const { data: encountersResp, isLoading: encountersLoading } =
    useGetPatientEncountersQuery(patientId, { skip: !patientId });

  const { data: ipdHistoryNotesResp } = useGetIpdHistoryNotesQuery(patientId, {
    skip: !patientId,
  });
  const ipdSurgicalNotes =
    ipdHistoryNotesResp?.data?.surgicalHistoryNotes ?? [];
  const ipdFamilySocialNotes =
    ipdHistoryNotesResp?.data?.familySocialHistoryNotes ?? [];
  const encounters = useMemo(() => {
    const list = toArray(encountersResp);
    return [...list].sort(
      (a, b) =>
        new Date(b?.encounterDate || 0) - new Date(a?.encounterDate || 0)
    );
  }, [encountersResp]);

  // Marking a problem Resolved/Active is a chart-maintenance action on data
  // that already exists (not creating new clinical documentation), so this
  // stays — same distinction real EHRs draw between "curate the chart" and
  // "document a new clinical fact".
  const [updatePatientProblem] = useUpdatePatientProblemMutation();

  const handleSetProblemStatus = async (row, nextStatus) => {
    try {
      await updatePatientProblem({
        ...row,
        ...buildUpdatePayload({
          clinicalStatus: nextStatus,
          resolvedDate:
            nextStatus === "Resolved" ? new Date().toISOString() : null,
        }),
      }).unwrap();
      handleApiSuccess(
        t("chartPage.toast.problemMarked", {
          status: enumLabel(t, "clinicalStatus", nextStatus),
        })
      );
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  // ── Table columns ─────────────────────────────────────────────────────
  const problemColumns = [
    {
      header: t("chartPage.problems.colProblem"),
      accessor: "problemName",
      render: (row) => (
        <div className="text-sm leading-5">
          <div className="font-medium">{row?.problemName || "-"}</div>
          {row?.diagnosisICDCode && (
            <div className="text-xs text-gray-500">
              {t("chartPage.problems.icd")} <bdi>{row.diagnosisICDCode}</bdi>
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("chartPage.columns.status"),
      accessor: "clinicalStatus",
      render: (row) => <ClinicalStatusBadge status={row?.clinicalStatus} />,
    },
    {
      header: t("chartPage.columns.onsetDate"),
      accessor: "onsetDate",
      render: (row) => (
        <div className="text-sm leading-5">{formatDate(row?.onsetDate)}</div>
      ),
    },
    {
      header: t("chartPage.problems.colVerification"),
      accessor: "verificationStatus",
      render: (row) => <VerificationBadge status={row?.verificationStatus} />,
    },
    {
      header: t("chartPage.columns.severity"),
      accessor: "severity",
      render: (row) => (
        <div className="text-sm leading-5">
          {enumLabel(t, "severity", row?.severity)}
        </div>
      ),
    },
    {
      header: t("chartPage.columns.action"),
      accessor: "action",
      render: (row) => (
        <select
          value={row?.clinicalStatus || "Active"}
          onChange={(e) => handleSetProblemStatus(row, e.target.value)}
          className="rounded-md border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 outline-none"
        >
          <option value="Active">
            {enumLabel(t, "clinicalStatus", "Active")}
          </option>
          <option value="Chronic">
            {enumLabel(t, "clinicalStatus", "Chronic")}
          </option>
          <option value="Resolved">
            {enumLabel(t, "clinicalStatus", "Resolved")}
          </option>
        </select>
      ),
    },
  ];

  const medicationColumns = [
    {
      header: t("chartPage.medications.colSource"),
      accessor: "source",
      render: (row) => <MedicationSourceBadge source={row?.source} />,
    },
    {
      header: t("chartPage.columns.status"),
      accessor: "status",
      render: (row) => <MedicationStatusBadge status={row?.status} />,
    },
    {
      header: t("chartPage.medications.colMedicine"),
      accessor: "medicineName",
      render: (row) => (
        <div className="text-sm leading-5 font-medium">
          {row?.medicineName || "-"}
        </div>
      ),
    },
    {
      header: t("chartPage.medications.colDose"),
      accessor: "dose",
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>{row?.dose || "-"}</bdi>
        </div>
      ),
    },
    // { header: "Route", accessor: "route", render: (row) => <div className="text-sm leading-5">{row?.route || "-"}</div> },
    {
      header: t("chartPage.medications.colFrequency"),
      accessor: "frequency",
      render: (row) => (
        <div className="text-sm leading-5">{row?.frequency || "-"}</div>
      ),
    },
    {
      header: t("chartPage.medications.colPrescribedBy"),
      accessor: "prescribedBy",
      render: (row) => (
        <div className="text-sm leading-5">{row?.prescribedBy || "-"}</div>
      ),
    },
    {
      header: t("chartPage.medications.colPrescribedDate"),
      accessor: "prescribedDate",
      render: (row) => (
        <div className="text-sm leading-5">
          {formatDate(row?.prescribedDate)}
        </div>
      ),
    },
    {
      header: t("chartPage.medications.colEncounterRef"),
      accessor: "encounterReference",
      render: (row) => (
        <div className="text-sm leading-5 text-gray-500">
          <bdi>{row?.encounterReference || "-"}</bdi>
        </div>
      ),
    },
  ];

  const allergyColumns = [
    {
      header: t("chartPage.allergies.colAllergen"),
      accessor: "allergen",
      render: (row) => (
        <div className="text-sm leading-5 font-medium">
          {row?.allergen || "-"}
        </div>
      ),
    },
    {
      header: t("chartPage.columns.type"),
      accessor: "allergyTypeName",
      render: (row) => (
        <div className="text-sm leading-5">{row?.allergyTypeName || "-"}</div>
      ),
    },
    {
      header: t("chartPage.columns.severity"),
      accessor: "severity",
      render: (row) => (
        <span
          className={`text-sm font-medium ${
            SEVERITY_TEXT_STYLES[row?.severity] || "text-gray-700"
          }`}
        >
          {enumLabel(t, "severity", row?.severity)}
        </span>
      ),
    },
    {
      header: t("chartPage.allergies.colReaction"),
      accessor: "reaction",
      render: (row) => (
        <div className="text-sm leading-5">{row?.reaction || "-"}</div>
      ),
    },
    {
      header: t("chartPage.columns.onsetDate"),
      accessor: "onsetDate",
      render: (row) => (
        <div className="text-sm leading-5">{formatDate(row?.onsetDate)}</div>
      ),
    },
  ];

  const immunizationColumns = [
    {
      header: t("chartPage.immunizations.colVaccine"),
      accessor: "vaccineName",
      render: (row) => (
        <div className="text-sm leading-5">
          <div className="font-medium">{row?.vaccineName || "-"}</div>
          {row?.vaccineCode && (
            <div className="text-xs text-gray-500">
              <bdi>{row.vaccineCode}</bdi>
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("chartPage.immunizations.colDoseNumber"),
      accessor: "doseNumber",
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>{row?.doseNumber ?? "-"}</bdi>
        </div>
      ),
    },
    {
      header: t("chartPage.immunizations.colAdministered"),
      accessor: "administeredDate",
      render: (row) => (
        <div className="text-sm leading-5">
          {formatDate(row?.administeredDate)}
        </div>
      ),
    },
    {
      header: t("chartPage.immunizations.colNextDue"),
      accessor: "nextDueDate",
      render: (row) => (
        <div className="text-sm leading-5">{formatDate(row?.nextDueDate)}</div>
      ),
    },
    {
      header: t("chartPage.immunizations.colSiteRoute"),
      accessor: "site",
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>
            {[row?.site, row?.route].filter(Boolean).join(" / ") || "-"}
          </bdi>
        </div>
      ),
    },
    {
      header: t("chartPage.immunizations.colManufacturerLot"),
      accessor: "manufacturer",
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>
            {[row?.manufacturer, row?.lotNumber].filter(Boolean).join(" / ") ||
              "-"}
          </bdi>
        </div>
      ),
    },
  ];

  const medicalHistoryColumns = [
    {
      header: t("chartPage.columns.type"),
      accessor: "historyType",
      render: (row) => (
        <div className="text-sm leading-5">
          {enumLabel(t, "historyType", row?.historyType)}
        </div>
      ),
    },
    {
      header: t("chartPage.medicalHistory.colConditionProcedure"),
      accessor: "condition",
      render: (row) => (
        <div className="text-sm leading-5 font-medium">
          {row?.condition || "-"}
        </div>
      ),
    },
    {
      header: t("chartPage.columns.date"),
      accessor: "diagnosedDate",
      render: (row) => (
        <div className="text-sm leading-5">
          {formatDate(row?.diagnosedDate)}
        </div>
      ),
    },
    {
      header: t("chartPage.columns.status"),
      accessor: "status",
      render: (row) => (
        <div className="text-sm leading-5">
          {enumLabel(t, "clinicalStatus", row?.status)}
        </div>
      ),
    },
  ];

  const familyHistoryColumns = [
    {
      header: t("chartPage.familyHistory.colRelationship"),
      accessor: "relationship",
      render: (row) => (
        <div className="text-sm leading-5 font-medium">
          {row?.relationship || "-"}
        </div>
      ),
    },
    {
      header: t("chartPage.familyHistory.colCondition"),
      accessor: "condition",
      render: (row) => (
        <div className="text-sm leading-5">
          {row?.condition || row?.diagnosisName || "-"}
        </div>
      ),
    },
    {
      header: t("chartPage.familyHistory.colAgeOfOnset"),
      accessor: "ageOfOnset",
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>{row?.ageOfOnset ?? "-"}</bdi>
        </div>
      ),
    },
    {
      header: t("chartPage.familyHistory.colDeceased"),
      accessor: "isDeceased",
      render: (row) => (
        <div className="text-sm leading-5">
          {row?.isDeceased
            ? row?.ageAtDeath
              ? t("chartPage.familyHistory.yesWithAge", { age: row.ageAtDeath })
              : t("common.yes")
            : t("common.no")}
        </div>
      ),
    },
  ];

  const encounterColumns = [
    {
      header: t("chartPage.columns.type"),
      accessor: "encounterType",
      render: (row) => <EncounterTypeBadge type={row?.encounterType} />,
    },
    {
      header: t("chartPage.encounters.colEncounterNumber"),
      accessor: "encounterNumber",
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>{row?.encounterNumber || "-"}</bdi>
        </div>
      ),
    },
    {
      header: t("chartPage.columns.date"),
      accessor: "encounterDate",
      render: (row) => (
        <div className="text-sm leading-5">
          {formatDate(row?.encounterDate)}
        </div>
      ),
    },
    {
      header: t("chartPage.encounters.colReasonDiagnosis"),
      accessor: "reasonOrDiagnosis",
      render: (row) => (
        <div className="max-w-70 text-sm leading-5">
          {row?.reasonOrDiagnosis || "-"}
        </div>
      ),
    },
    {
      header: t("chartPage.encounters.colProvider"),
      accessor: "providerName",
      render: (row) => (
        <div className="text-sm leading-5">{row?.providerName || "-"}</div>
      ),
    },
    {
      header: t("chartPage.columns.status"),
      accessor: "status",
      render: (row) => (
        <div className="text-sm leading-5">
          {enumLabel(t, "encounterStatus", row?.status)}
        </div>
      ),
    },
    {
      header: t("chartPage.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            router.push(
              `/dashboard/patientChart/encounter/${row.encounterId}?type=${row.encounterType}&patientId=${patientId}`
            )
          }
        >
          {t("chartPage.encounters.viewDetails")}
        </Button>
      ),
    },
  ];

  // ── No patient selected: search step ────────────────────────────────
  if (!patientId) {
    return (
      <PatientSearchPicker
        title={t("chartPage.picker.title")}
        description={t("chartPage.picker.description")}
        onSelect={(selected) =>
          router.replace(`/dashboard/patientChart?patientId=${selected.id}`)
        }
      />
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div className="mb-6">
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiUser className="w-5 h-5" /> {t("chartPage.header.title")}
          </h1>
          {patient && (
            <>
              <p className="text-sm text-gray-500 mt-1">
                {patientFullName(patient)}
                {patient?.mrnNumber && (
                  <>
                    {" "}
                    ({t("chartPage.header.mrn")}: <bdi>{patient.mrnNumber}</bdi>
                    )
                  </>
                )}
              </p>
              <p className="text-xs text-gray-400 mt-0.5 flex items-center gap-3 flex-wrap">
                <span>
                  {patient?.age != null
                    ? t("chartPage.header.ageYears", { count: patient.age })
                    : "-"}{" "}
                  · {genderLabel(t, patient?.gender)}
                </span>
                {patient?.contactNumber && (
                  <span className="flex items-center gap-1">
                    <FiPhone className="w-3 h-3" />{" "}
                    <bdi>{patient.contactNumber}</bdi>
                  </span>
                )}
              </p>
            </>
          )}
        </div>
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/patientChart")}
        >
          <GiExitDoor className="w-5 h-5" /> {t("chartPage.header.exit")}
        </Button>
      </div>

      {/* ── Allergies — persistent safety banner, not a scrollable table ── */}
      {/* <AllergyBanner allergies={allergies} loading={allergiesLoading} /> */}

      {/* ── Chart sections — vertical tabs, same nav pattern as the IPD Admission form ── */}
      <div className="md:flex md:items-start gap-6">
        <ChartNavigator
          activeSection={activeSection}
          onSelect={setActiveSection}
        />

        <div className="flex-1 min-w-0 mt-4 md:mt-0">
          {activeSection === "problems" && (
            <ChartCard
              icon={<FiClipboard className="w-4 h-4" />}
              title={t("chartPage.problems.title")}
            >
              <SourceNote>{t("chartPage.source.problems")}</SourceNote>
              {problemsLoading ? (
                <TableSkeleton rows={3} columns={5} />
              ) : (
                <DataTable
                  columns={problemColumns}
                  data={problems}
                  cardShow
                  pageName={t("chartPage.problems.pageName")}
                  showSearchAndFilter={false}
                  showGlobalSearch={false}
                />
              )}
            </ChartCard>
          )}

          {activeSection === "allergies" && (
            <ChartCard
              icon={<FiAlertCircle className="w-4 h-4" />}
              title={t("chartPage.allergies.title")}
            >
              <SourceNote>{t("chartPage.source.opdIntake")}</SourceNote>

              {allergiesLoading ? (
                <TableSkeleton rows={3} columns={5} />
              ) : (
                <DataTable
                  columns={allergyColumns}
                  data={allergies}
                  cardShow
                  pageName={t("chartPage.allergies.pageName")}
                  showSearchAndFilter={false}
                  showGlobalSearch={false}
                />
              )}
            </ChartCard>
          )}

          {activeSection === "medications" && (
            <ChartCard
              icon={<FiCheckCircle className="w-4 h-4" />}
              title={t("chartPage.medications.title")}
              headerExtra={
                <MedicationScopeToggle
                  showAll={showAllMedications}
                  onChange={setShowAllMedications}
                />
              }
            >
              <SourceNote>{t("chartPage.source.medications")}</SourceNote>
              {medicationsLoading ? (
                <TableSkeleton rows={3} columns={7} />
              ) : (
                <DataTable
                  columns={medicationColumns}
                  data={medications}
                  cardShow
                  pageName={t("chartPage.medications.pageName")}
                  showSearchAndFilter={false}
                  showGlobalSearch={false}
                />
              )}
            </ChartCard>
          )}

          {activeSection === "immunizations" && (
            <ChartCard
              icon={<FiShield className="w-4 h-4" />}
              title={t("chartPage.immunizations.title")}
            >
              <SourceNote>{t("chartPage.source.opdIntake")}</SourceNote>
              {immunizationsLoading ? (
                <TableSkeleton rows={3} columns={6} />
              ) : (
                <DataTable
                  columns={immunizationColumns}
                  data={immunizations}
                  cardShow
                  pageName={t("chartPage.immunizations.pageName")}
                  showSearchAndFilter={false}
                  showGlobalSearch={false}
                />
              )}
            </ChartCard>
          )}

          {activeSection === "medicalHistory" && (
            <ChartCard
              icon={<FiClipboard className="w-4 h-4" />}
              title={t("chartPage.medicalHistory.title")}
            >
              <SourceNote>{t("chartPage.source.historyTaking")}</SourceNote>
              {medicalHistoryLoading ? (
                <TableSkeleton rows={3} columns={4} />
              ) : (
                <DataTable
                  columns={medicalHistoryColumns}
                  data={medicalHistory}
                  cardShow
                  pageName={t("chartPage.medicalHistory.pageName")}
                  showSearchAndFilter={false}
                  showGlobalSearch={false}
                />
              )}
              <IpdHistoryNotes
                notes={ipdSurgicalNotes}
                label={t("chartPage.ipdNotes.surgicalLabel")}
              />
            </ChartCard>
          )}

          {activeSection === "familyHistory" && (
            <ChartCard
              icon={<FiUser className="w-4 h-4" />}
              title={t("chartPage.familyHistory.title")}
            >
              <SourceNote>{t("chartPage.source.historyTaking")}</SourceNote>
              {familyHistoryLoading ? (
                <TableSkeleton rows={3} columns={4} />
              ) : (
                <DataTable
                  columns={familyHistoryColumns}
                  data={familyHistory}
                  cardShow
                  pageName={t("chartPage.familyHistory.pageName")}
                  showSearchAndFilter={false}
                  showGlobalSearch={false}
                />
              )}
              <IpdHistoryNotes
                notes={ipdFamilySocialNotes}
                label={t("chartPage.ipdNotes.familySocialLabel")}
              />
            </ChartCard>
          )}

          {activeSection === "socialHistory" && (
            <ChartCard
              icon={<FiUser className="w-4 h-4" />}
              title={t("chartPage.socialHistory.title")}
            >
              <SourceNote>{t("chartPage.source.opdIntake")}</SourceNote>
              {socialHistoryLoading ? (
                <TableSkeleton rows={2} columns={2} />
              ) : !socialHistory ? (
                <p className="text-sm text-gray-400">
                  {t("chartPage.socialHistory.empty")}
                </p>
              ) : (
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm max-w-xl">
                  <dt className="text-gray-500">
                    {t("chartPage.socialHistory.smoking")}
                  </dt>
                  <dd>
                    {socialHistory.smoking
                      ? socialHistory.smokingStatus || t("common.yes")
                      : t("common.no")}
                  </dd>
                  <dt className="text-gray-500">
                    {t("chartPage.socialHistory.alcohol")}
                  </dt>
                  <dd>
                    {socialHistory.alcohol
                      ? socialHistory.alcoholFrequency || t("common.yes")
                      : t("common.no")}
                  </dd>
                  <dt className="text-gray-500">
                    {t("chartPage.socialHistory.exercise")}
                  </dt>
                  <dd>{socialHistory.exercise || "-"}</dd>
                  <dt className="text-gray-500">
                    {t("chartPage.socialHistory.diet")}
                  </dt>
                  <dd>{socialHistory.diet || "-"}</dd>
                  <dt className="text-gray-500">
                    {t("chartPage.socialHistory.occupation")}
                  </dt>
                  <dd>{socialHistory.occupation || "-"}</dd>
                  <dt className="text-gray-500">
                    {t("chartPage.socialHistory.maritalStatus")}
                  </dt>
                  <dd>{socialHistory.maritalStatus || "-"}</dd>
                  <dt className="text-gray-500">
                    {t("chartPage.socialHistory.livingSituation")}
                  </dt>
                  <dd className="col-span-1">
                    {socialHistory.livingSituation || "-"}
                  </dd>
                </dl>
              )}
              <IpdHistoryNotes
                notes={ipdFamilySocialNotes}
                label={t("chartPage.ipdNotes.familySocialLabel")}
              />
            </ChartCard>
          )}

          {activeSection === "encounters" && (
            <ChartCard
              icon={<FiClock className="w-4 h-4" />}
              title={t("chartPage.encounters.title")}
            >
              {encountersLoading ? (
                <TableSkeleton rows={4} columns={6} />
              ) : (
                <DataTable
                  columns={encounterColumns}
                  data={encounters}
                  cardShow
                  pageName={t("chartPage.encounters.pageName")}
                  showSearchAndFilter={false}
                  showGlobalSearch={false}
                />
              )}
            </ChartCard>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientChartPage;
