"use client";

import { useMemo, useState, type ReactNode } from "react";
import {
  Clock,
  Users,
  Stethoscope,
  ClipboardList,
  Plus,
  X,
  Loader2,
  Info,
  Syringe,
  Scissors,
  Baby,
} from "lucide-react";

import {
  useGetPresentIllnessByVisitQuery,
  useAddPresentIllnessMutation,
  useUpdatePresentIllnessMutation,
  useGetMedicalHistoryByPatientQuery,
  useAddMedicalHistoryMutation,
  useUpdateMedicalHistoryMutation,
  useGetFamilyHistoryByPatientQuery,
  useAddFamilyHistoryMutation,
  useUpdateFamilyHistoryMutation,
  useGetObstetricHistoryByPatientQuery,
  useAddObstetricHistoryMutation,
  useGetChiefComplaintsByVisitQuery,
  useAddChiefComplaintMutation,
  useGetReviewOfSystemsByVisitQuery,
  useAddReviewOfSystemsMutation,
  useUpdateReviewOfSystemsMutation,
  useAddReviewOfSystemsBulkMutation,
  useGetImmunizationsByPatientQuery,
  useAddImmunizationMutation,
  useUpdateImmunizationMutation,
} from "@/features/api/opdWorkflowApi";
import { useGetComplaintMasterQuery } from "@/features/api/opdMasterApi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, useLocaleFormat } from "@/lib/i18n/format";
import { Button } from "@/components/ui/button";
import SocialHistoryCard from "../components/SocialHistoryCard";
import { useSocialHistoryByIdQuery } from "@/features/api/socialHistoryApi";
import { BODY_SYSTEMS, SYSTEM_SYMPTOMS } from "../constants/bodySystems";

// ── Constants ──
// "Surgical" and "Obstetric" used to be values here too, but both are now
// their own dedicated sections with their own real field sets (see
// `surgical`/`obgyn` state) rather than a type filter on generic Medical
// History.
const HISTORY_TYPES = ["Medical", "Hospitalization"];
const LATERALITY_OPTIONS = ["Left", "Right", "Bilateral", "Not Applicable"];
const CYCLE_REGULARITY_OPTIONS = ["Regular", "Irregular"];
const MENSTRUAL_FLOW_OPTIONS = ["Light", "Moderate", "Heavy"];
const HISTORY_STATUS = ["Active", "Resolved", "Chronic"];

// Sub-tabs for the History tab, matching Cerner's own Histories component
// (Medical/Surgical/Family/Social/Obs-Gyn as separate tabs, not one long
// stacked page) — extended with the visit-scoped sections (Chief Complaint,
// Present Illness, Review of Systems) and Immunization History.
// Tab labels live in the dictionary: history.sections.<id>.
const HISTORY_SECTIONS = [
  { id: "complaint" },
  { id: "pih" },
  { id: "ros" },
  { id: "medical" },
  { id: "surgical" },
  { id: "family" },
  { id: "social" },
  { id: "obgyn" },
  { id: "immunization" },
];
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
// Same taxonomy as OPD_ChiefComplaint.OnsetType — kept consistent between
// Chief Complaint and Present Illness (HPI) documentation.
const ONSET_TYPES = ["Sudden", "Gradual", "Chronic"];
type DrawerType =
  | "pih"
  | "ros"
  | "medical"
  | "surgical"
  | "obgyn"
  | "family"
  | "complaint"
  | "immunization"
  | null;

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

// Fixed option arrays above keep their English values (they are sent to the API
// and compared); only the displayed label is translated. Unknown values fall
// back to the raw text.
const optLabel = (t: any, group: string, value: string) => {
  const slug = keySlug(value);
  return slug
    ? t(`history.options.${group}.${slug}`, { defaultValue: value })
    : value;
};

// Same output as utils/helpers formatDate (IST, "05 Oct 2026, 10:30 am"), but
// the month names / AM-PM marker follow the UI language.
const formatDateTime = (date: string | null | undefined, lang: string) => {
  if (!date) return "-";
  const normalizedDate = date.endsWith("Z") ? date : `${date}Z`;
  return new Date(normalizedDate).toLocaleString(dateLocale(lang), {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
};

const formatDateOnly = (date?: string | null, lang?: string) => {
  if (!date) return "-";

  return new Date(date).toLocaleDateString(dateLocale(lang), {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const inputClass =
  "h-10 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100";
const labelClass = "mb-1.5 block text-xs font-semibold text-slate-600";
const filterClass =
  "h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-600 outline-none focus:border-slate-300";

// ── Small building blocks ──

const SectionEmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  tone = "slate",
}: {
  icon: any;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  tone?: "slate" | "red" | "orange";
}) => {
  const toneMap: Record<string, string> = {
    slate: "bg-slate-100 text-slate-400",
    red: "bg-red-50 text-red-400",
    orange: "bg-orange-50 text-orange-400",
  };
  return (
    <div className="flex flex-col items-center justify-center gap-3 px-6 py-10 text-center">
      <div className={`rounded-full p-3 ${toneMap[tone]}`}>
        <Icon size={22} />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-700">{title}</p>
        <p className="mt-1 max-w-xs text-xs text-slate-400">{description}</p>
      </div>
      <button
        onClick={onAction}
        className="mt-1 flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
      >
        <Plus size={14} />
        {actionLabel}
      </button>
    </div>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const t = useT("opd");
  const map: Record<string, string> = {
    Active: "bg-red-100 text-red-700",
    Chronic: "bg-orange-100 text-orange-700",
    Resolved: "bg-green-100 text-green-700",
  };
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-xs font-medium ${
        map[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {optLabel(t, "status", status)}
    </span>
  );
};

// A single Medical/Surgical/Obstetric-Gynecologic History card — same shape,
// reused three times (Cerner's Histories component treats these as three
// peer sections, not one list with a type filter).
const ConditionListCard = ({
  title,
  icon: Icon,
  tone,
  rows,
  filteredRows,
  statusFilter,
  setStatusFilter,
  search,
  setSearch,
  onAdd,
  onEditRow,
  emptyTitle,
  emptyDescription,
}: {
  title: string;
  icon: any;
  tone: "red" | "orange" | "slate";
  rows: {
    id?: string;
    condition: string;
    type: string;
    status: string;
    createdOn: string | null;
  }[];
  filteredRows: {
    id?: string;
    condition: string;
    type: string;
    status: string;
    createdOn: string | null;
  }[];
  statusFilter: string;
  setStatusFilter: (v: string) => void;
  search: string;
  setSearch: (v: string) => void;
  onAdd: () => void;
  onEditRow: (row: any) => void;
  emptyTitle: string;
  emptyDescription: string;
}) => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  return (
    <div className="rounded-xl border border-slate-100 bg-white">
      <div className="flex items-center justify-between border-b border-slate-100 p-4">
        <h3 className="font-semibold text-slate-800">{title}</h3>
        <button
          onClick={onAdd}
          className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
        >
          <Plus size={14} />
          {t("history.common.addHistory")}
        </button>
      </div>

      {rows.length > 0 && (
        <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={filterClass}
          >
            <option value="All Status">{t("history.common.allStatus")}</option>
            {HISTORY_STATUS.map((s) => (
              <option key={s} value={s}>
                {optLabel(t, "status", s)}
              </option>
            ))}
          </select>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("history.common.searchCondition")}
            className={`${filterClass} flex-1`}
          />
        </div>
      )}

      {rows.length === 0 ? (
        <SectionEmptyState
          icon={Icon}
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={t("history.common.addHistory")}
          onAction={onAdd}
          tone={tone}
        />
      ) : filteredRows.length === 0 ? (
        <p className="p-6 text-center text-xs text-slate-400">
          {t("history.common.noMatchFilters")}
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500">
              <tr>
                <th className="p-3 text-start font-medium">
                  {t("history.common.condition")}
                </th>
                <th className="text-start font-medium">
                  {t("history.common.status")}
                </th>
                <th className="p-3 text-start font-medium">
                  {t("history.common.added")}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((row, i) => (
                <tr
                  key={row.id ?? i}
                  onClick={() => onEditRow(row)}
                  title={t("history.common.clickToEdit")}
                  className="cursor-pointer border-t border-slate-50 hover:bg-slate-50"
                >
                  <td className="p-3">
                    <p className="font-medium text-slate-800">
                      {row.condition}
                    </p>
                    <p className="text-xs text-slate-400">
                      {optLabel(t, "historyType", row.type)}
                    </p>
                  </td>
                  <td>
                    <StatusBadge status={row.status} />
                  </td>
                  <td className="p-3 text-xs text-slate-400">
                    {row.createdOn ? formatDateTime(row.createdOn, lang) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-slate-50 p-2.5 text-end text-xs text-slate-400">
            {t("history.common.showing", {
              shown: filteredRows.length,
              total: rows.length,
            })}
          </p>
        </div>
      )}
    </div>
  );
};

// ── Drawer shell ──
const Drawer = ({
  open,
  title,
  subtitle,
  onClose,
  children,
  footer,
}: {
  open: boolean;
  title: string;
  subtitle: string;
  onClose: () => void;
  children: ReactNode;
  footer: ReactNode;
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-100 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-900/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl animate-in slide-in-from-right rtl:slide-in-from-left duration-200">
        <div className="flex items-start justify-between border-b border-slate-100 p-5">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{title}</h3>
            <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 space-y-5 overflow-y-auto p-5">{children}</div>
        <div className="flex justify-end gap-2 border-t border-slate-100 p-4">
          {footer}
        </div>
      </div>
    </div>
  );
};

export default function HistoryTab({
  opVisitId,
  patientId,
}: {
  opVisitId: string;
  patientId?: string | null;
}) {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const formatDate = (date?: string | null) => formatDateTime(date, lang);
  const sysLabel = (system: string) =>
    t(`history.systems.${keySlug(system)}`, { defaultValue: system });
  const symLabel = (symptom: string) =>
    t(`history.symptoms.${keySlug(symptom)}`, { defaultValue: symptom });
  // Stored ROS symptoms are a comma-joined string of the chip labels (English,
  // from SYSTEM_SYMPTOMS) plus anything typed freely; translate only the
  // tokens that match a known chip and leave typed text as-is.
  const symptomsText = (system: string, text: string) => {
    if (!text || text === "-") return text;
    const known: string[] = SYSTEM_SYMPTOMS[system] ?? [];
    return text
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean)
      .map((x) => (known.includes(x) ? symLabel(x) : x))
      .join(lang === "ar" ? "، " : ", ");
  };
  const [drawer, setDrawer] = useState<DrawerType>(null);
  // Sub-tab navigation to cut the History tab's scroll length — one section
  // visible at a time by default (matching Cerner's own tabbed Histories
  // component), with an opt-out checkbox back to the full stacked view.
  const [activeSection, setActiveSection] = useState(HISTORY_SECTIONS[0].id);
  const [showAllSections, setShowAllSections] = useState(false);

  // ── Chief complaint — usually recorded by the nurse at triage, but the
  // doctor can also add one elicited mid-consult (patient mentions something
  // new that wasn't captured at triage) — same underlying record, just no
  // TriageId on doctor-added ones ──
  const { data: chiefComplaintsResponse } = useGetChiefComplaintsByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );

  const chiefComplaints = Array.isArray(chiefComplaintsResponse)
    ? chiefComplaintsResponse
    : chiefComplaintsResponse?.data ?? [];

  const { data: complaintMasterResponse } = useGetComplaintMasterQuery();
  const complaintOptions = useMemo(
    () =>
      asList(complaintMasterResponse)
        .filter((item: any) => item?.id)
        .map((item: any) => ({
          value: item.id,
          label: item.complaintText ?? item.name,
        })),
    [complaintMasterResponse]
  );
  const [addChiefComplaint, { isLoading: savingComplaint }] =
    useAddChiefComplaintMutation();
  const emptyComplaint = () => ({
    complaintId: "",
    duration: "",
    severity: "",
    onsetType: "",
    informantType: "Self",
  });
  const [complaint, setComplaint] = useState(emptyComplaint);
  const [complaintError, setComplaintError] = useState("");

  const saveComplaint = async () => {
    if (!complaint.complaintId) {
      setComplaintError(t("history.complaint.validation"));
      return;
    }
    setComplaintError("");
    try {
      await addChiefComplaint(
        buildCreatePayload({
          opVisitId,
          complaintText: complaint.complaintId,
          duration: complaint.duration || null,
          severity: complaint.severity ? Number(complaint.severity) : null,
          onsetType: complaint.onsetType || null,
          informantType: complaint.informantType,
        })
      ).unwrap();
      setComplaint(emptyComplaint());
      handleApiSuccess(t("history.complaint.added"));
      setDrawer(null);
    } catch (error) {
      handleApiError(error, t("history.complaint.addFailed"));
    }
  };

  // ── Present illness (this visit) — structured to the standard OLDCARTS
  // HPI elements (Onset, Location, Duration, Character, Aggravating/
  // Alleviating factors, Radiation, Timing, Severity), same as how
  // Epic/Cerner document History of Present Illness ──
  const { data: pihResponse, isFetching: loadingPih } =
    useGetPresentIllnessByVisitQuery(opVisitId, { skip: !opVisitId });
  const [addPresentIllness, { isLoading: savingPih }] =
    useAddPresentIllnessMutation();
  const [updatePresentIllness, { isLoading: updatingPih }] =
    useUpdatePresentIllnessMutation();
  const emptyPih = () => ({
    description: "",
    timeline: "",
    associatedSymptoms: "",
    onsetType: "",
    location: "",
    character: "",
    aggravatingFactors: "",
    alleviatingFactors: "",
    radiation: "",
    timing: "",
    severity: "",
  });
  const [pih, setPih] = useState(emptyPih);
  // Which saved entry (by id) the drawer is editing — null means "new entry".
  const [editingPihId, setEditingPihId] = useState<string | null>(null);
  const [pihError, setPihError] = useState("");

  // ── Past medical history (patient) ──
  const { data: medicalResponse, isFetching: loadingMedical } =
    useGetMedicalHistoryByPatientQuery(patientId, { skip: !patientId });
  const [addMedicalHistory, { isLoading: savingMedical }] =
    useAddMedicalHistoryMutation();
  const [updateMedicalHistory, { isLoading: updatingMedical }] =
    useUpdateMedicalHistoryMutation();
  const emptyMedical = () => ({
    historyType: HISTORY_TYPES[0],
    condition: "",
    status: HISTORY_STATUS[0],
    notes: "",
    diagnosedDate: "",
  });
  const [medical, setMedical] = useState(emptyMedical);
  const [editingMedicalId, setEditingMedicalId] = useState<string | null>(null);
  const [medicalError, setMedicalError] = useState("");
  const [medicalStatusFilter, setMedicalStatusFilter] = useState("All Status");
  const [medicalSearch, setMedicalSearch] = useState("");

  // ── Past surgical history (patient) — its own peer section (Cerner's
  // Histories component: Medical, Surgical, Family, Social, Obs/Gyn are
  // five separate tabs), backed by the same OPD_MedicalHistory table
  // (historyType === "Surgical"), but with its own field set: real surgical
  // history is Procedure/Date/Surgeon/Laterality/CPT code (Cerner's
  // Procedure History / Epic Chart Review), not Condition/Status like
  // Medical History — "Status" (Active/Resolved/Chronic) doesn't apply to
  // a completed procedure, so it's dropped for this form entirely.
  const emptySurgical = () => ({
    condition: "",
    diagnosedDate: "",
    surgeon: "",
    laterality: "",
    cptCode: "",
    notes: "",
  });
  const [surgical, setSurgical] = useState(emptySurgical);
  const [editingSurgicalId, setEditingSurgicalId] = useState<string | null>(
    null
  );
  const [surgicalError, setSurgicalError] = useState("");
  const [surgicalSearch, setSurgicalSearch] = useState("");

  // ── Obstetric/Gynecologic history (patient) — one structured record per
  // patient (same shape as Social History), not a list. Real fields: GTPAL
  // (Gravida/Term/Preterm/Abortions/Living — the standard obstetric-history
  // shorthand) plus LMP and menstrual history (menarche age, cycle length/
  // regularity/flow, dysmenorrhea).
  const { data: obgynResponse, isFetching: loadingObgyn } =
    useGetObstetricHistoryByPatientQuery(patientId, { skip: !patientId });
  const [addObstetricHistory, { isLoading: savingObgyn }] =
    useAddObstetricHistoryMutation();
  const emptyObgyn = () => ({
    lmp: "",
    gravida: "",
    termBirths: "",
    pretermBirths: "",
    abortions: "",
    livingChildren: "",
    menarcheAge: "",
    cycleLength: "",
    cycleRegularity: "",
    menstrualFlow: "",
    dysmenorrhea: false,
    notes: "",
  });
  const [obgyn, setObgyn] = useState(emptyObgyn);
  const [obgynError, setObgynError] = useState("");
  const obgynRecords = useMemo(
    () =>
      asList(obgynResponse)
        .slice()
        .sort((a: any, b: any) => {
          const da = a?.createdOn ? new Date(a.createdOn).getTime() : 0;
          const db = b?.createdOn ? new Date(b.createdOn).getTime() : 0;
          return db - da;
        }),
    [obgynResponse]
  );

  // Read-only here — just for the Social tab's count badge; the card itself
  // (rendered below) owns the same query, so this shares its RTK Query
  // cache entry rather than firing a second request.
  const { data: socialHistoryResponse } = useSocialHistoryByIdQuery(
    { id: patientId ?? "" },
    { skip: !patientId }
  );

  // ── Family history (patient) ──
  const { data: familyResponse, isFetching: loadingFamily } =
    useGetFamilyHistoryByPatientQuery(patientId, { skip: !patientId });
  const [addFamilyHistory, { isLoading: savingFamily }] =
    useAddFamilyHistoryMutation();
  const [updateFamilyHistory, { isLoading: updatingFamily }] =
    useUpdateFamilyHistoryMutation();
  const emptyFamily = () => ({
    relationship: RELATIONSHIPS[0],
    condition: "",
    ageOfOnset: "",
    isDeceased: false,
    ageAtDeath: "",
    causeOfDeath: "",
  });
  const [family, setFamily] = useState(emptyFamily);
  const [editingFamilyId, setEditingFamilyId] = useState<string | null>(null);
  const [familyError, setFamilyError] = useState("");
  const [familyRelFilter, setFamilyRelFilter] = useState("All Relationships");
  const [familySearch, setFamilySearch] = useState("");

  // ── Immunization history (patient) ──
  const { data: immunizationResponse, isFetching: loadingImmunization } =
    useGetImmunizationsByPatientQuery(patientId, { skip: !patientId });
  const [addImmunization, { isLoading: savingImmunization }] =
    useAddImmunizationMutation();
  const [updateImmunization, { isLoading: updatingImmunization }] =
    useUpdateImmunizationMutation();
  const emptyImmunization = () => ({
    vaccineName: "",
    doseNumber: "",
    administeredDate: "",
    nextDueDate: "",
    site: "",
    route: "",
    manufacturer: "",
    lotNumber: "",
  });
  const [immunization, setImmunization] = useState(emptyImmunization);
  const [editingImmunizationId, setEditingImmunizationId] = useState<
    string | null
  >(null);
  const [immunizationError, setImmunizationError] = useState("");

  // ── Review of systems (this visit) — lives here, not Examination, per
  // History Taking = HPI + ROS + Past History ──
  const { data: rosResponse, isFetching: loadingRos } =
    useGetReviewOfSystemsByVisitQuery(opVisitId, { skip: !opVisitId });
  const [addReviewOfSystems, { isLoading: savingRos }] =
    useAddReviewOfSystemsMutation();
  const [updateReviewOfSystems, { isLoading: updatingRos }] =
    useUpdateReviewOfSystemsMutation();
  const [addReviewOfSystemsBulk, { isLoading: savingRosBulk }] =
    useAddReviewOfSystemsBulkMutation();
  const emptyRos = () => ({
    systemName: BODY_SYSTEMS[0],
    hasSymptoms: false,
    symptoms: "",
    notes: "",
  });
  const [ros, setRos] = useState(emptyRos);
  const [rosError, setRosError] = useState("");
  // Which saved entry (by id) the drawer is editing — null means "new entry".
  // Set/cleared by openRosForEdit/openRosForNew below, never directly.
  const [editingRosId, setEditingRosId] = useState<string | null>(null);

  const rosRows = useMemo(
    () =>
      asList(rosResponse).map((item: any) => ({
        id: item?.id,
        system: item?.systemName || "-",
        hasSymptoms: !!item?.hasSymptoms,
        symptoms: item?.symptoms || "-",
        notes: item?.notes || "-",
      })),
    [rosResponse]
  );

  // Open the drawer pre-filled from an existing entry — this is the fix for
  // the backfill bug: clicking a reviewed system used to only set the System
  // dropdown and leave Symptom Status/Symptoms/Notes at their blank defaults,
  // and Save had no update path at all, so it silently created a duplicate
  // row instead of editing the one you clicked.
  const openRosForEdit = (row: (typeof rosRows)[number]) => {
    setRos({
      systemName: row.system,
      hasSymptoms: row.hasSymptoms,
      symptoms: row.symptoms === "-" ? "" : row.symptoms,
      notes: row.notes === "-" ? "" : row.notes,
    });
    setEditingRosId(row.id ?? null);
    setRosError("");
    setDrawer("ros");
  };

  // Open the drawer for a brand-new entry, optionally pre-selecting a system
  // (e.g. the "+" quick-action on a not-yet-reviewed system in the grid).
  // Defaults to the first not-yet-reviewed system rather than always
  // BODY_SYSTEMS[0] — every system should have exactly one entry per visit,
  // so a "new entry" flow should never default onto one that's already done.
  const openRosForNew = (systemName?: string) => {
    setRos({
      ...emptyRos(),
      systemName: systemName ?? remainingSystems[0] ?? BODY_SYSTEMS[0],
    });
    setEditingRosId(null);
    setRosError("");
    setDrawer("ros");
  };

  // Only the systems with something to actually read — see the detail-row
  // comment below for why "reviewed, negative" isn't repeated here too.
  const symptomaticRos = useMemo(
    () => rosRows.filter((r) => r.hasSymptoms),
    [rosRows]
  );

  const saveRos = async () => {
    if (ros.hasSymptoms && !ros.symptoms.trim()) {
      setRosError(t("history.ros.validation"));
      return;
    }
    setRosError("");
    try {
      if (editingRosId) {
        await updateReviewOfSystems(
          buildUpdatePayload({ id: editingRosId, opVisitId, ...ros })
        ).unwrap();
        handleApiSuccess(t("history.ros.updated"));
      } else {
        await addReviewOfSystems(
          buildCreatePayload({ opVisitId, ...ros })
        ).unwrap();
        handleApiSuccess(t("history.ros.saved"));
      }
      setRos(emptyRos());
      setEditingRosId(null);
    } catch (error) {
      handleApiError(error, t("history.ros.saveFailed"));
    }
  };

  // Which systems already have a saved entry this visit, and which are still
  // outstanding — drives both the completeness badge and the bulk-negative action.
  const reviewedSystemNames = useMemo(
    () => new Set(rosRows.map((r) => r.system)),
    [rosRows]
  );
  const remainingSystems = useMemo(
    () => BODY_SYSTEMS.filter((s) => !reviewedSystemNames.has(s)),
    [reviewedSystemNames]
  );

  // "Mark remaining systems negative" — the standard ROS shortcut (Epic and
  // Cerner both have an equivalent) for the common case where most systems
  // are unremarkable, instead of opening the drawer once per system.
  const markRemainingNegative = async () => {
    if (remainingSystems.length === 0) return;
    try {
      await addReviewOfSystemsBulk(
        remainingSystems.map((systemName) =>
          buildCreatePayload({
            opVisitId,
            systemName,
            hasSymptoms: false,
            symptoms: "",
            notes: "",
          })
        )
      ).unwrap();
      handleApiSuccess(
        t("history.ros.markedNegative", { count: remainingSystems.length })
      );
    } catch (error) {
      handleApiError(error, t("history.ros.markRemainingFailed"));
    }
  };

  // Quick single-system negative — same idea as the bulk action, for one
  // system at a time straight from the grid, no drawer needed.
  const markSystemNegative = async (systemName: string) => {
    try {
      await addReviewOfSystems(
        buildCreatePayload({
          opVisitId,
          systemName,
          hasSymptoms: false,
          symptoms: "",
          notes: "",
        })
      ).unwrap();
      handleApiSuccess(
        t("history.ros.systemMarkedNegative", { system: sysLabel(systemName) })
      );
    } catch (error) {
      handleApiError(error, t("history.ros.markSystemFailed"));
    }
  };

  const toggleRosSymptom = (symptom: string) => {
    const current = ros.symptoms
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const adding = !current.includes(symptom);
    const next = adding
      ? [...current, symptom]
      : current.filter((s) => s !== symptom);
    // Picking a symptom implies the system is symptomatic; it doesn't flip
    // back to "no symptoms" on removal in case other free-typed text remains.
    setRos({
      ...ros,
      symptoms: next.join(", "),
      hasSymptoms: adding ? true : ros.hasSymptoms,
    });
  };

  // ── Derived rows ──
  const pihRows = useMemo(
    () =>
      asList(pihResponse).map((item: any) => ({
        id: item?.id,
        description: item?.description || "-",
        timeline: item?.timeline || "-",
        symptoms: item?.associatedSymptoms || "-",
        onsetType: item?.onsetType || "",
        location: item?.location || "",
        character: item?.character || "",
        aggravatingFactors: item?.aggravatingFactors || "",
        alleviatingFactors: item?.alleviatingFactors || "",
        radiation: item?.radiation || "",
        timing: item?.timing || "",
        severity: item?.severity ?? null,
        createdOn: item?.createdOn || null,
      })),
    [pihResponse]
  );

  const medicalRows = useMemo(
    () =>
      asList(medicalResponse).map((item: any) => ({
        id: item?.id,
        type: item?.historyType || "-",
        condition: item?.condition || "-",
        status: item?.status || "-",
        notes: item?.notes || "",
        diagnosedDate: item?.diagnosedDate || "",
        surgeon: item?.surgeon || "",
        laterality: item?.laterality || "",
        cptCode: item?.cptCode || "",
        createdOn: item?.createdOn || null,
      })),
    [medicalResponse]
  );

  const familyRows = useMemo(
    () =>
      asList(familyResponse).map((item: any) => ({
        id: item?.id,
        relationship: item?.relationship || "-",
        condition: item?.condition || "-",
        ageOfOnset: item?.ageOfOnset ?? "-",
        isDeceased: !!item?.isDeceased,
        ageAtDeath: item?.ageAtDeath ?? null,
        causeOfDeath: item?.causeOfDeath || "",
        createdOn: item?.createdOn || null,
      })),
    [familyResponse]
  );

  const immunizationRows = useMemo(
    () =>
      asList(immunizationResponse).map((item: any) => ({
        id: item?.id,
        vaccineName: item?.vaccineName || "-",
        doseNumber: item?.doseNumber ?? null,
        administeredDate: item?.administeredDate || "",
        nextDueDate: item?.nextDueDate || "",
        site: item?.site || "",
        route: item?.route || "",
        manufacturer: item?.manufacturer || "",
        lotNumber: item?.lotNumber || "",
      })),
    [immunizationResponse]
  );

  // The shared OPD_MedicalHistory list splits into Medical History (this
  // card) and Surgical History (its own card, rendered separately below
  // with a different field set — see the `surgical` state above).
  const medicalOnlyRows = useMemo(
    () =>
      medicalRows.filter(
        (r) => r.type !== "Surgical" && r.type !== "Obstetric"
      ),
    [medicalRows]
  );
  const surgicalRows = useMemo(
    () => medicalRows.filter((r) => r.type === "Surgical"),
    [medicalRows]
  );

  const filteredMedical = useMemo(
    () =>
      medicalOnlyRows.filter((r) => {
        const matchStatus =
          medicalStatusFilter === "All Status" ||
          r.status === medicalStatusFilter;
        const matchSearch =
          !medicalSearch ||
          r.condition.toLowerCase().includes(medicalSearch.toLowerCase());
        return matchStatus && matchSearch;
      }),
    [medicalOnlyRows, medicalStatusFilter, medicalSearch]
  );
  const filteredSurgical = useMemo(
    () =>
      surgicalRows.filter(
        (r) =>
          !surgicalSearch ||
          r.condition.toLowerCase().includes(surgicalSearch.toLowerCase())
      ),
    [surgicalRows, surgicalSearch]
  );

  const filteredFamily = useMemo(
    () =>
      familyRows.filter((r) => {
        const matchRel =
          familyRelFilter === "All Relationships" ||
          r.relationship === familyRelFilter;
        const matchSearch =
          !familySearch ||
          r.condition.toLowerCase().includes(familySearch.toLowerCase());
        return matchRel && matchSearch;
      }),
    [familyRows, familyRelFilter, familySearch]
  );

  const filteredPih = pihRows;

  const isLoading =
    loadingPih || loadingMedical || loadingFamily || loadingImmunization;

  // isEmpty is kept only as a data-state indicator for the subtitle text.
  // It must NOT control tab visibility, section rendering, or Add buttons.
  const isEmpty =
    !isLoading &&
    chiefComplaints.length === 0 &&
    pihRows.length === 0 &&
    rosRows.length === 0 &&
    medicalRows.length === 0 &&
    surgicalRows.length === 0 &&
    familyRows.length === 0 &&
    immunizationRows.length === 0 &&
    obgynRecords.length === 0 &&
    !socialHistoryResponse?.[0];

  // Section visibility depends only on the selected tab and the
  // "Show all at once" checkbox — never on whether data exists.
  const sectionVisible = (id: string) =>
    showAllSections || activeSection === id;

  // Per-tab counts, shown as a badge on each pill — replaces the old
  // "Quick Insights" stats strip (Active Concerns/Resolved Conditions/
  // Family Risk Factors), which wasn't based on any real Epic/Cerner
  // pattern and, once sections became tabs, ended up reporting on whatever
  // tab wasn't currently open. A count badge is contextual to its own
  // section instead.
  const sectionCounts: Record<string, number> = {
    complaint: chiefComplaints.length,
    pih: pihRows.length,
    ros: rosRows.length,
    medical: medicalOnlyRows.length,
    surgical: surgicalRows.length,
    family: familyRows.length,
    social: socialHistoryResponse?.[0] ? 1 : 0,
    obgyn: obgynRecords.length,
    immunization: immunizationRows.length,
  };

  // Open the drawer pre-filled from an existing entry.
  const openPihForEdit = (row: (typeof pihRows)[number]) => {
    setPih({
      description: row.description === "-" ? "" : row.description,
      timeline: row.timeline === "-" ? "" : row.timeline,
      associatedSymptoms: row.symptoms === "-" ? "" : row.symptoms,
      onsetType: row.onsetType,
      location: row.location,
      character: row.character,
      aggravatingFactors: row.aggravatingFactors,
      alleviatingFactors: row.alleviatingFactors,
      radiation: row.radiation,
      timing: row.timing,
      severity: row.severity != null ? String(row.severity) : "",
    });
    setEditingPihId(row.id ?? null);
    setPihError("");
    setDrawer("pih");
  };

  const openPihForNew = () => {
    setPih(emptyPih());
    setEditingPihId(null);
    setPihError("");
    setDrawer("pih");
  };

  // ── Save handlers (POST) ──
  const savePih = async () => {
    if (!pih.description.trim()) {
      setPihError(t("history.pih.validation"));
      return;
    }
    setPihError("");
    const payload = {
      ...pih,
      severity: pih.severity ? Number(pih.severity) : null,
      isActive: true,
    };
    try {
      if (editingPihId) {
        await updatePresentIllness(
          buildUpdatePayload({ id: editingPihId, opVisitId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.pih.updated"));
      } else {
        await addPresentIllness(
          buildCreatePayload({ opVisitId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.pih.saved"));
      }
      setPih(emptyPih());
      setEditingPihId(null);
      setDrawer(null);
    } catch (error) {
      handleApiError(error, t("history.pih.saveFailed"));
    }
  };

  // yyyy-MM-dd for <input type="date">, from an ISO datetime or empty.
  // A direct string slice, not a Date round-trip: the backend returns
  // datetime strings with no timezone suffix (e.g. "2026-09-20T00:00:00"),
  // which `new Date(...)` parses as LOCAL time — shifting the calendar date
  // by a day in any timezone ahead of UTC. Slicing avoids that entirely.
  const toDateInput = (iso?: string | null) => (iso ? iso.slice(0, 10) : "");

  const openMedicalForNew = (historyType: string = HISTORY_TYPES[0]) => {
    setMedical({ ...emptyMedical(), historyType });
    setEditingMedicalId(null);
    setMedicalError("");
    setDrawer("medical");
  };

  const openMedicalForEdit = (row: (typeof medicalRows)[number]) => {
    setMedical({
      historyType: row.type === "-" ? HISTORY_TYPES[0] : row.type,
      condition: row.condition === "-" ? "" : row.condition,
      status: row.status === "-" ? HISTORY_STATUS[0] : row.status,
      notes: row.notes,
      diagnosedDate: toDateInput(row.diagnosedDate),
    });
    setEditingMedicalId(row.id ?? null);
    setMedicalError("");
    setDrawer("medical");
  };

  const saveMedical = async () => {
    if (!medical.condition.trim()) {
      setMedicalError(t("history.medical.validation"));
      return;
    }
    setMedicalError("");
    const payload = {
      ...medical,
      diagnosedDate: medical.diagnosedDate
        ? new Date(medical.diagnosedDate).toISOString()
        : null,
      isActive: true,
    };
    try {
      if (editingMedicalId) {
        await updateMedicalHistory(
          buildUpdatePayload({ id: editingMedicalId, patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.medical.updated"));
      } else {
        await addMedicalHistory(
          buildCreatePayload({ patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.medical.saved"));
      }
      setMedical(emptyMedical());
      setEditingMedicalId(null);
      setDrawer(null);
    } catch (error) {
      handleApiError(error, t("history.medical.saveFailed"));
    }
  };

  const openSurgicalForNew = () => {
    setSurgical(emptySurgical());
    setEditingSurgicalId(null);
    setSurgicalError("");
    setDrawer("surgical");
  };

  const openSurgicalForEdit = (row: (typeof surgicalRows)[number]) => {
    setSurgical({
      condition: row.condition === "-" ? "" : row.condition,
      diagnosedDate: toDateInput(row.diagnosedDate),
      surgeon: row.surgeon,
      laterality: row.laterality,
      cptCode: row.cptCode,
      notes: row.notes,
    });
    setEditingSurgicalId(row.id ?? null);
    setSurgicalError("");
    setDrawer("surgical");
  };

  const saveSurgical = async () => {
    if (!surgical.condition.trim()) {
      setSurgicalError(t("history.surgical.validation"));
      return;
    }
    setSurgicalError("");
    const payload = {
      historyType: "Surgical",
      condition: surgical.condition,
      diagnosedDate: surgical.diagnosedDate
        ? new Date(surgical.diagnosedDate).toISOString()
        : null,
      surgeon: surgical.surgeon || null,
      laterality: surgical.laterality || null,
      cptCode: surgical.cptCode || null,
      notes: surgical.notes || null,
      isActive: true,
    };
    try {
      if (editingSurgicalId) {
        await updateMedicalHistory(
          buildUpdatePayload({ id: editingSurgicalId, patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.surgical.updated"));
      } else {
        await addMedicalHistory(
          buildCreatePayload({ patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.surgical.saved"));
      }
      setSurgical(emptySurgical());
      setEditingSurgicalId(null);
      setDrawer(null);
    } catch (error) {
      handleApiError(error, t("history.surgical.saveFailed"));
    }
  };

  const openObgynDrawer = () => {
    setObgyn(emptyObgyn());
    setObgynError("");
    setDrawer("obgyn");
  };

  const saveObgyn = async () => {
    setObgynError("");
    const toInt = (v: string) => (v ? Number(v) : null);
    const payload = {
      patientId,
      lmp: obgyn.lmp ? new Date(obgyn.lmp).toISOString() : null,
      gravida: toInt(obgyn.gravida),
      termBirths: toInt(obgyn.termBirths),
      pretermBirths: toInt(obgyn.pretermBirths),
      abortions: toInt(obgyn.abortions),
      livingChildren: toInt(obgyn.livingChildren),
      menarcheAge: toInt(obgyn.menarcheAge),
      cycleLength: toInt(obgyn.cycleLength),
      cycleRegularity: obgyn.cycleRegularity || null,
      menstrualFlow: obgyn.menstrualFlow || null,
      dysmenorrhea: obgyn.dysmenorrhea,
      notes: obgyn.notes || null,
      isActive: true,
      isDelete: false,
    };
    try {
      await addObstetricHistory(buildCreatePayload(payload)).unwrap();
      handleApiSuccess(t("history.obgyn.recorded"));
      setObgyn(emptyObgyn());
      setDrawer(null);
    } catch (error) {
      handleApiError(error, t("history.obgyn.saveFailed"));
    }
  };

  const openFamilyForNew = () => {
    setFamily(emptyFamily());
    setEditingFamilyId(null);
    setFamilyError("");
    setDrawer("family");
  };

  const openFamilyForEdit = (row: (typeof familyRows)[number]) => {
    setFamily({
      relationship:
        row.relationship === "-" ? RELATIONSHIPS[0] : row.relationship,
      condition: row.condition === "-" ? "" : row.condition,
      ageOfOnset: row.ageOfOnset === "-" ? "" : String(row.ageOfOnset),
      isDeceased: row.isDeceased,
      ageAtDeath: row.ageAtDeath != null ? String(row.ageAtDeath) : "",
      causeOfDeath: row.causeOfDeath,
    });
    setEditingFamilyId(row.id ?? null);
    setFamilyError("");
    setDrawer("family");
  };

  const saveFamily = async () => {
    if (!family.condition.trim()) {
      setFamilyError(t("history.family.validation"));
      return;
    }
    setFamilyError("");
    const payload = {
      relationship: family.relationship,
      condition: family.condition,
      ageOfOnset: family.ageOfOnset ? Number(family.ageOfOnset) : null,
      isDeceased: family.isDeceased,
      ageAtDeath:
        family.isDeceased && family.ageAtDeath
          ? Number(family.ageAtDeath)
          : null,
      causeOfDeath: family.isDeceased ? family.causeOfDeath : null,
      isActive: true,
    };
    try {
      if (editingFamilyId) {
        await updateFamilyHistory(
          buildUpdatePayload({ id: editingFamilyId, patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.family.updated"));
      } else {
        await addFamilyHistory(
          buildCreatePayload({ patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.family.saved"));
      }
      setFamily(emptyFamily());
      setEditingFamilyId(null);
      setDrawer(null);
    } catch (error) {
      handleApiError(error, t("history.family.saveFailed"));
    }
  };

  const openImmunizationForNew = () => {
    setImmunization(emptyImmunization());
    setEditingImmunizationId(null);
    setImmunizationError("");
    setDrawer("immunization");
  };

  const openImmunizationForEdit = (row: (typeof immunizationRows)[number]) => {
    setImmunization({
      vaccineName: row.vaccineName === "-" ? "" : row.vaccineName,
      doseNumber: row.doseNumber != null ? String(row.doseNumber) : "",
      administeredDate: toDateInput(row.administeredDate),
      nextDueDate: toDateInput(row.nextDueDate),
      site: row.site,
      route: row.route,
      manufacturer: row.manufacturer,
      lotNumber: row.lotNumber,
    });
    setEditingImmunizationId(row.id ?? null);
    setImmunizationError("");
    setDrawer("immunization");
  };

  const saveImmunization = async () => {
    if (!immunization.vaccineName.trim()) {
      setImmunizationError(t("history.immunization.validation"));
      return;
    }
    setImmunizationError("");
    const payload = {
      ...immunization,
      doseNumber: immunization.doseNumber
        ? Number(immunization.doseNumber)
        : null,
      administeredDate: immunization.administeredDate
        ? new Date(immunization.administeredDate).toISOString()
        : null,
      nextDueDate: immunization.nextDueDate
        ? new Date(immunization.nextDueDate).toISOString()
        : null,
      isActive: true,
    };
    try {
      if (editingImmunizationId) {
        await updateImmunization(
          buildUpdatePayload({
            id: editingImmunizationId,
            patientId,
            ...payload,
          })
        ).unwrap();
        handleApiSuccess(t("history.immunization.updated"));
      } else {
        await addImmunization(
          buildCreatePayload({ patientId, ...payload })
        ).unwrap();
        handleApiSuccess(t("history.immunization.recorded"));
      }
      setImmunization(emptyImmunization());
      setEditingImmunizationId(null);
      setDrawer(null);
    } catch (error) {
      handleApiError(error, t("history.immunization.saveFailed"));
    }
  };

  // ── Render ──
  return (
    <div className="space-y-6 p-5">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-primary">
            {t("history.title")}
          </h2>
          <p className="text-sm text-slate-500">
            {isEmpty ? t("history.subtitleEmpty") : t("history.subtitleFilled")}
          </p>
        </div>

        {/* No top-level "Add ▾" menu or global search here — every section
            below (Present Illness, Review of Systems, Past Medical/Family
            History) already has its own inline add action and, where it has
            enough entries to need it, its own local search/filter. A second
            set of controls up here duplicated both without adding anything. */}
      </div>

      {/* Sub-tabs — always visible after loading, regardless of whether
          the patient has any history data. The tabs are structural navigation,
          not data-dependent components. */}
      {!isLoading && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap gap-1.5">
            {HISTORY_SECTIONS.map((s) => {
              const isActive = !showAllSections && activeSection === s.id;
              const count = sectionCounts[s.id] ?? 0;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setActiveSection(s.id);
                    if (showAllSections) setShowAllSections(false);
                  }}
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition ${
                    isActive
                      ? "bg-red-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  } ${showAllSections ? "opacity-50" : ""}`}
                >
                  {t(`history.sections.${s.id}`)}
                  {count > 0 && (
                    <span
                      className={`rounded-full px-1.5 text-[10px] font-semibold ${
                        isActive
                          ? "bg-white/25 text-white"
                          : "bg-slate-300 text-slate-700"
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <label className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-slate-500">
            <input
              type="checkbox"
              checked={showAllSections}
              onChange={(e) => setShowAllSections(e.target.checked)}
              className="h-3.5 w-3.5 accent-red-600"
            />
            {t("history.showAll")}
          </label>
        </div>
      )}

      {/* Social History — lives alongside Past Medical/Family History as one
          of the four History Taking categories (Medical/Surgical/Family/Social) */}
      {sectionVisible("social") && (
        <SocialHistoryCard patientId={patientId} editable />
      )}

      {/* Review of Systems — patient-reported symptom inventory by body
          system. Distinct from the Examination tab's Systemic Examination
          (doctor's observed findings): this is subjective, that's objective. */}
      {sectionVisible("ros") && (
        <div className="rounded-xl border border-slate-100 bg-white">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-2">
                <Info size={18} className="text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-800">
                  {t("history.sections.ros")}
                </h3>
                <p className="text-xs text-slate-500">
                  {t("history.ros.progress", {
                    done: BODY_SYSTEMS.length - remainingSystems.length,
                    total: BODY_SYSTEMS.length,
                  })}
                  {remainingSystems.length === 0
                    ? ` — ${t("history.ros.complete")}`
                    : ""}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {remainingSystems.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  className="flex items-center gap-1.5"
                  onClick={markRemainingNegative}
                  disabled={savingRosBulk}
                  title={t("history.ros.markRemainingTitle", {
                    count: remainingSystems.length,
                  })}
                >
                  {savingRosBulk ? (
                    <span className="flex items-center gap-1.5">
                      <Loader2 size={14} className="animate-spin" />{" "}
                      {t("common.saving")}
                    </span>
                  ) : (
                    t("history.ros.markRemaining", {
                      count: remainingSystems.length,
                    })
                  )}
                </Button>
              )}
              {remainingSystems.length > 0 && (
                <Button
                  type="button"
                  variant="danger"
                  className="flex items-center gap-1.5"
                  onClick={() => openRosForNew()}
                >
                  <Plus size={16} />
                  {t("history.ros.addReview")}
                </Button>
              )}
            </div>
          </div>

          {/* System status grid — at-a-glance completeness, and a one-click
            negative for any single system that doesn't need the drawer. */}
          <div className="flex flex-wrap gap-2 border-b border-slate-100 p-4">
            {BODY_SYSTEMS.map((system) => {
              const row = rosRows.find((r) => r.system === system);
              if (!row) {
                return (
                  <div
                    key={system}
                    className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-200 bg-slate-50/60 px-2.5 py-1.5 text-xs"
                  >
                    <span className="text-slate-500">{sysLabel(system)}</span>
                    <button
                      type="button"
                      onClick={() => markSystemNegative(system)}
                      className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-medium text-slate-500 transition hover:border-green-300 hover:text-green-600"
                      title={t("history.ros.markSystemNegativeTitle", {
                        system: sysLabel(system),
                      })}
                    >
                      {t("history.ros.negative")}
                    </button>
                    <button
                      type="button"
                      onClick={() => openRosForNew(system)}
                      className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-medium text-slate-500 transition hover:border-orange-300 hover:text-orange-600"
                      title={t("history.ros.documentSymptomsTitle", {
                        system: sysLabel(system),
                      })}
                    >
                      +
                    </button>
                  </div>
                );
              }
              return (
                <button
                  key={system}
                  type="button"
                  onClick={() => openRosForEdit(row)}
                  title={
                    row.hasSymptoms
                      ? t("history.ros.symptomsClickEdit", {
                          symptoms: symptomsText(system, row.symptoms),
                        })
                      : t("history.ros.negativeClickEdit")
                  }
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                    row.hasSymptoms
                      ? "border-orange-200 bg-orange-50 text-orange-700 hover:bg-orange-100"
                      : "border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                  }`}
                >
                  {sysLabel(system)} {row.hasSymptoms ? "•" : "✓"}
                </button>
              );
            })}
          </div>

          {/* Detail rows only for systems that actually have something to say —
            the grid above already covers "reviewed, negative" for the rest,
            so repeating all of them here again was pure scroll bloat. */}
          {loadingRos ? (
            <div className="flex items-center justify-center gap-2 py-6 text-sm text-slate-400">
              <Loader2 size={16} className="animate-spin" />
              {t("history.ros.loading")}
            </div>
          ) : rosRows.length === 0 ? (
            <p className="p-4 text-center text-xs text-slate-400">
              {t("history.ros.emptyHint")}
            </p>
          ) : (
            symptomaticRos.length > 0 && (
              <div className="divide-y divide-slate-50 border-t border-slate-100">
                {symptomaticRos.map((row, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => openRosForEdit(row)}
                    className="block w-full px-4 py-2.5 text-start transition hover:bg-slate-50"
                    title={t("history.common.clickToEdit")}
                  >
                    <div className="flex items-baseline gap-2">
                      <span className="text-xs font-semibold text-slate-700">
                        {sysLabel(row.system)}:
                      </span>
                      <span className="text-sm text-slate-600">
                        {symptomsText(row.system, row.symptoms)}
                      </span>
                    </div>
                    {row.notes !== "-" && (
                      <p className="mt-0.5 text-xs text-slate-400">
                        {t("history.ros.note", { note: row.notes })}
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-100 bg-white py-16 text-sm text-slate-400">
          <Loader2 size={16} className="animate-spin" />
          {t("history.loading")}
        </div>
      ) : (
        // ── Always render sections — each handles its own empty state ──
        <>
          {/* Chief Complaint — usually nurse-recorded at triage; the doctor
              can also add one elicited during the consult */}
          {sectionVisible("complaint") && (
            <div className="mb-4 rounded-xl border border-slate-100 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-blue-100 p-2">
                    <Stethoscope size={18} className="text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {t("history.sections.complaint")}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {t("history.complaint.subtitle")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setComplaint(emptyComplaint());
                    setComplaintError("");
                    setDrawer("complaint");
                  }}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-500 hover:text-white cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>

              {chiefComplaints.length === 0 ? (
                <SectionEmptyState
                  icon={Stethoscope}
                  title={t("history.complaint.emptyTitle")}
                  description={t("history.complaint.emptyDesc")}
                  actionLabel={t("history.complaint.add")}
                  onAction={() => {
                    setComplaint(emptyComplaint());
                    setComplaintError("");
                    setDrawer("complaint");
                  }}
                  tone="red"
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {chiefComplaints.map((c: any, i: number) => (
                    <div
                      key={c?.id ?? i}
                      className="grid gap-2 p-5 sm:grid-cols-4"
                    >
                      <div className="sm:col-span-3">
                        <p className="flex items-center gap-2 text-sm font-medium text-slate-700">
                          {c?.complaintInfo?.complaintText || "-"}
                          {(c?.severity ?? null) !== null && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                                c.severity >= 7
                                  ? "bg-red-100 text-red-700"
                                  : c.severity >= 4
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              {t("history.common.severity")}{" "}
                              <bdi>{c.severity}/10</bdi>
                            </span>
                          )}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {[
                            c?.onsetType
                              ? optLabel(t, "onset", c.onsetType)
                              : "",
                            c?.duration,
                          ]
                            .filter(Boolean)
                            .join(" • ") || "-"}
                        </p>
                      </div>
                      <div className="text-xs text-slate-500 sm:text-end">
                        {t("history.complaint.reportedBy")}:{" "}
                        <span className="font-medium text-slate-700">
                          {optLabel(t, "informant", c?.informantType || "Self")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Present Illness */}
          {sectionVisible("pih") && (
            <div className="rounded-xl border border-slate-100 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-full bg-red-100 p-2">
                    <ClipboardList size={18} className="text-red-600" />
                  </div>
                  <div>
                    <h3 className="flex items-center gap-1.5 font-semibold text-slate-800">
                      {t("history.sections.pih")}
                      <Info size={13} className="text-slate-300" />
                    </h3>
                    <p className="text-xs text-slate-500">
                      {t("history.pih.subtitle")}
                    </p>
                  </div>
                </div>
                <button
                  onClick={openPihForNew}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-red-500 hover:text-white cursor-pointer"
                >
                  <Plus size={16} />
                </button>
              </div>

              {filteredPih.length === 0 ? (
                <SectionEmptyState
                  icon={ClipboardList}
                  title={t("history.pih.emptyTitle")}
                  description={t("history.pih.emptyDesc")}
                  actionLabel={t("history.pih.add")}
                  onAction={openPihForNew}
                  tone="red"
                />
              ) : (
                <div className="divide-y divide-slate-100">
                  {filteredPih.map((item, i) => {
                    const oldcarts = [
                      item.onsetType && {
                        label: t("history.pih.labels.onset"),
                        value: optLabel(t, "onset", item.onsetType),
                      },
                      item.location && {
                        label: t("history.pih.labels.location"),
                        value: item.location,
                      },
                      item.character && {
                        label: t("history.pih.labels.character"),
                        value: item.character,
                      },
                      item.aggravatingFactors && {
                        label: t("history.pih.labels.aggravating"),
                        value: item.aggravatingFactors,
                      },
                      item.alleviatingFactors && {
                        label: t("history.pih.labels.alleviating"),
                        value: item.alleviatingFactors,
                      },
                      item.radiation && {
                        label: t("history.pih.labels.radiation"),
                        value: item.radiation,
                      },
                      item.timing && {
                        label: t("history.pih.labels.timing"),
                        value: item.timing,
                      },
                      item.severity != null && {
                        label: t("history.pih.labels.severity"),
                        value: `${item.severity}/10`,
                      },
                    ].filter(Boolean) as { label: string; value: string }[];

                    return (
                      <button
                        key={item.id ?? i}
                        type="button"
                        onClick={() => openPihForEdit(item)}
                        className="grid w-full gap-4 p-5 text-start transition hover:bg-slate-50 sm:grid-cols-4"
                        title={t("history.common.clickToEdit")}
                      >
                        <div className="sm:col-span-3">
                          <p className="text-sm text-slate-700">
                            {item.description}
                          </p>
                          {oldcarts.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                              {oldcarts.map((o) => (
                                <span
                                  key={o.label}
                                  className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs"
                                >
                                  <span className="font-medium text-slate-500">
                                    {o.label}:
                                  </span>
                                  <span className="text-slate-700">
                                    <bdi>{o.value}</bdi>
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}
                          <p className="mt-2 text-xs text-slate-400">
                            {t("history.pih.addedOn", {
                              date: item.createdOn
                                ? formatDate(item.createdOn)
                                : t("history.pih.justNow"),
                            })}
                          </p>
                        </div>
                        <div className="space-y-2 text-xs text-slate-500 sm:col-span-1 sm:border-s sm:border-slate-100 sm:ps-4">
                          <p className="flex items-center gap-1.5">
                            <Clock size={13} />
                            {item.timeline}
                          </p>
                          <p>{item.symptoms}</p>
                          {i === 0 && (
                            <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                              {t("history.pih.current")}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Medical / Surgical / Family / Obstetric-Gynecologic — five peer
              sections per Cerner's Histories component (Social History is
              already rendered separately, higher up in this tab). Only
              grid-laid-out in "show all" mode — in tabbed mode exactly one
              of these renders, so it just takes the full row. */}
          <div className={showAllSections ? "grid gap-5 lg:grid-cols-2" : ""}>
            {sectionVisible("medical") && (
              <ConditionListCard
                title={t("history.medical.title")}
                icon={Stethoscope}
                tone="red"
                rows={medicalOnlyRows}
                filteredRows={filteredMedical}
                statusFilter={medicalStatusFilter}
                setStatusFilter={setMedicalStatusFilter}
                search={medicalSearch}
                setSearch={setMedicalSearch}
                // onAdd={openMedicalForNew}
                onAdd={() => openMedicalForNew("Medical")}
                onEditRow={openMedicalForEdit}
                emptyTitle={t("history.medical.emptyTitle")}
                emptyDescription={t("history.medical.emptyDesc")}
              />
            )}

            {/* Surgical — Procedure/Surgeon/Laterality/CPT, not Condition/
                Status (Cerner's Procedure History field set) */}
            {sectionVisible("surgical") && (
              <div className="rounded-xl border border-slate-100 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 p-4">
                  <h3 className="font-semibold text-slate-800">
                    {t("history.surgical.title")}
                  </h3>
                  <button
                    onClick={openSurgicalForNew}
                    className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                  >
                    <Plus size={14} />
                    {t("history.common.addHistory")}
                  </button>
                </div>

                {surgicalRows.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3">
                    <input
                      value={surgicalSearch}
                      onChange={(e) => setSurgicalSearch(e.target.value)}
                      placeholder={t("history.common.searchProcedure")}
                      className={`${filterClass} flex-1`}
                    />
                  </div>
                )}

                {surgicalRows.length === 0 ? (
                  <SectionEmptyState
                    icon={Scissors}
                    title={t("history.surgical.emptyTitle")}
                    description={t("history.surgical.emptyDesc")}
                    actionLabel={t("history.common.addHistory")}
                    onAction={openSurgicalForNew}
                    tone="orange"
                  />
                ) : filteredSurgical.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-400">
                    {t("history.common.noMatchSearch")}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500">
                        <tr>
                          <th className="p-3 text-start font-medium">
                            {t("history.surgical.procedure")}
                          </th>
                          <th className="text-start font-medium">
                            {t("history.surgical.surgeon")}
                          </th>
                          <th className="text-start font-medium">
                            {t("history.surgical.laterality")}
                          </th>
                          <th className="p-3 text-start font-medium">
                            {t("history.common.date")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSurgical.map((row, i) => (
                          <tr
                            key={row.id ?? i}
                            onClick={() => openSurgicalForEdit(row)}
                            title={t("history.common.clickToEdit")}
                            className="cursor-pointer border-t border-slate-50 hover:bg-slate-50"
                          >
                            <td className="p-3">
                              <p className="font-medium text-slate-800">
                                {row.condition}
                              </p>
                              {row.cptCode && (
                                <p className="text-xs text-slate-400">
                                  {t("history.surgical.cpt", {
                                    code: row.cptCode,
                                  })}
                                </p>
                              )}
                            </td>
                            <td className="text-xs text-slate-500">
                              {row.surgeon || "-"}
                            </td>
                            <td className="text-xs text-slate-500">
                              {row.laterality
                                ? optLabel(t, "laterality", row.laterality)
                                : "-"}
                            </td>
                            <td className="p-3 text-xs text-slate-400">
                              {row?.diagnosedDate
                                ? formatDateOnly(row?.diagnosedDate)
                                : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="border-t border-slate-50 p-2.5 text-end text-xs text-slate-400">
                      {t("history.common.showing", {
                        shown: filteredSurgical.length,
                        total: surgicalRows.length,
                      })}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Family */}
            {sectionVisible("family") && (
              <div className="rounded-xl border border-slate-100 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 p-4">
                  <h3 className="font-semibold text-slate-800">
                    {t("history.family.title")}
                  </h3>
                  <button
                    onClick={openFamilyForNew}
                    className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                  >
                    <Plus size={14} />
                    {t("history.common.addHistory")}
                  </button>
                </div>

                {familyRows.length > 0 && (
                  <div className="flex flex-wrap gap-2 border-b border-slate-100 p-3">
                    <select
                      value={familyRelFilter}
                      onChange={(e) => setFamilyRelFilter(e.target.value)}
                      className={filterClass}
                    >
                      <option value="All Relationships">
                        {t("history.common.allRelationships")}
                      </option>
                      {RELATIONSHIPS.map((r) => (
                        <option key={r} value={r}>
                          {optLabel(t, "relationship", r)}
                        </option>
                      ))}
                    </select>
                    <input
                      value={familySearch}
                      onChange={(e) => setFamilySearch(e.target.value)}
                      placeholder={t("history.common.searchCondition")}
                      className={`${filterClass} flex-1`}
                    />
                  </div>
                )}

                {familyRows.length === 0 ? (
                  <SectionEmptyState
                    icon={Users}
                    title={t("history.family.emptyTitle")}
                    description={t("history.family.emptyDesc")}
                    actionLabel={t("history.family.add")}
                    onAction={openFamilyForNew}
                    tone="orange"
                  />
                ) : filteredFamily.length === 0 ? (
                  <p className="p-6 text-center text-xs text-slate-400">
                    {t("history.common.noMatchFilters")}
                  </p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-slate-50 text-xs text-slate-500">
                        <tr>
                          <th className="p-3 text-start font-medium">
                            {t("history.family.relationship")}
                          </th>
                          <th className="text-start font-medium">
                            {t("history.common.condition")}
                          </th>
                          <th className="text-start font-medium">
                            {t("history.family.onsetAge")}
                          </th>
                          <th className="text-start font-medium">
                            {t("history.common.status")}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredFamily.map((row, i) => (
                          <tr
                            key={i}
                            onClick={() => openFamilyForEdit(row)}
                            title={t("history.common.clickToEdit")}
                            className="cursor-pointer border-t border-slate-50 hover:bg-slate-50"
                          >
                            <td className="p-3 font-medium text-slate-800">
                              {optLabel(t, "relationship", row.relationship)}
                            </td>
                            <td>{row.condition}</td>
                            <td>{row.ageOfOnset}</td>
                            <td>
                              {row.isDeceased ? (
                                <span
                                  className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
                                  title={
                                    [
                                      row.ageAtDeath
                                        ? t("history.family.ageAtDeathTitle", {
                                            age: row.ageAtDeath,
                                          })
                                        : null,
                                      row.causeOfDeath
                                        ? t("history.family.causeTitle", {
                                            cause: row.causeOfDeath,
                                          })
                                        : null,
                                    ]
                                      .filter(Boolean)
                                      .join(" • ") || undefined
                                  }
                                >
                                  {t("history.family.deceased")}
                                  {row.ageAtDeath ? ` (${row.ageAtDeath})` : ""}
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
                                  {t("history.family.living")}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <p className="border-t border-slate-50 p-2.5 text-end text-xs text-slate-400">
                      {t("history.common.showing", {
                        shown: filteredFamily.length,
                        total: familyRows.length,
                      })}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Obstetric/Gynecologic — append-only list of GTPAL/LMP/
                menstrual records; newest first, with a "Current" badge on
                index 0. Rows are read-only — no edit action. */}
            {sectionVisible("obgyn") && (
              <div className="rounded-xl border border-slate-100 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 p-4">
                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {t("history.obgyn.title")}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {t("history.obgyn.subtitle")}
                    </p>
                  </div>
                  <button
                    onClick={openObgynDrawer}
                    title={t("common.add")}
                    className="rounded-lg border border-slate-200 p-1.5 text-slate-500 hover:bg-red-500 hover:text-white"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                {obgynRecords.length === 0 ? (
                  <SectionEmptyState
                    icon={Baby}
                    tone="orange"
                    title={t("history.obgyn.notRecorded")}
                    description={t("history.obgyn.subtitle")}
                    actionLabel={t("common.add")}
                    onAction={openObgynDrawer}
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {obgynRecords.map((rec: any, i: number) => (
                      <div key={rec?.id ?? i} className="p-4">
                        <div className="mb-2 flex items-center gap-2">
                          <span className="text-xs text-slate-400">
                            {formatDate(rec.createdOn)}
                          </span>
                          {i === 0 && (
                            <span className="inline-block rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-700">
                              {t("history.pih.current")}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                            <Baby size={13} className="text-orange-500" />
                            <bdi className="font-semibold text-slate-800">
                              G{rec.gravida ?? "-"} T{rec.termBirths ?? "-"} P
                              {rec.pretermBirths ?? "-"} A{rec.abortions ?? "-"}{" "}
                              L{rec.livingChildren ?? "-"}
                            </bdi>
                          </span>
                          {rec.lmp && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                              <span className="font-medium text-slate-500">
                                {t("history.obgyn.lmpShort")}
                              </span>
                              <span className="text-slate-800">
                                {formatDateOnly(rec.lmp, lang)}
                              </span>
                            </span>
                          )}
                          {rec.menarcheAge != null && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                              <span className="font-medium text-slate-500">
                                {t("history.obgyn.menarche")}
                              </span>
                              <span className="text-slate-800">
                                {t("history.obgyn.yearsShort", {
                                  value: rec.menarcheAge,
                                })}
                              </span>
                            </span>
                          )}
                          {rec.cycleLength != null && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                              <span className="font-medium text-slate-500">
                                {t("history.obgyn.cycle")}
                              </span>
                              <span className="text-slate-800">
                                {t("history.obgyn.daysShort", {
                                  value: rec.cycleLength,
                                })}
                                {rec.cycleRegularity
                                  ? ` · ${optLabel(
                                      t,
                                      "cycleRegularity",
                                      rec.cycleRegularity
                                    )}`
                                  : ""}
                              </span>
                            </span>
                          )}
                          {rec.menstrualFlow && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                              <span className="font-medium text-slate-500">
                                {t("history.obgyn.flow")}
                              </span>
                              <span className="text-slate-800">
                                {optLabel(
                                  t,
                                  "menstrualFlow",
                                  rec.menstrualFlow
                                )}
                              </span>
                            </span>
                          )}
                          {rec.dysmenorrhea && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
                              <span className="text-slate-800">
                                {t("history.obgyn.dysmenorrhea")}
                              </span>
                            </span>
                          )}
                        </div>
                        {rec.notes && (
                          <p className="mt-2 text-xs text-slate-400">
                            {rec.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Immunization History — standard component of comprehensive
              history-taking alongside Medical/Surgical/Family/Social
              (Epic/Cerner both document it here) */}

          {sectionVisible("immunization") && (
            <div className="rounded-xl border border-slate-100 bg-white">
              <div className="flex items-center justify-between border-b border-slate-100 p-4">
                <h3 className="font-semibold text-slate-800">
                  {t("history.immunization.title")}
                </h3>
                <button
                  onClick={openImmunizationForNew}
                  className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                >
                  <Plus size={14} />
                  {t("history.immunization.add")}
                </button>
              </div>

              {immunizationRows.length === 0 ? (
                <SectionEmptyState
                  icon={Syringe}
                  title={t("history.immunization.emptyTitle")}
                  description={t("history.immunization.emptyDesc")}
                  actionLabel={t("history.immunization.add")}
                  onAction={openImmunizationForNew}
                  tone="red"
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="p-3 text-start font-medium">
                          {t("history.immunization.vaccine")}
                        </th>
                        <th className="text-start font-medium">
                          {t("history.immunization.dose")}
                        </th>
                        <th className="text-start font-medium">
                          {t("history.immunization.administered")}
                        </th>
                        <th className="text-start font-medium">
                          {t("history.immunization.nextDue")}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {immunizationRows.map((row, i) => (
                        <tr
                          key={row.id ?? i}
                          onClick={() => openImmunizationForEdit(row)}
                          title={t("history.common.clickToEdit")}
                          className="cursor-pointer border-t border-slate-50 hover:bg-slate-50"
                        >
                          <td className="p-3">
                            <p className="font-medium text-slate-800">
                              {row.vaccineName}
                            </p>
                            {row.manufacturer && (
                              <p className="text-xs text-slate-400">
                                {row.manufacturer}
                                {row.lotNumber
                                  ? ` • ${t("history.immunization.lot", {
                                      lot: row.lotNumber,
                                    })}`
                                  : ""}
                              </p>
                            )}
                          </td>
                          <td>{row.doseNumber ?? "-"}</td>
                          <td className="text-xs text-slate-500">
                            {row.administeredDate
                              ? formatDate(row.administeredDate)
                              : "-"}
                          </td>
                          <td className="text-xs text-slate-500">
                            {row.nextDueDate
                              ? formatDate(row.nextDueDate)
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ── Drawers (POST forms) ── */}
      <Drawer
        open={drawer === "pih"}
        title={editingPihId ? t("history.pih.edit") : t("history.pih.add")}
        subtitle={t("history.pih.drawerSubtitle")}
        onClose={() => {
          setDrawer(null);
          setEditingPihId(null);
        }}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDrawer(null);
                setEditingPihId(null);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={savePih}
              disabled={savingPih || updatingPih}
            >
              {savingPih || updatingPih ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : editingPihId ? (
                t("history.pih.updateBtn")
              ) : (
                t("history.pih.saveBtn")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>
            {t("history.pih.description")}{" "}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            value={pih.description}
            onChange={(e) => setPih({ ...pih, description: e.target.value })}
            placeholder={t("history.pih.descriptionPlaceholder")}
            className="min-h-20 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
          />
          {pihError && <p className="mt-1 text-xs text-red-500">{pihError}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{t("history.common.onset")}</label>
            <select
              value={pih.onsetType}
              onChange={(e) => setPih({ ...pih, onsetType: e.target.value })}
              className={inputClass}
            >
              <option value="">{t("history.common.selectPlaceholder")}</option>
              {ONSET_TYPES.map((o) => (
                <option key={o} value={o}>
                  {optLabel(t, "onset", o)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{t("history.common.duration")}</label>
            <input
              value={pih.timeline}
              onChange={(e) => setPih({ ...pih, timeline: e.target.value })}
              placeholder={t("history.pih.durationPlaceholder")}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t("history.pih.location")}</label>
          <input
            value={pih.location}
            onChange={(e) => setPih({ ...pih, location: e.target.value })}
            placeholder={t("history.pih.locationPlaceholder")}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>{t("history.pih.character")}</label>
          <input
            value={pih.character}
            onChange={(e) => setPih({ ...pih, character: e.target.value })}
            placeholder={t("history.pih.characterPlaceholder")}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>
              {t("history.pih.aggravatingFactors")}
            </label>
            <input
              value={pih.aggravatingFactors}
              onChange={(e) =>
                setPih({ ...pih, aggravatingFactors: e.target.value })
              }
              placeholder={t("history.pih.aggravatingPlaceholder")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.pih.alleviatingFactors")}
            </label>
            <input
              value={pih.alleviatingFactors}
              onChange={(e) =>
                setPih({ ...pih, alleviatingFactors: e.target.value })
              }
              placeholder={t("history.pih.alleviatingPlaceholder")}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>{t("history.pih.radiation")}</label>
          <input
            value={pih.radiation}
            onChange={(e) => setPih({ ...pih, radiation: e.target.value })}
            placeholder={t("history.pih.radiationPlaceholder")}
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{t("history.pih.timing")}</label>
            <input
              value={pih.timing}
              onChange={(e) => setPih({ ...pih, timing: e.target.value })}
              placeholder={t("history.pih.timingPlaceholder")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.common.severityRange")}
            </label>
            <input
              type="number"
              min="0"
              max="10"
              value={pih.severity}
              onChange={(e) => setPih({ ...pih, severity: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>
            {t("history.pih.associatedSymptoms")}
          </label>
          <input
            value={pih.associatedSymptoms}
            onChange={(e) =>
              setPih({ ...pih, associatedSymptoms: e.target.value })
            }
            placeholder={t("history.pih.associatedPlaceholder")}
            className={inputClass}
          />
        </div>
      </Drawer>

      <Drawer
        open={drawer === "complaint"}
        title={t("history.complaint.add")}
        subtitle={t("history.complaint.drawerSubtitle")}
        onClose={() => setDrawer(null)}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDrawer(null)}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={saveComplaint}
              disabled={savingComplaint}
            >
              {savingComplaint ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : (
                t("history.complaint.saveBtn")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>
            {t("history.complaint.complaint")}{" "}
            <span className="text-red-500">*</span>
          </label>
          <select
            value={complaint.complaintId}
            onChange={(e) =>
              setComplaint({ ...complaint, complaintId: e.target.value })
            }
            className={inputClass}
          >
            <option value="">{t("history.common.selectPlaceholder")}</option>
            {complaintOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          {complaintError && (
            <p className="mt-1 text-xs text-red-500">{complaintError}</p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{t("history.common.duration")}</label>
            <input
              value={complaint.duration}
              onChange={(e) =>
                setComplaint({ ...complaint, duration: e.target.value })
              }
              placeholder={t("history.complaint.durationPlaceholder")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.common.severityRange")}
            </label>
            <input
              type="number"
              min="0"
              max="10"
              value={complaint.severity}
              onChange={(e) =>
                setComplaint({ ...complaint, severity: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{t("history.common.onset")}</label>
            <select
              value={complaint.onsetType}
              onChange={(e) =>
                setComplaint({ ...complaint, onsetType: e.target.value })
              }
              className={inputClass}
            >
              <option value="">{t("history.common.selectPlaceholder")}</option>
              {ONSET_TYPES.map((o) => (
                <option key={o} value={o}>
                  {optLabel(t, "onset", o)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>
              {t("history.complaint.reportedByField")}
            </label>
            <select
              value={complaint.informantType}
              onChange={(e) =>
                setComplaint({ ...complaint, informantType: e.target.value })
              }
              className={inputClass}
            >
              <option value="Self">
                {t("history.options.informantOption.self")}
              </option>
              <option value="FamilyMember">
                {t("history.options.informantOption.familyMember")}
              </option>
              <option value="Other">
                {t("history.options.informantOption.other")}
              </option>
            </select>
          </div>
        </div>
      </Drawer>

      <Drawer
        open={drawer === "ros"}
        title={
          editingRosId
            ? t("history.ros.drawerEdit")
            : t("history.ros.drawerAdd")
        }
        subtitle={t("history.ros.drawerSubtitle")}
        onClose={() => {
          setDrawer(null);
          setEditingRosId(null);
        }}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDrawer(null);
                setEditingRosId(null);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={saveRos}
              disabled={savingRos || updatingRos}
            >
              {savingRos || updatingRos ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : editingRosId ? (
                t("history.ros.updateBtn")
              ) : (
                t("history.ros.saveBtn")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>{t("history.ros.system")}</label>
          <select
            value={ros.systemName}
            onChange={(e) => setRos({ ...ros, systemName: e.target.value })}
            disabled={!!editingRosId}
            title={editingRosId ? t("history.ros.systemLocked") : undefined}
            className={`${inputClass} ${
              editingRosId ? "cursor-not-allowed opacity-60" : ""
            }`}
          >
            {/* New entries can only pick a system that doesn't have one yet —
                this is what actually stops duplicates, not just the default
                above. Editing shows the full list since the field is disabled
                and just needs to display the system already being edited. */}
            {(editingRosId ? BODY_SYSTEMS : remainingSystems).map((s) => (
              <option key={s} value={s}>
                {sysLabel(s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>{t("history.ros.symptomStatus")}</label>
          <button
            type="button"
            onClick={() => setRos({ ...ros, hasSymptoms: !ros.hasSymptoms })}
            className={`flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm font-medium transition ${
              ros.hasSymptoms
                ? "border-orange-200 bg-orange-50 text-orange-700"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {ros.hasSymptoms
              ? t("history.ros.symptomatic")
              : t("history.ros.noSymptomsReported")}
            <span
              className={`relative h-5 w-9 rounded-full transition ${
                ros.hasSymptoms ? "bg-orange-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                  ros.hasSymptoms ? "start-4" : "start-0.5"
                }`}
              />
            </span>
          </button>
        </div>
        {SYSTEM_SYMPTOMS[ros.systemName]?.length > 0 && (
          <div>
            <label className={labelClass}>
              {t("history.ros.commonSymptoms")}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SYSTEM_SYMPTOMS[ros.systemName].map((symptom) => {
                const picked = ros.symptoms
                  .split(",")
                  .map((s) => s.trim())
                  .includes(symptom);
                return (
                  <button
                    key={symptom}
                    type="button"
                    onClick={() => toggleRosSymptom(symptom)}
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                      picked
                        ? "border-orange-300 bg-orange-100 text-orange-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-orange-200 hover:bg-orange-50"
                    }`}
                  >
                    {symLabel(symptom)}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div>
          <label className={labelClass}>
            {t("history.ros.symptoms")}{" "}
            {ros.hasSymptoms && <span className="text-red-500">*</span>}
          </label>
          <textarea
            value={ros.symptoms}
            onChange={(e) => setRos({ ...ros, symptoms: e.target.value })}
            placeholder={
              ros.hasSymptoms
                ? t("history.ros.symptomsPlaceholder")
                : t("history.ros.noneReported")
            }
            disabled={!ros.hasSymptoms}
            className="min-h-20 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100 disabled:cursor-not-allowed disabled:opacity-50"
          />
          {rosError && <p className="mt-1 text-xs text-red-500">{rosError}</p>}
        </div>
        <div>
          <label className={labelClass}>{t("common.notes")}</label>
          <textarea
            value={ros.notes}
            onChange={(e) => setRos({ ...ros, notes: e.target.value })}
            placeholder={t("history.common.optionalNotes")}
            className="min-h-16 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none transition focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
          />
        </div>
      </Drawer>

      <Drawer
        open={drawer === "medical"}
        title={
          editingMedicalId
            ? t("history.medical.drawerEdit")
            : t("history.medical.drawerAdd")
        }
        subtitle={t("history.medical.drawerSubtitle")}
        onClose={() => {
          setDrawer(null);
          setEditingMedicalId(null);
        }}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDrawer(null);
                setEditingMedicalId(null);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={saveMedical}
              disabled={savingMedical || updatingMedical}
            >
              {savingMedical || updatingMedical ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : editingMedicalId ? (
                t("history.medical.updateBtn")
              ) : (
                t("history.medical.saveBtn")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>{t("history.medical.type")}</label>
          <select
            value={medical.historyType}
            onChange={(e) =>
              setMedical({ ...medical, historyType: e.target.value })
            }
            className={inputClass}
          >
            {HISTORY_TYPES.map((ht) => (
              <option key={ht} value={ht}>
                {optLabel(t, "historyType", ht)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>
            {t("history.common.condition")}{" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            value={medical.condition}
            onChange={(e) =>
              setMedical({ ...medical, condition: e.target.value })
            }
            placeholder={t("history.medical.conditionPlaceholder")}
            className={inputClass}
          />
          {medicalError && (
            <p className="mt-1 text-xs text-red-500">{medicalError}</p>
          )}
        </div>
        <div>
          <label className={labelClass}>
            {t("history.medical.diagnosedDate")}
          </label>
          <input
            type="date"
            value={medical.diagnosedDate}
            onChange={(e) =>
              setMedical({ ...medical, diagnosedDate: e.target.value })
            }
            max={new Date().toISOString().split("T")[0]}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>{t("history.common.status")}</label>
          <select
            value={medical.status}
            onChange={(e) => setMedical({ ...medical, status: e.target.value })}
            className={inputClass}
          >
            {HISTORY_STATUS.map((s) => (
              <option key={s} value={s}>
                {optLabel(t, "status", s)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>{t("common.notes")}</label>
          <textarea
            value={medical.notes}
            onChange={(e) => setMedical({ ...medical, notes: e.target.value })}
            placeholder={t("history.common.optionalNotes")}
            className="min-h-20 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
          />
        </div>
      </Drawer>

      <Drawer
        open={drawer === "surgical"}
        title={
          editingSurgicalId
            ? t("history.surgical.drawerEdit")
            : t("history.surgical.drawerAdd")
        }
        subtitle={t("history.surgical.drawerSubtitle")}
        onClose={() => {
          setDrawer(null);
          setEditingSurgicalId(null);
        }}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDrawer(null);
                setEditingSurgicalId(null);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={saveSurgical}
              disabled={savingMedical || updatingMedical}
            >
              {savingMedical || updatingMedical ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : editingSurgicalId ? (
                t("history.surgical.updateBtn")
              ) : (
                t("history.surgical.saveBtn")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>
            {t("history.surgical.procedure")}{" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            value={surgical.condition}
            onChange={(e) =>
              setSurgical({ ...surgical, condition: e.target.value })
            }
            placeholder={t("history.surgical.procedurePlaceholder")}
            className={inputClass}
          />
          {surgicalError && (
            <p className="mt-1 text-xs text-red-500">{surgicalError}</p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>{t("history.common.date")}</label>
            <input
              type="date"
              value={surgical.diagnosedDate}
              onChange={(e) =>
                setSurgical({ ...surgical, diagnosedDate: e.target.value })
              }
              max={new Date().toISOString().split("T")[0]}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.surgical.laterality")}
            </label>
            <select
              value={surgical.laterality}
              onChange={(e) =>
                setSurgical({ ...surgical, laterality: e.target.value })
              }
              className={inputClass}
            >
              <option value="">{t("history.common.selectPlaceholder")}</option>
              {LATERALITY_OPTIONS.map((l) => (
                <option key={l} value={l}>
                  {optLabel(t, "laterality", l)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>
              {t("history.surgical.surgeon")}
            </label>
            <input
              value={surgical.surgeon}
              onChange={(e) =>
                setSurgical({ ...surgical, surgeon: e.target.value })
              }
              placeholder={t("common.optional")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.surgical.cptCode")}
            </label>
            <input
              value={surgical.cptCode}
              onChange={(e) =>
                setSurgical({ ...surgical, cptCode: e.target.value })
              }
              placeholder={t("common.optional")}
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>{t("common.notes")}</label>
          <textarea
            value={surgical.notes}
            onChange={(e) =>
              setSurgical({ ...surgical, notes: e.target.value })
            }
            placeholder={t("history.surgical.notesPlaceholder")}
            className="min-h-20 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
          />
        </div>
      </Drawer>

      <Drawer
        open={drawer === "obgyn"}
        title={t("history.obgyn.drawerAdd")}
        subtitle={t("history.obgyn.subtitle")}
        onClose={() => setDrawer(null)}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDrawer(null)}
            >
              {t("common.cancel")}
            </Button>
            <Button type="button" onClick={saveObgyn} disabled={savingObgyn}>
              {savingObgyn ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : (
                t("common.save")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>{t("history.obgyn.lmp")}</label>
          <input
            type="date"
            value={obgyn.lmp}
            onChange={(e) => setObgyn({ ...obgyn, lmp: e.target.value })}
            max={new Date().toISOString().split("T")[0]}
            className={inputClass}
          />
          {obgynError && (
            <p className="mt-1 text-xs text-red-500">{obgynError}</p>
          )}
        </div>
        <div>
          <label className={labelClass}>{t("history.obgyn.gtpal")}</label>
          <div className="grid grid-cols-5 gap-2">
            <input
              type="number"
              min="0"
              value={obgyn.gravida}
              onChange={(e) => setObgyn({ ...obgyn, gravida: e.target.value })}
              placeholder="G"
              title={t("history.obgyn.gravida")}
              className={inputClass}
            />
            <input
              type="number"
              min="0"
              value={obgyn.termBirths}
              onChange={(e) =>
                setObgyn({ ...obgyn, termBirths: e.target.value })
              }
              placeholder="T"
              title={t("history.obgyn.termBirths")}
              className={inputClass}
            />
            <input
              type="number"
              min="0"
              value={obgyn.pretermBirths}
              onChange={(e) =>
                setObgyn({ ...obgyn, pretermBirths: e.target.value })
              }
              placeholder="P"
              title={t("history.obgyn.pretermBirths")}
              className={inputClass}
            />
            <input
              type="number"
              min="0"
              value={obgyn.abortions}
              onChange={(e) =>
                setObgyn({ ...obgyn, abortions: e.target.value })
              }
              placeholder="A"
              title={t("history.obgyn.abortions")}
              className={inputClass}
            />
            <input
              type="number"
              min="0"
              value={obgyn.livingChildren}
              onChange={(e) =>
                setObgyn({ ...obgyn, livingChildren: e.target.value })
              }
              placeholder="L"
              title={t("history.obgyn.livingChildren")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>
              {t("history.obgyn.menarcheAge")}
            </label>
            <input
              type="number"
              min="0"
              value={obgyn.menarcheAge}
              onChange={(e) =>
                setObgyn({ ...obgyn, menarcheAge: e.target.value })
              }
              placeholder={t("history.obgyn.years")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.obgyn.cycleLength")}
            </label>
            <input
              type="number"
              min="0"
              value={obgyn.cycleLength}
              onChange={(e) =>
                setObgyn({ ...obgyn, cycleLength: e.target.value })
              }
              placeholder={t("history.obgyn.days")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>
              {t("history.obgyn.cycleRegularity")}
            </label>
            <select
              value={obgyn.cycleRegularity}
              onChange={(e) =>
                setObgyn({ ...obgyn, cycleRegularity: e.target.value })
              }
              className={inputClass}
            >
              <option value="">{t("history.common.selectPlaceholder")}</option>
              {CYCLE_REGULARITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {optLabel(t, "cycleRegularity", c)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>
              {t("history.obgyn.menstrualFlow")}
            </label>
            <select
              value={obgyn.menstrualFlow}
              onChange={(e) =>
                setObgyn({ ...obgyn, menstrualFlow: e.target.value })
              }
              className={inputClass}
            >
              <option value="">{t("history.common.selectPlaceholder")}</option>
              {MENSTRUAL_FLOW_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {optLabel(t, "menstrualFlow", f)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div>
          <label className={labelClass}>
            {t("history.obgyn.dysmenorrhea")}
          </label>
          <button
            type="button"
            onClick={() =>
              setObgyn({ ...obgyn, dysmenorrhea: !obgyn.dysmenorrhea })
            }
            className={`flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm font-medium transition ${
              obgyn.dysmenorrhea
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {obgyn.dysmenorrhea ? t("common.yes") : t("common.no")}
            <span
              className={`relative h-5 w-9 rounded-full transition ${
                obgyn.dysmenorrhea ? "bg-red-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                  obgyn.dysmenorrhea ? "start-4" : "start-0.5"
                }`}
              />
            </span>
          </button>
        </div>
        <div>
          <label className={labelClass}>{t("common.notes")}</label>
          <textarea
            value={obgyn.notes}
            onChange={(e) => setObgyn({ ...obgyn, notes: e.target.value })}
            placeholder={t("history.common.optionalNotes")}
            className="min-h-20 w-full rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm outline-none focus:border-red-400 focus:bg-white focus:ring-2 focus:ring-red-100"
          />
        </div>
      </Drawer>

      <Drawer
        open={drawer === "family"}
        title={
          editingFamilyId ? t("history.family.edit") : t("history.family.add")
        }
        subtitle={t("history.family.drawerSubtitle")}
        onClose={() => {
          setDrawer(null);
          setEditingFamilyId(null);
        }}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDrawer(null);
                setEditingFamilyId(null);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={saveFamily}
              disabled={savingFamily || updatingFamily}
            >
              {savingFamily || updatingFamily ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : editingFamilyId ? (
                t("history.family.updateBtn")
              ) : (
                t("history.family.saveBtn")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>
            {t("history.family.relationship")}
          </label>
          <select
            value={family.relationship}
            onChange={(e) =>
              setFamily({ ...family, relationship: e.target.value })
            }
            className={inputClass}
          >
            {RELATIONSHIPS.map((r) => (
              <option key={r} value={r}>
                {optLabel(t, "relationship", r)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>
            {t("history.common.condition")}{" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            value={family.condition}
            onChange={(e) =>
              setFamily({ ...family, condition: e.target.value })
            }
            placeholder={t("history.family.conditionPlaceholder")}
            className={inputClass}
          />
          {familyError && (
            <p className="mt-1 text-xs text-red-500">{familyError}</p>
          )}
        </div>
        <div>
          <label className={labelClass}>{t("history.family.ageOfOnset")}</label>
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
        <div>
          <label className={labelClass}>
            {t("history.family.livingStatus")}
          </label>
          <button
            type="button"
            onClick={() =>
              setFamily({ ...family, isDeceased: !family.isDeceased })
            }
            className={`flex h-10 w-full items-center justify-between rounded-lg border px-3 text-sm font-medium transition ${
              family.isDeceased
                ? "border-slate-300 bg-slate-100 text-slate-700"
                : "border-slate-200 bg-slate-50 text-slate-500"
            }`}
          >
            {family.isDeceased
              ? t("history.family.deceased")
              : t("history.family.living")}
            <span
              className={`relative h-5 w-9 rounded-full transition ${
                family.isDeceased ? "bg-slate-500" : "bg-slate-300"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition ${
                  family.isDeceased ? "start-4" : "start-0.5"
                }`}
              />
            </span>
          </button>
        </div>
        {family.isDeceased && (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>
                {t("history.family.ageAtDeath")}
              </label>
              <input
                type="number"
                min="0"
                value={family.ageAtDeath}
                onChange={(e) =>
                  setFamily({ ...family, ageAtDeath: e.target.value })
                }
                placeholder={t("common.optional")}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>
                {t("history.family.causeOfDeath")}
              </label>
              <input
                value={family.causeOfDeath}
                onChange={(e) =>
                  setFamily({ ...family, causeOfDeath: e.target.value })
                }
                placeholder={t("history.family.causePlaceholder")}
                className={inputClass}
              />
            </div>
          </div>
        )}
      </Drawer>

      <Drawer
        open={drawer === "immunization"}
        title={
          editingImmunizationId
            ? t("history.immunization.edit")
            : t("history.immunization.add")
        }
        subtitle={t("history.immunization.drawerSubtitle")}
        onClose={() => {
          setDrawer(null);
          setEditingImmunizationId(null);
        }}
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setDrawer(null);
                setEditingImmunizationId(null);
              }}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={saveImmunization}
              disabled={savingImmunization || updatingImmunization}
            >
              {savingImmunization || updatingImmunization ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 size={14} className="animate-spin" />{" "}
                  {t("common.saving")}
                </span>
              ) : editingImmunizationId ? (
                t("history.immunization.updateBtn")
              ) : (
                t("history.immunization.saveBtn")
              )}
            </Button>
          </>
        }
      >
        <div>
          <label className={labelClass}>
            {t("history.immunization.vaccine")}{" "}
            <span className="text-red-500">*</span>
          </label>
          <input
            value={immunization.vaccineName}
            onChange={(e) =>
              setImmunization({ ...immunization, vaccineName: e.target.value })
            }
            placeholder={t("history.immunization.vaccinePlaceholder")}
            className={inputClass}
          />
          {immunizationError && (
            <p className="mt-1 text-xs text-red-500">{immunizationError}</p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>
              {t("history.immunization.doseNumber")}
            </label>
            <input
              type="number"
              min="1"
              value={immunization.doseNumber}
              onChange={(e) =>
                setImmunization({
                  ...immunization,
                  doseNumber: e.target.value,
                })
              }
              placeholder={t("history.immunization.doseNumberPlaceholder")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.route")}
            </label>
            <input
              value={immunization.route}
              onChange={(e) =>
                setImmunization({ ...immunization, route: e.target.value })
              }
              placeholder={t("history.immunization.routePlaceholder")}
              className={inputClass}
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>
              {t("history.immunization.administeredDate")}
            </label>
            <input
              type="date"
              value={immunization.administeredDate}
              onChange={(e) =>
                setImmunization({
                  ...immunization,
                  administeredDate: e.target.value,
                })
              }
              max={new Date().toISOString().split("T")[0]}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.nextDueDate")}
            </label>
            <input
              type="date"
              value={immunization.nextDueDate}
              onChange={(e) =>
                setImmunization({
                  ...immunization,
                  nextDueDate: e.target.value,
                })
              }
              className={inputClass}
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>{t("history.immunization.site")}</label>
          <input
            value={immunization.site}
            onChange={(e) =>
              setImmunization({ ...immunization, site: e.target.value })
            }
            placeholder={t("history.immunization.sitePlaceholder")}
            className={inputClass}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>
              {t("history.immunization.manufacturer")}
            </label>
            <input
              value={immunization.manufacturer}
              onChange={(e) =>
                setImmunization({
                  ...immunization,
                  manufacturer: e.target.value,
                })
              }
              placeholder={t("common.optional")}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>
              {t("history.immunization.lotNumber")}
            </label>
            <input
              value={immunization.lotNumber}
              onChange={(e) =>
                setImmunization({
                  ...immunization,
                  lotNumber: e.target.value,
                })
              }
              placeholder={t("common.optional")}
              className={inputClass}
            />
          </div>
        </div>
      </Drawer>
    </div>
  );
}
