import { Button } from "@/components/ui/button";
import {
  FiEdit,
  FiClock,
  FiLogOut,
  FiPrinter,
  FiActivity,
  FiClipboard,
  FiFileText,
  FiDroplet,
  FiShuffle,
  FiEdit3,
  FiShield,
  FiShare2,
  FiScissors,
} from "react-icons/fi";
import TimeConvert from "@/components/helper/TimeConverter";
import Select from "@/components/ui/Select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Bed,
  Building2,
  CalendarDays,
  Clock3,
  DoorOpen,
  Ellipsis,
  Eye,
  HeartPulse,
} from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import i18n from "@/lib/i18n/config";
import { dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import { optionLabel, localizeOptions } from "./optionLabels";

// ---------------------------------------------------------------------------
// i18n helpers. Everything here lives under the `ipd` module, `admission.*`.
// The builder functions below take an optional `t` (= useT("ipd")); when it is
// not passed they fall back to the English text, so callers that have not been
// converted keep working. The dictionary `admission.options.<group>.<slug>`
// (labels of the *_OPTIONS arrays) is applied at render time through
// optionLabels.js — the exported arrays themselves stay English.
// ---------------------------------------------------------------------------
const fill = (str, opts = {}) =>
  String(str).replace(/\{\{(\w+)\}\}/g, (_, k) => opts[k] ?? "");
const tr = (t, key, fallback, opts) =>
  t
    ? t(`admission.${key}`, { defaultValue: fallback, ...opts })
    : fill(fallback, opts);
const optLabel = (t, group, value) =>
  t ? optionLabel(t, group, value) : String(value ?? "");
const localize = (t, group, options) =>
  t ? localizeOptions(t, group, options) : options;
// Radix menus default to dir="ltr"; this factory has no hook access, so read the
// document direction (set by the dashboard layout) at render time.
const docDir = () =>
  typeof document !== "undefined" && document.documentElement.dir === "rtl"
    ? "rtl"
    : "ltr";

export const ADMISSION_TYPE_OPTIONS = [
  { label: "Elective", value: "Elective" },
  { label: "Emergency", value: "Emergency" },
  { label: "Transfer-in", value: "Transfer-in" },
];

export const ADMIT_SOURCE_OPTIONS = [
  "Physician Referral",
  "Emergency Department",
  "Direct Admission",
  "OPD",
  "Transfer from Another Facility",
  "Court Order/MLC",
  "Other",
].map((v) => ({ label: v, value: v }));

export const ARRIVAL_MODE_OPTIONS = [
  "Ambulance",
  "Walk-in",
  "Wheelchair",
  "Stretcher",
  "Other",
].map((v) => ({ label: v, value: v }));

// FHIR R4 Encounter-aligned classification options.
export const PATIENT_CLASS_OPTIONS = [
  "Inpatient",
  "Day Case",
  "Observation",
].map((v) => ({ label: v, value: v }));

export const PRIORITY_OPTIONS = ["Routine", "Urgent", "Emergency"].map((v) => ({
  label: v,
  value: v,
}));

// Clinical acuity / nursing-ratio concept — distinct from IPD_Bed.BedType
// (physical/billing amenity classification, e.g. "Private", "Semi-Private").
export const LEVEL_OF_CARE_OPTIONS = [
  "ICU",
  "HDU",
  "Step-down",
  "Telemetry",
  "General Ward",
].map((v) => ({ label: v, value: v }));

export const FINANCIAL_CLASS_OPTIONS = [
  "Self-Pay",
  "Insured",
  "Government Scheme",
  "Corporate",
].map((v) => ({ label: v, value: v }));

export const DIET_PREFERENCE_OPTIONS = [
  "Regular",
  "Diabetic",
  "Renal",
  "NPO",
  "Soft",
  "Other",
].map((v) => ({ label: v, value: v }));

export const CODE_STATUS_OPTIONS = [
  "Full Code",
  "DNR",
  "DNI",
  "Not Documented",
].map((v) => ({ label: v, value: v }));

export const ISOLATION_PRECAUTION_OPTIONS = [
  "None",
  "Contact",
  "Droplet",
  "Airborne",
].map((v) => ({ label: v, value: v }));

export const DISCHARGE_DISPOSITION_OPTIONS = [
  "Home",
  "Home with Home Health",
  "Transferred to Another Hospital",
  "Skilled Nursing Facility",
  "Rehabilitation Facility",
  "Hospice",
  "Psychiatric Facility",
  "LAMA (Left Against Medical Advice)",
  "DAMA (Discharged Against Medical Advice)",
  "Absconded",
  "Deceased",
  "Other",
].map((v) => ({ label: v, value: v }));

// Options for the discharge dialog's repeatable "Discharge Medications" rows — what
// happened to each medication at discharge, relative to the patient's inpatient regimen.
export const DISCHARGE_MEDICATION_ACTION_OPTIONS = [
  "Continue",
  "New",
  "Stopped",
  "Changed",
].map((v) => ({ label: v, value: v }));

// Options for the Transfer request dialog (page.jsx's TransferRequestModal).
export const TRANSFER_REASON_OPTIONS = [
  "Clinical Deterioration",
  "Step-Down",
  "ICU Care",
  "Isolation Required",
  "Bed Management",
  "Patient Request",
  "Departmental",
  "Other",
].map((v) => ({ label: v, value: v }));

export const CONDITION_AT_DISCHARGE_OPTIONS = [
  "Improved",
  "Stable",
  "Unchanged",
  "Deteriorated",
  "Deceased",
].map((v) => ({ label: v, value: v }));

// Translated admission-status label (admission.status.<slug>); English when no `t`.
export const admissionStatusLabel = (t, status) => {
  const value = status || "Admitted";
  return t
    ? t(`admission.status.${keySlug(value)}`, { defaultValue: value })
    : value;
};

// `value` stays the raw English status (compare against it); `label` is the
// translated text when a `t` is passed as the 2nd argument.
export const admissionStatusStyles = (status, t) => {
  const value = status || "Admitted";
  const styles =
    value === "Discharged"
      ? "bg-gray-100 text-gray-700 border-gray-300"
      : value === "Transferred"
      ? "bg-amber-50 text-amber-700 border-amber-200"
      : "bg-green-50 text-green-700 border-green-200";
  return { value, styles, label: admissionStatusLabel(t, value) };
};

const AdmissionStatusBadge = ({ status }) => {
  const t = useT("ipd");
  const { label, styles } = admissionStatusStyles(status, t);
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles}`}
    >
      {label}
    </span>
  );
};

// Status is a read-only, backend-managed field — every admission created from
// this screen is "Admitted"; later transitions (discharge/transfer) happen in
// other workflows, this form never sends status on create or update.
const StatusDisplay = ({ status }) => {
  const t = useT("ipd");
  return (
    <div>
      <label className="block font-medium mb-2 md:text-sm lg:text-base">
        {tr(t, "form.labels.status", "Status")}
      </label>
      <AdmissionStatusBadge status={status} />
      <p className="text-xs text-gray-400 mt-1">
        {tr(
          t,
          "form.blocks.statusHelp",
          "Managed by the admission workflow — not editable here."
        )}
      </p>
    </div>
  );
};

// Small at-a-glance indicator for medico-legal-case admissions — the one new
// field with enough clinical/legal significance to warrant surfacing in the
// worklist table itself, shown next to the Status badge.
const MlcBadge = ({ isMedicoLegalCase }) => {
  const t = useT("ipd");
  if (!isMedicoLegalCase) return null;
  return (
    <span
      title={tr(t, "badges.mlcTitle", "Medico-Legal Case")}
      className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-red-50 text-red-700 border-red-300"
    >
      MLC
    </span>
  );
};

// Same at-a-glance treatment as MlcBadge above, for VIP admissions.
const VipBadge = ({ isVIP }) => {
  const t = useT("ipd");
  if (!isVIP) return null;
  return (
    <span
      title={tr(t, "badges.vipTitle", "VIP Patient")}
      className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold bg-purple-50 text-purple-700 border-purple-300"
    >
      VIP
    </span>
  );
};

// Checkbox + conditional remarks section for the medico-legal-case flag.
// Kept as a self-contained "content" field, visually separated from the
// routine admission fields, given the clinical/legal weight of this flag.
// The remarks textarea is intentionally uncontrolled (defaultValue, not
// value) — it is not registered with FormMaster's react-hook-form instance,
// so changes are pushed up via onRemarksChange/formRef.setValue instead of
// re-rendering on every keystroke (mirrors how BedAssignmentDisplay/
// StatusDisplay above read admissionData directly rather than via register).
const MlcSection = ({
  checked,
  onCheckedChange,
  remarksDefaultValue,
  onRemarksChange,
}) => {
  const t = useT("ipd");
  return (
    <div className="mx-6 mb-2 rounded-lg border-2 border-amber-300 bg-amber-50 p-4">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="isMedicoLegalCase"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="w-5 h-5 accent-primary cursor-pointer"
        />
        <label
          htmlFor="isMedicoLegalCase"
          className="font-semibold cursor-pointer select-none text-amber-900"
        >
          {tr(t, "form.blocks.mlcTitle", "Medico-Legal Case (MLC)")}
        </label>
      </div>
      <p className="text-xs text-amber-700 mt-1 ms-8">
        {tr(
          t,
          "form.blocks.mlcHelp",
          "Mark if this admission involves a medico-legal case (e.g. assault, accident, poisoning) requiring police/legal reporting."
        )}
      </p>
      {checked && (
        <div className="mt-3">
          <label className="block font-medium mb-2 md:text-sm lg:text-base">
            {tr(t, "form.blocks.mlcRemarks", "MLC Remarks")}
          </label>
          <textarea
            defaultValue={remarksDefaultValue || ""}
            onChange={(e) => onRemarksChange(e.target.value)}
            placeholder={tr(
              t,
              "form.blocks.mlcRemarksPlaceholder",
              "MLC details (e.g. FIR number, reporting police station)..."
            )}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg h-24 outline-none transition focus:outline-none focus:ring-primary focus:ring-1"
          />
        </div>
      )}
    </div>
  );
};

// Small reusable standalone checkbox for boolean fields that don't gate any
// conditional children (allergiesReviewed, isVIP) — FormMaster has no native
// "checkbox" field type, so like MlcSection above these are self-contained
// "content" fields, wired to the form via plain state + formRef.setValue.
const InlineCheckboxField = ({
  id,
  label,
  description,
  checked,
  onChange,
  required,
}) => (
  <div className="px-6 mb-4">
    <label
      htmlFor={id}
      className="flex items-center gap-3 cursor-pointer select-none w-fit"
    >
      <input
        type="checkbox"
        id={id}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-5 h-5 accent-primary cursor-pointer"
      />
      <span className="font-medium md:text-sm lg:text-base">
        {label}
        {required && <span className="text-red-500">*</span>}
      </span>
    </label>
    {description && (
      <p className="text-xs text-gray-400 mt-1 ms-8">{description}</p>
    )}
  </div>
);

// Checkbox + conditional previous-admission linkage, mirroring MlcSection's
// checkbox-gates-conditional-content pattern. The reason textarea is
// intentionally uncontrolled for the same reason mlcRemarks is (see
// MlcSection above) — it isn't registered with FormMaster's react-hook-form
// instance, so edits are pushed up via onReasonChange/formRef.setValue.
// The previous-admission field itself uses the shared Select component
// directly (uncontrolled/manual value+onChange) since it also isn't
// registered — see usePreviousAdmissionList for how the option list is
// scoped to the currently-selected patient.
const ReAdmissionSection = ({
  checked,
  onCheckedChange,
  reasonDefaultValue,
  onReasonChange,
  previousAdmissionId,
  onPreviousAdmissionChange,
  previousAdmissionNumber,
  loadPreviousAdmissions,
}) => {
  const t = useT("ipd");
  return (
    <div className="mx-6 mb-2 rounded-lg border-2 border-gray-300 bg-gray-50 p-4">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="isReAdmission"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="w-5 h-5 accent-primary cursor-pointer"
        />
        <label
          htmlFor="isReAdmission"
          className="font-semibold cursor-pointer select-none text-gray-800"
        >
          {tr(t, "form.blocks.reAdmissionTitle", "This is a Re-Admission")}
        </label>
      </div>
      <p className="text-xs text-gray-500 mt-1 ms-8">
        {tr(
          t,
          "form.blocks.reAdmissionHelp",
          "Mark if the patient is being re-admitted for a related/ongoing episode of care, and link the prior admission below."
        )}
      </p>

      {checked && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {tr(t, "form.blocks.previousAdmission", "Previous Admission")}
            </label>
            <Select
              placeholder={tr(
                t,
                "form.blocks.previousAdmissionSearch",
                "Search by admission number..."
              )}
              searchPlaceholder={tr(
                t,
                "form.blocks.previousAdmissionSearch",
                "Search by admission number..."
              )}
              value={previousAdmissionId || ""}
              onChange={onPreviousAdmissionChange}
              loadOptions={loadPreviousAdmissions}
              getOptionValue={(a) => a.id}
              getOptionLabel={(a) =>
                a?.patientName
                  ? `${a.admissionNumber} — ${a.patientName}`
                  : a.admissionNumber
              }
              defaultOptions={
                previousAdmissionId && previousAdmissionNumber
                  ? [
                      {
                        id: previousAdmissionId,
                        admissionNumber: previousAdmissionNumber,
                      },
                    ]
                  : []
              }
            />
            {previousAdmissionNumber && (
              <p className="text-xs text-gray-500 mt-1">
                {tr(t, "form.blocks.linkedTo", "Linked to: {{number}}", {
                  number: previousAdmissionNumber,
                })}
              </p>
            )}
          </div>
          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {tr(t, "form.blocks.reAdmissionReason", "Re-Admission Reason")}
            </label>
            <textarea
              defaultValue={reasonDefaultValue || ""}
              onChange={(e) => onReasonChange(e.target.value)}
              placeholder={tr(
                t,
                "form.blocks.reAdmissionReasonPlaceholder",
                "Reason for re-admission..."
              )}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg h-24 outline-none transition focus:outline-none focus:ring-primary focus:ring-1"
            />
          </div>
        </div>
      )}
    </div>
  );
};

// Clinical governance callout — same visual weight as MlcSection, bundling
// code status / isolation precaution (both selects, always non-empty once
// defaulted since the Select component has no clear affordance in
// single-select mode) with the advance-directive and consent checkboxes.
// All four are manual state, pushed to the form via formRef.setValue, so
// they can live together inside one self-contained "content" field.
const GovernanceSection = ({
  codeStatus,
  onCodeStatusChange,
  isolationPrecaution,
  onIsolationPrecautionChange,
  advanceDirectiveOnFile,
  onAdvanceDirectiveChange,
  consentObtained,
  onConsentChange,
}) => {
  const t = useT("ipd");
  return (
    <div className="mx-6 mb-2 rounded-lg border-2 border-sky-300 bg-sky-50 p-4">
      <div className="mb-3">
        <h3 className="font-semibold text-sky-900">
          {tr(t, "form.blocks.governanceTitle", "Clinical Governance")}
        </h3>
        <p className="text-xs text-sky-700">
          {tr(
            t,
            "form.blocks.governanceHelp",
            "Code status, isolation precautions and consent — reviewed at admission."
          )}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block font-medium mb-2 md:text-sm lg:text-base">
            {tr(t, "form.blocks.codeStatus", "Code Status")}
            <span className="text-red-500">*</span>
          </label>
          <Select
            options={localize(t, "codeStatus", CODE_STATUS_OPTIONS)}
            value={codeStatus}
            onChange={onCodeStatusChange}
            placeholder={tr(
              t,
              "form.blocks.codeStatusPlaceholder",
              "Select code status..."
            )}
          />
        </div>
        <div>
          <label className="block font-medium mb-2 md:text-sm lg:text-base">
            {tr(t, "form.blocks.isolationPrecaution", "Isolation Precaution")}
            <span className="text-red-500">*</span>
          </label>
          <Select
            options={localize(
              t,
              "isolationPrecaution",
              ISOLATION_PRECAUTION_OPTIONS
            )}
            value={isolationPrecaution}
            onChange={onIsolationPrecautionChange}
            placeholder={tr(
              t,
              "form.blocks.isolationPrecautionPlaceholder",
              "Select isolation precaution..."
            )}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
          <input
            type="checkbox"
            checked={advanceDirectiveOnFile}
            onChange={(e) => onAdvanceDirectiveChange(e.target.checked)}
            className="w-5 h-5 accent-primary cursor-pointer"
          />
          <span className="font-medium md:text-sm lg:text-base text-sky-900">
            {tr(t, "form.blocks.advanceDirective", "Advance Directive on File")}
          </span>
        </label>
        <label className="flex items-center gap-3 cursor-pointer select-none w-fit">
          <input
            type="checkbox"
            checked={consentObtained}
            onChange={(e) => onConsentChange(e.target.checked)}
            className="w-5 h-5 accent-primary cursor-pointer"
          />
          <span className="font-medium md:text-sm lg:text-base text-sky-900">
            {tr(t, "form.blocks.consent", "General treatment consent obtained")}
            <span className="text-red-500">*</span>
          </span>
        </label>
      </div>
    </div>
  );
};

// Read-only display for the Ward / Room / Bed the patient was admitted to.
// These are locked at admission time — the backend silently ignores any
// change sent for wardId/roomId/bedId on update, so this form never exposes
// them as editable once an admission exists.
const BedAssignmentDisplay = ({ wardName, roomName, bedCode }) => {
  const t = useT("ipd");
  return (
    <div>
      <label className="block font-medium mb-2 md:text-sm lg:text-base">
        {tr(t, "form.blocks.bedAssignmentLabel", "Ward / Room / Bed")}
      </label>
      <div className="w-full px-4 py-2 border rounded-lg bg-gray-100 text-sm">
        {[wardName, roomName, bedCode].filter(Boolean).join(" / ") || "-"}
      </div>
      <p className="text-xs text-gray-400 mt-1">
        {tr(
          t,
          "form.blocks.bedAssignmentHelp",
          "Bed assignment is locked at admission — not editable here."
        )}
      </p>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Admission Navigator — section metadata + review summary
// ---------------------------------------------------------------------------
// Single source of truth for the "Admission Navigator" pattern used by
// create/page.jsx: an ordered list of sections (rendered as a navigator/tab
// bar there), which required fields gate each section's completion
// indicator, and a builder for the read-only Review & Submit summary. Kept
// here (not in page.jsx) so the section list can't drift from the field
// definitions below.
export const ADMISSION_SECTIONS = [
  { id: "core", label: "Patient & Core Info" },
  { id: "physicians", label: "Physicians & Diagnosis" },
  { id: "encounter", label: "Encounter Classification" },
  { id: "readmission", label: "Readmission & Transfer" },
  { id: "wardRoomBed", label: "Ward / Room / Bed" },
  { id: "clinicalSafety", label: "Clinical Safety" },
  { id: "governance", label: "Clinical Governance" },
  { id: "specialNeedsMlc", label: "Special Needs & MLC" },
  { id: "dischargePlanning", label: "Discharge Planning" },
  { id: "review", label: "Remarks & Review" },
];

// Same list with labels translated (admission.sections.<id>). English when no `t`.
export const getAdmissionSections = (t) =>
  ADMISSION_SECTIONS.map((section) => ({
    ...section,
    label: tr(t, `sections.${section.id}`, section.label),
  }));

// Required-field lists per section, mirroring the `required: true` flags set
// on the actual field definitions below (plus the two plain-state fields —
// wardId/roomId/bedId's "vacant bed" guard and consentObtained — that are
// enforced manually in create/page.jsx's handleSubmit rather than via
// react-hook-form's `required` option). Used only to compute the
// navigator's per-section completion indicators and the blocked-submit
// message; it is not a second validation engine — the values it checks are
// the same react-hook-form-backed values FormMaster's own getValues()
// returns.
export const getSectionRequiredFields = (sectionId, isEditMode = false) => {
  switch (sectionId) {
    case "core":
      return isEditMode
        ? ["admissionType", "admitSource", "arrivalMode"]
        : [
            "patientId",
            "admissionType",
            "admitSource",
            "admissionDate",
            "arrivalMode",
          ];
    case "physicians":
      return [
        "admittingPhysicianId",
        "attendingPhysicianId",
        "admittingDiagnosis",
        "hospitalServiceId",
      ];
    case "encounter":
      return ["patientClass", "priority", "levelOfCare", "financialClass"];
    case "wardRoomBed":
      return isEditMode ? [] : ["wardId", "roomId", "bedId"];
    case "governance":
      return ["consentObtained"];
    default:
      return [];
  }
};

// Callers pass the already-translated yes/no words (common.yes / common.no).
const makeYn = (t) => (v) =>
  v ? (t ? t("common.yes") : "Yes") : t ? t("common.no") : "No";
// The "number" field type registers with valueAsNumber, so an
// untouched/blank optional numeric field (e.g. Expected LOS) surfaces as
// NaN, not "" — treat that the same as empty rather than rendering "NaN".
const dash = (v) =>
  v === undefined ||
  v === null ||
  v === "" ||
  (typeof v === "number" && Number.isNaN(v))
    ? "-"
    : v;

const formatLocalDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  // English keeps the browser default (as before); Arabic = Gregorian + Western digits.
  return d.toLocaleString(
    i18n.language === "ar" ? dateLocale("ar") : undefined
  );
};

// Assembles the grouped, human-readable rows shown on the "Remarks & Review"
// section before submit. Reads from the live react-hook-form values
// (`values`, i.e. formRef.getValues()) for registered fields, and from the
// plain-state mirrors already maintained by create/page.jsx (see comments
// there) for the checkbox/manual-Select fields that aren't registered with
// react-hook-form.
export const buildAdmissionReviewGroups = ({
  isEditMode = false,
  values = {},
  admissionData,
  patientLabel,
  admittingPhysicianLabel,
  attendingPhysicianLabel,
  referringPhysicianLabel,
  hospitalServiceLabel,
  previousAdmissionNumber,
  wardOptions = [],
  roomOptions = [],
  bedOptions = [],
  admitSourceValue = "",
  isMlcChecked = false,
  mlcRemarksValue = "",
  isReAdmissionChecked = false,
  reAdmissionReasonValue = "",
  allergiesReviewedChecked = false,
  isVIPChecked = false,
  codeStatusValue = "Full Code",
  isolationPrecautionValue = "None",
  advanceDirectiveChecked = false,
  consentObtainedChecked = false,
  isDischargeReadyChecked = false,
  sourceOPDVisitLabel,
  t,
}) => {
  const yn = makeYn(t);
  const R = (key, fallback) => tr(t, `review.rows.${key}`, fallback);
  const G = (key, fallback) => tr(t, `review.groups.${key}`, fallback);
  // Option-backed values are stored in English; show them translated.
  const opt = (group, v) => (v ? optLabel(t, group, v) : v);
  const findLabel = (options, id) =>
    options.find((o) => String(o.value) === String(id))?.label;

  const patientDisplay = isEditMode
    ? admissionData?.patientMRN
      ? `${admissionData.patientName} (${admissionData.patientMRN})`
      : admissionData?.patientName
    : patientLabel;

  const wardRoomBedDisplay = isEditMode
    ? [admissionData?.wardName, admissionData?.roomName, admissionData?.bedCode]
        .filter(Boolean)
        .join(" / ")
    : [
        findLabel(wardOptions, values.wardId),
        findLabel(roomOptions, values.roomId),
        findLabel(bedOptions, values.bedId),
      ]
        .filter(Boolean)
        .join(" / ");

  return [
    {
      id: "core",
      title: G("core", "Patient & Core Info"),
      rows: [
        { label: R("patient", "Patient"), value: dash(patientDisplay) },
        {
          label: R("admissionType", "Admission Type"),
          value: dash(opt("admissionType", values.admissionType)),
        },
        {
          label: R("admitSource", "Admit Source"),
          value: dash(
            opt("admitSource", values.admitSource || admitSourceValue)
          ),
        },
        {
          label: R("admissionDateTime", "Admission Date & Time"),
          value: isEditMode
            ? dash(values.admissionDateDisplay)
            : formatLocalDateTime(values.admissionDate),
        },
        {
          label: R("arrivalMode", "Arrival Mode"),
          value: dash(opt("arrivalMode", values.arrivalMode)),
        },
        {
          label: R("expectedLOS", "Expected Length of Stay (days)"),
          value: dash(values.expectedLOS),
        },
        {
          label: R("sourceOPDVisit", "Source OPD Visit"),
          value: dash(sourceOPDVisitLabel || values.sourceOPDVisitId),
        },
      ],
    },
    {
      id: "physicians",
      title: G("physicians", "Physicians & Diagnosis"),
      rows: [
        {
          label: R("admittingPhysician", "Admitting Physician"),
          value: dash(
            admittingPhysicianLabel || admissionData?.admittingPhysicianName
          ),
        },
        {
          label: R("attendingPhysician", "Attending Physician"),
          value: dash(
            attendingPhysicianLabel || admissionData?.attendingPhysicianName
          ),
        },
        {
          label: R("referringPhysician", "Referring Physician"),
          value: dash(
            referringPhysicianLabel || admissionData?.referringPhysicianName
          ),
        },
        {
          label: R("admittingDiagnosis", "Admitting Diagnosis"),
          value: dash(values.admittingDiagnosis),
        },
        {
          label: R("secondaryDiagnoses", "Secondary Diagnoses"),
          value: dash(values.secondaryDiagnoses),
        },
        {
          label: R("chiefComplaints", "Chief Complaints"),
          value: dash(values.chiefComplaints),
        },
        {
          label: R("relevantHistory", "Relevant History"),
          value: dash(values.relevantHistory),
        },
        {
          label: R("historyOfPresentIllness", "History of Present Illness"),
          value: dash(values.historyOfPresentIllness),
        },
        {
          label: R("pastSurgicalHistory", "Past Surgical History"),
          value: dash(values.pastSurgicalHistory),
        },
        {
          label: R("familySocialHistory", "Family & Social History"),
          value: dash(values.familySocialHistory),
        },
        {
          label: R(
            "homeMedicationHistory",
            "Home Medications (prior to admission)"
          ),
          value: dash(values.homeMedicationHistory),
        },
        {
          label: R(
            "initialExaminationFindings",
            "Initial Examination Findings"
          ),
          value: dash(values.initialExaminationFindings),
        },
        {
          label: R("hospitalService", "Hospital / Medical Service"),
          value: dash(
            hospitalServiceLabel || admissionData?.hospitalServiceName
          ),
        },
      ],
    },
    {
      id: "encounter",
      title: G("encounter", "Encounter Classification"),
      rows: [
        {
          label: R("patientClass", "Patient Class"),
          value: dash(opt("patientClass", values.patientClass)),
        },
        {
          label: R("priority", "Priority"),
          value: dash(opt("priority", values.priority)),
        },
        {
          label: R("levelOfCare", "Level of Care"),
          value: dash(opt("levelOfCare", values.levelOfCare)),
        },
        {
          label: R("financialClass", "Financial Class"),
          value: dash(opt("financialClass", values.financialClass)),
        },
      ],
    },
    {
      id: "readmission",
      title: G("readmission", "Readmission & Transfer"),
      rows: [
        {
          label: R("isReAdmission", "Is Re-Admission"),
          value: yn(isReAdmissionChecked),
        },
        ...(isReAdmissionChecked
          ? [
              {
                label: R("previousAdmission", "Previous Admission"),
                value: dash(previousAdmissionNumber),
              },
              {
                label: R("reAdmissionReason", "Re-Admission Reason"),
                value: dash(reAdmissionReasonValue),
              },
            ]
          : []),
        ...(admitSourceValue === "Transfer from Another Facility"
          ? [
              {
                label: R("transferringFacility", "Transferring Facility"),
                value: dash(values.transferringFacilityName),
              },
            ]
          : []),
      ],
    },
    {
      id: "wardRoomBed",
      title: G("wardRoomBed", "Ward / Room / Bed"),
      rows: [
        {
          label: R("assignment", "Assignment"),
          value: dash(wardRoomBedDisplay || null),
        },
      ],
    },
    {
      id: "clinicalSafety",
      title: G("clinicalSafety", "Clinical Safety"),
      rows: [
        { label: R("heightCm", "Height (cm)"), value: dash(values.heightCm) },
        { label: R("weightKg", "Weight (kg)"), value: dash(values.weightKg) },
        {
          label: R("allergiesReviewed", "Allergies Reviewed"),
          value: yn(allergiesReviewedChecked),
        },
        {
          label: R("dietPreference", "Diet Preference"),
          value: dash(opt("dietPreference", values.dietPreference)),
        },
      ],
    },
    {
      id: "governance",
      title: G("governance", "Clinical Governance"),
      rows: [
        {
          label: R("codeStatus", "Code Status"),
          value: dash(opt("codeStatus", codeStatusValue)),
        },
        {
          label: R("isolationPrecaution", "Isolation Precaution"),
          value: dash(opt("isolationPrecaution", isolationPrecautionValue)),
        },
        {
          label: R("advanceDirective", "Advance Directive on File"),
          value: yn(advanceDirectiveChecked),
        },
        {
          label: R("consentObtained", "Consent Obtained"),
          value: yn(consentObtainedChecked),
        },
      ],
    },
    {
      id: "specialNeedsMlc",
      title: G("specialNeedsMlc", "Special Needs & MLC"),
      rows: [
        { label: R("vip", "VIP"), value: yn(isVIPChecked) },
        {
          label: R("specialArrangements", "Special Arrangements"),
          value: dash(values.specialArrangements),
        },
        {
          label: R("preferredLanguage", "Preferred Language"),
          value: dash(values.preferredLanguage),
        },
        { label: R("mlc", "Medico-Legal Case"), value: yn(isMlcChecked) },
        ...(isMlcChecked
          ? [
              {
                label: R("mlcRemarks", "MLC Remarks"),
                value: dash(mlcRemarksValue),
              },
            ]
          : []),
      ],
    },
    {
      id: "dischargePlanning",
      title: G("dischargePlanning", "Discharge Planning"),
      rows: [
        {
          label: R("dischargeReady", "Discharge Ready"),
          value: yn(isDischargeReadyChecked),
        },
        ...(isDischargeReadyChecked
          ? [
              {
                label: R("expectedDischargeDate", "Expected Discharge Date"),
                value: dash(values.expectedDischargeDate),
              },
            ]
          : []),
      ],
    },
    {
      id: "review",
      title: G("review", "Remarks"),
      rows: [{ label: R("remarks", "Remarks"), value: dash(values.remarks) }],
    },
  ];
};

// Read-only, grouped-by-section summary of every field entered so far —
// rendered as the last field of the "Remarks & Review" section (see
// getAdmissionForm below). Each group has an Edit affordance that jumps the
// navigator back to that section (create/page.jsx's setActiveSection).
const ReviewSummary = ({ groups = [], onJump }) => {
  const t = useT("ipd");
  return (
    <div className="mx-6 mb-2 space-y-4">
      <div className="rounded-lg border-2 border-gray-300 bg-gray-50 p-4">
        <h3 className="font-semibold text-gray-900">
          {tr(t, "review.title", "Review before you submit")}
        </h3>
        <p className="text-xs text-gray-600 mt-1">
          {tr(
            t,
            "review.intro",
            "Check the details below. Use “Edit” on any group to jump back and make changes — nothing is saved until you submit."
          )}
        </p>
      </div>

      {groups.map((group) => (
        <div key={group.id} className="rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-sm text-gray-800">
              {group.title}
            </h4>
            {group.id !== "review" && onJump && (
              <button
                type="button"
                onClick={() => onJump(group.id)}
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                {t("common.edit")}
              </button>
            )}
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
            {group.rows.map((row) => (
              <div key={row.label} className="flex flex-col min-w-0">
                <dt className="text-xs text-gray-500">{row.label}</dt>
                <dd className="text-sm text-gray-900 break-words">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
};

export const getAdmissionTable = (
  router,
  onViewHistory,
  onDischarge,
  onPrintSummary,
  onTransfer,
  t,
  onOtRequest
) => {
  const T = (key, fallback, opts) => tr(t, `table.${key}`, fallback, opts);
  return [
    // {
    //   header: "Admission Number",
    //   accessor: "admissionNumber",
    //   sortable: true,
    //   render: (row) => (
    //     <div className="max-w-50 text-sm leading-5 font-medium">
    //       {row?.admissionNumber || "-"}
    //     </div>
    //   ),
    // },
    {
      header: T("headers.admission", "Admission"),
      accessor: "admissionNumber",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="w-42 space-y-1.5">
          {/* Admission Number */}
          <div
            className="font-semibold text-primary hover:underline cursor-pointer"
            onClick={() => router.push(`/dashboard/ipdAdmission/${row.id}`)}
          >
            <bdi>{row?.admissionNumber || "-"}</bdi>
          </div>

          {/* Type + Patient Class */}
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <span>
              {row?.admissionType
                ? optLabel(t, "admissionType", row.admissionType)
                : "-"}
            </span>

            <span className="text-gray-300">•</span>

            <span>
              {row?.patientClass
                ? optLabel(t, "patientClass", row.patientClass)
                : "-"}
            </span>
          </div>

          {/* Date */}
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />

            <span>
              {row?.admissionDate
                ? TimeConvert({ utcDateTime: row.admissionDate })
                : "-"}
            </span>
          </div>

          {/* Priority */}
          {row?.priority && (
            <span
              className={`
              inline-flex rounded-md px-1.5 py-0.5
              text-[12px] font-medium
              ${
                row.priority === "Urgent"
                  ? "bg-orange-50 text-orange-600"
                  : "bg-gray-100 text-gray-600"
              }
            `}
            >
              {optLabel(t, "priority", row.priority)}
            </span>
          )}
        </div>
      ),
    },
    {
      header: T("headers.patient", "Patient"),
      accessor: "patientName",
      sortable: true,
      render: (row) => (
        <div className="max-w-62.5 text-sm leading-5">
          <div className="text-primary text-[16px] text-semibold mb-1 capitalize">
            {row?.patientName || "-"}
          </div>
          {row?.patientMRN && (
            <div className="text-xs text-gray-500">
              {T("cells.mrn", "MRN")}: <bdi>{row.patientMRN}</bdi>
            </div>
          )}
        </div>
      ),
    },
    {
      header: T("headers.location", "Location"),
      accessor: "wardName",
      render: (row) => (
        <div className="w-55 space-y-1.5">
          {/* Ward */}
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span
              className="min-w-0 truncate text-sm font-medium text-gray-700"
              title={row?.wardName || ""}
            >
              {row?.wardName || "-"}
            </span>
          </div>

          {/* Room */}
          <div className="flex items-center gap-2">
            <DoorOpen className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span
              className="min-w-0 truncate text-sm font-medium text-gray-700"
              title={row?.roomName || ""}
            >
              {row?.roomName || "-"}
            </span>
          </div>

          {/* Bed */}
          <div className="flex items-center gap-2">
            <Bed className="h-3.5 w-3.5 shrink-0 text-primary" />
            <span
              className="min-w-0 truncate text-sm font-medium text-gray-700"
              title={row?.bedCode || ""}
            >
              {row?.bedCode || "-"}
            </span>
          </div>
        </div>
      ),
    },
    // {
    //   header: "Attending Physician",
    //   accessor: "attendingPhysicianName",
    //   sortable: true,
    //   columnSearchable: true,
    //   render: (row) => (
    //     <div className="max-w-50 text-sm leading-5">
    //       {row?.attendingPhysicianName || "-"}
    //     </div>
    //   ),
    // },
    {
      header: T("headers.clinical", "Clinical"),
      accessor: "admittingDiagnosis",
      columnSearchable: true,
      render: (row) => (
        <div className="w-55 space-y-1.5">
          {/* Diagnosis */}
          <div
            className="line-clamp-2 text-xs font-medium leading-4 text-gray-700"
            title={row?.admittingDiagnosis || ""}
          >
            {row?.admittingDiagnosis || "-"}
          </div>

          {/* Service */}
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <HeartPulse className="h-3.5 w-3.5 shrink-0 text-primary" />

            <span className="truncate">{row?.hospitalServiceName || "-"}</span>
          </div>

          {/* Clinical Badges */}
          <div className="flex flex-wrap gap-1">
            {row?.codeStatus && (
              <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-600">
                {optLabel(t, "codeStatus", row.codeStatus)}
              </span>
            )}

            {row?.isolationPrecaution && row.isolationPrecaution !== "None" && (
              <span className="rounded bg-orange-50 px-1.5 py-0.5 text-[10px] font-medium text-orange-600">
                {T("cells.isolation", "{{type}} Isolation", {
                  type: optLabel(
                    t,
                    "isolationPrecaution",
                    row.isolationPrecaution
                  ),
                })}
              </span>
            )}

            {row?.allergiesReviewed === false && (
              <span className="rounded bg-red-50 px-1.5 py-0.5 text-[10px] font-medium text-red-600">
                {T("cells.allergyReviewPending", "Allergy Review Pending")}
              </span>
            )}
          </div>
        </div>
      ),
    },
    {
      header: T("headers.dischargeStay", "Discharge / Stay"),
      accessor: "dischargeDate",
      sortable: true,
      render: (row) => (
        <div className="w-48 space-y-1.5">
          {/* Status + LOS */}
          <div className="flex items-center gap-2">
            <AdmissionStatusBadge status={row?.status} />

            {row?.lengthOfStayDays != null && (
              <span className="text-[10px] text-gray-500">
                <bdi>
                  {T("cells.los", "LOS: {{days}}d", {
                    days: row.lengthOfStayDays,
                  })}
                </bdi>
              </span>
            )}
          </div>

          {/* Expected discharge for active admission */}
          {row?.status === "Admitted" && row?.expectedDischargeDate && (
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <Clock3 className="h-3.5 w-3.5 shrink-0 text-primary" />

              <span>
                {T("cells.expected", "Expected:")}{" "}
                {TimeConvert({
                  utcDateTime: row.expectedDischargeDate,
                })}
              </span>
            </div>
          )}

          {/* Actual discharge */}
          {row?.dischargeDate && (
            <div className="flex items-center gap-1.5 text-xs text-gray-600">
              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />

              <span>
                {TimeConvert({
                  utcDateTime: row.dischargeDate,
                })}
              </span>
            </div>
          )}

          {/* Disposition */}
          {row?.dischargeDisposition && (
            <div
              className="truncate text-xs text-gray-500"
              title={optLabel(
                t,
                "dischargeDisposition",
                row.dischargeDisposition
              )}
            >
              {T("cells.to", "To:")}{" "}
              {optLabel(t, "dischargeDisposition", row.dischargeDisposition)}
            </div>
          )}

          {/* Condition */}
          {row?.conditionAtDischarge && (
            <div className="text-xs font-medium text-green-600">
              {T("cells.condition", "Condition:")}{" "}
              {optLabel(t, "conditionAtDischarge", row.conditionAtDischarge)}
            </div>
          )}

          {/* Discharging physician */}
          {row?.dischargingPhysicianName && (
            <div
              className="truncate text-[10px] text-gray-400"
              title={row.dischargingPhysicianName}
            >
              {T("cells.by", "By:")} {row.dischargingPhysicianName}
            </div>
          )}
        </div>
      ),
    },

    {
      header: T("headers.careTeam", "Care Team"),
      accessor: "attendingPhysicianName",
      render: (row) => (
        <div className="w-45 space-y-1.5">
          {/* Attending - primary */}
          <div>
            <div className="text-[10px] uppercase tracking-wide text-gray-400">
              {T("cells.attending", "Attending")}
            </div>

            <div className="truncate text-sm font-medium text-gray-700">
              {row?.attendingPhysicianName || "-"}
            </div>
          </div>

          {/* Admitting */}
          <div>
            <div className="text-[10px] uppercase tracking-wide text-gray-400">
              {T("cells.admitting", "Admitting")}
            </div>

            <div className="truncate text-sm text-gray-600">
              {row?.admittingPhysicianName || "-"}
            </div>
          </div>

          {/* Referring */}
          {row?.referringPhysicianName && (
            <div>
              <div className="text-[10px] uppercase tracking-wide text-gray-400">
                {T("cells.referring", "Referring")}
              </div>

              <div className="truncate text-sm text-gray-600">
                {row.referringPhysicianName}
              </div>
            </div>
          )}
        </div>
      ),
    },
    // {
    //   header: "Status",
    //   accessor: "status",
    //   render: (row) => (
    //     <div className="flex items-center gap-2 flex-wrap">
    //       <AdmissionStatusBadge status={row?.status} />
    //       <MlcBadge isMedicoLegalCase={row?.isMedicoLegalCase} />
    //       <VipBadge isVIP={row?.isVIP} />
    //       {row?.status === "Discharged" && row?.lengthOfStayDays != null && (
    //         <span title="Length of Stay" className="text-xs text-gray-500">
    //           LOS: {row.lengthOfStayDays}d
    //         </span>
    //       )}
    //     </div>
    //   ),
    // },
    {
      header: T("headers.flags", "Flags"),
      accessor: "isReAdmission",
      render: (row) => (
        <div className="flex w-36 flex-wrap gap-1.5">
          {row?.isReAdmission && (
            <span className="rounded-md bg-blue-50 px-2 py-1 text-[12px] font-medium text-blue-600">
              {T("flags.reAdmission", "Re-admission")}
            </span>
          )}

          {row?.isVIP && (
            <span className="rounded-md bg-purple-50 px-2 py-1 text-[12px] font-medium text-purple-600">
              {T("flags.vip", "VIP")}
            </span>
          )}

          {row?.isMedicoLegalCase && (
            <span className="rounded-md bg-red-50 px-2 py-1 text-[12px] font-medium text-red-600">
              {T("flags.mlc", "MLC")}
            </span>
          )}

          {row?.advanceDirectiveOnFile && (
            <span className="rounded-md bg-green-50 px-2 py-1 text-[12px] font-medium text-green-600">
              {T("flags.directive", "Directive")}
            </span>
          )}

          {row?.consentObtained && (
            <span className="rounded-md bg-green-50 px-2 py-1 text-[12px] font-medium text-green-600">
              {T("flags.consent", "Consent")}
            </span>
          )}

          {row?.isDischargeReady && row?.status === "Admitted" && (
            <span className="rounded-md bg-orange-50 px-2 py-1 text-[12px] font-medium text-orange-600">
              {T("flags.dischargeReady", "Discharge Ready")}
            </span>
          )}
        </div>
      ),
    },
    {
      header: T("headers.action", "Action"),
      accessor: "action",
      render: (row) => (
        <DropdownMenu dir={docDir()}>
          <DropdownMenuTrigger asChild>
            <Ellipsis className="h-5 w-5 cursor-pointer rotate-90" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onClick={() => router.push(`/dashboard/ipdAdmission/${row.id}`)}
              className="cursor-pointer gap-2"
            >
              <Eye className="h-4 w-4" />
              {T("actions.viewDetails", "View Details")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push(
                  `/dashboard/ipdAdmission/create?admissionId=${row.id}`
                )
              }
              className="cursor-pointer gap-2"
            >
              <FiEdit className="h-4 w-4" />
              {T("actions.editAdmission", "Edit Admission")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => onViewHistory?.(row)}
              className="cursor-pointer gap-2"
            >
              <FiClock className="h-4 w-4" />
              {T("actions.admissionHistory", "Admission History")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/ipdVitals?admissionId=${row.id}`)
              }
              className="cursor-pointer gap-2"
            >
              <FiActivity className="h-4 w-4" />
              {T("actions.vitals", "Vitals & Monitoring")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/ipdMedications?admissionId=${row.id}`)
              }
              className="cursor-pointer gap-2"
            >
              <FiClipboard className="h-4 w-4" />
              {T("actions.medicationOrders", "Medication Orders")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/ipdNursingNotes?admissionId=${row.id}`)
              }
              className="cursor-pointer gap-2"
            >
              <FiFileText className="h-4 w-4" />
              {T("actions.nursingNotes", "Nursing Notes")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/ipdIntakeOutput?admissionId=${row.id}`)
              }
              className="cursor-pointer gap-2"
            >
              <FiDroplet className="h-4 w-4" />
              {T("actions.intakeOutput", "Intake & Output")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/ipdDoctorNotes?admissionId=${row.id}`)
              }
              className="cursor-pointer gap-2"
            >
              <FiEdit3 className="h-4 w-4" />
              {T("actions.doctorNotes", "Doctor Notes (SOAP)")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/ipdPatientSafety?admissionId=${row.id}`)
              }
              className="cursor-pointer gap-2"
            >
              <FiShield className="h-4 w-4" />
              {T("actions.patientSafety", "Patient Safety")}
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/ipdReferrals?admissionId=${row.id}`)
              }
              className="cursor-pointer gap-2"
            >
              <FiShare2 className="h-4 w-4" />
              {T("actions.referrals", "Referrals")}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            {row.status === "Admitted" && (
              <>
                <DropdownMenuItem
                  onClick={() => onTransfer?.(row)}
                  className="cursor-pointer gap-2"
                >
                  <FiShuffle className="h-4 w-4" />
                  {T("actions.transferPatient", "Transfer Patient")}
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() => onDischarge?.(row)}
                  className="cursor-pointer gap-2 text-red-600 focus:text-red-600"
                >
                  <FiLogOut className="h-4 w-4" />
                  {T("actions.dischargePatient", "Discharge Patient")}
                </DropdownMenuItem>
              </>
            )}

            {row.status === "Admitted" && (
              <>
                {/* <DropdownMenuItem
                  onClick={() => onTransfer?.(row)}
                  className="cursor-pointer gap-2"
                >
                  <FiShuffle className="h-4 w-4" />
                  {T("actions.transferPatient", "Transfer Patient")}
                </DropdownMenuItem> */}

                <DropdownMenuItem
                  onClick={() => onOtRequest?.(row)}
                  className="cursor-pointer gap-2"
                >
                  <FiScissors className="h-4 w-4" />
                  {T("actions.otTransfer", "OT Transfer")}
                </DropdownMenuItem>

                {/* Discharge item unchanged */}
              </>
            )}

            {row.status === "Discharged" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onPrintSummary?.(row)}
                  className="cursor-pointer gap-2"
                >
                  <FiPrinter className="h-4 w-4" />
                  {T(
                    "actions.printDischargeSummary",
                    "Print Discharge Summary"
                  )}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];
};

// wardId/roomId here are UI-only cascade selectors used to filter Room/Bed
// dropdowns on create — they are not part of the Admission DTO. On edit,
// ward/room/bed/status/patient/admissionDate are shown read-only since the
// backend does not accept changes to them via PUT.
//
// Every field below carries a `section` id matching ADMISSION_SECTIONS —
// FormMaster (see its `activeSection` prop) uses this to show only the
// currently-active section's fields while keeping every other section's
// fields mounted/registered (hidden via CSS, not removed), so react-hook-form
// values/validation for sections the user isn't currently looking at are not
// lost — see create/page.jsx's Admission Navigator.
export const getAdmissionForm = ({
  isEditMode = false,
  loadPatients,
  loadAdmittingPhysicians,
  loadAttendingPhysicians,
  loadReferringPhysicians,
  loadHospitalServices,
  wardOptions = [],
  roomOptions = [],
  bedOptions = [],
  hasVacantBeds = true,
  roomSelected = false,
  onWardChange,
  onRoomChange,
  admissionData,
  isMlcChecked = false,
  onMlcCheckedChange,
  onMlcRemarksChange,
  onPatientChange,
  admitSourceValue = "",
  onAdmitSourceChange,
  isReAdmissionChecked = false,
  onReAdmissionCheckedChange,
  onReAdmissionReasonChange,
  previousAdmissionId,
  onPreviousAdmissionChange,
  previousAdmissionNumber,
  loadPreviousAdmissions,
  loadOPDVisits,
  patientId,
  onSourceOPDVisitChange,
  sourceOPDVisitLabel,
  allergiesReviewedChecked = false,
  onAllergiesReviewedChange,
  isVIPChecked = false,
  onIsVIPChange,
  codeStatusValue = "Full Code",
  onCodeStatusChange,
  isolationPrecautionValue = "None",
  onIsolationPrecautionChange,
  advanceDirectiveChecked = false,
  onAdvanceDirectiveChange,
  consentObtainedChecked = false,
  onConsentObtainedChange,
  isDischargeReadyChecked = false,
  onIsDischargeReadyChange,
  onAdmittingPhysicianChange,
  onAttendingPhysicianChange,
  onReferringPhysicianChange,
  onHospitalServiceChange,
  reviewGroups = [],
  onJumpToSection,
  t,
} = {}) => {
  const L = (key, fallback) => tr(t, `form.labels.${key}`, fallback);
  const FT = (key, fallback, opts) => tr(t, `form.text.${key}`, fallback, opts);
  return [
    // ---- Section: Patient & Core Info ----
    {
      name: "coreInfoDivider",
      label: tr(t, "form.dividers.core", "Patient & Core Info"),
      type: "divider",
      gridCols: 12,
      section: "core",
    },
    ...(isEditMode
      ? [
          {
            name: "admissionNumber",
            label: L("admissionNumber", "Admission Number"),
            type: "readonly",
            gridCols: 1,
            section: "core",
          },
          {
            name: "patientDisplay",
            label: L("patient", "Patient"),
            type: "readonly",
            gridCols: 1,
            section: "core",
          },
          {
            name: "statusDisplay",
            label: L("status", "Status"),
            type: "content",
            gridCols: 1,
            section: "core",
            content: <StatusDisplay status={admissionData?.status} />,
          },
        ]
      : [
          {
            name: "patientId",
            label: L("patient", "Patient"),
            type: "asyncSelect",
            loadOptions: loadPatients,
            getOptionValue: (p) => p.id,
            getOptionLabel: (p) =>
              p?.mrnNumber
                ? `${p.patientName} (${p.mrnNumber})`
                : p.patientName,
            required: true,
            gridCols: 1,
            section: "core",
            onChange: onPatientChange,
          },
        ]),
    {
      name: "admissionType",
      label: L("admissionType", "Admission Type"),
      type: "select",
      options: localize(t, "admissionType", ADMISSION_TYPE_OPTIONS),
      required: true,
      gridCols: 1,
      section: "core",
    },
    {
      name: "admitSource",
      label: L("admitSource", "Admit Source"),
      type: "select",
      options: localize(t, "admitSource", ADMIT_SOURCE_OPTIONS),
      required: true,
      gridCols: 1,
      section: "core",
      onChange: onAdmitSourceChange,
    },
    {
      name: "sourceOPDVisitId",
      label: L("sourceOPDVisit", "Source OPD Visit (optional)"),
      type: "asyncSelect",
      loadOptions: loadOPDVisits,
      getOptionValue: (v) => v.visitId,
      getOptionLabel: (v) =>
        `${v.visitNumber || FT("visit", "Visit")} — ${
          v.visitDate ? String(v.visitDate).slice(0, 10) : "-"
        }${v.providerName ? ` (${v.providerName})` : ""}`,
      isDisabled: !patientId,
      placeholder: patientId
        ? FT("sourceOPDVisitSearch", "Search this patient's OPD visits...")
        : FT("sourceOPDVisitSelectPatient", "Select a patient first"),
      // Edit mode loads with a stored id but no joined visit-number display
      // field on the DTO (unlike previousAdmissionId) — fall back to a short
      // id-based label so the picker shows *something* selected rather than
      // appearing blank/broken until the user re-searches.
      defaultOptions:
        isEditMode && admissionData?.sourceOPDVisitId
          ? [
              {
                visitId: admissionData.sourceOPDVisitId,
                visitNumber:
                  sourceOPDVisitLabel ||
                  FT("visitShort", "Visit {{id}}…", {
                    id: admissionData.sourceOPDVisitId.slice(0, 8),
                  }),
              },
            ]
          : [],
      gridCols: 1,
      section: "core",
      onChange: onSourceOPDVisitChange,
      helperText: FT(
        "sourceOPDVisitHelp",
        "If this admission was converted from an OPD visit, link it here."
      ),
    },
    ...(isEditMode
      ? [
          {
            name: "admissionDateDisplay",
            label: L("admissionDate", "Admission Date"),
            type: "readonly",
            gridCols: 1,
            section: "core",
          },
        ]
      : [
          {
            name: "admissionDate",
            label: L("admissionDateTime", "Admission Date & Time"),
            type: "datetime",
            required: true,
            gridCols: 1,
            section: "core",
          },
        ]),
    {
      name: "arrivalMode",
      label: L("arrivalMode", "Arrival Mode"),
      type: "select",
      options: localize(t, "arrivalMode", ARRIVAL_MODE_OPTIONS),
      required: true,
      gridCols: 1,
      section: "core",
    },
    {
      name: "expectedLOS",
      label: L("expectedLOS", "Expected Length of Stay (days)"),
      type: "number",
      min: 0,
      gridCols: 1,
      section: "core",
    },

    // ---- Section: Physicians & Diagnosis ----
    {
      name: "physiciansDivider",
      label: tr(t, "form.dividers.physicians", "Physicians & Diagnosis"),
      type: "divider",
      gridCols: 12,
      section: "physicians",
    },
    {
      name: "admittingPhysicianId",
      label: L("admittingPhysician", "Admitting Physician"),
      type: "asyncSelect",
      loadOptions: loadAdmittingPhysicians,
      getOptionValue: (p) => p.id,
      getOptionLabel: (p) =>
        p?.specializationName
          ? `${p.providerName} (${p.specializationName})`
          : p.providerName,
      required: true,
      gridCols: 1,
      section: "physicians",
      onChange: onAdmittingPhysicianChange,
      defaultOptions:
        isEditMode && admissionData?.admittingPhysicianId
          ? [
              {
                id: admissionData.admittingPhysicianId,
                providerName: admissionData.admittingPhysicianName,
              },
            ]
          : [],
    },
    {
      name: "attendingPhysicianId",
      label: L("attendingPhysician", "Attending Physician"),
      type: "asyncSelect",
      loadOptions: loadAttendingPhysicians,
      getOptionValue: (p) => p.id,
      getOptionLabel: (p) =>
        p?.specializationName
          ? `${p.providerName} (${p.specializationName})`
          : p.providerName,
      required: true,
      gridCols: 1,
      section: "physicians",
      onChange: onAttendingPhysicianChange,
      defaultOptions:
        isEditMode && admissionData?.attendingPhysicianId
          ? [
              {
                id: admissionData.attendingPhysicianId,
                providerName: admissionData.attendingPhysicianName,
              },
            ]
          : [],
    },
    {
      name: "referringPhysicianId",
      label: L("referringPhysician", "Referring Physician"),
      type: "asyncSelect",
      loadOptions: loadReferringPhysicians,
      getOptionValue: (p) => p.id,
      getOptionLabel: (p) =>
        p?.specializationName
          ? `${p.providerName} (${p.specializationName})`
          : p.providerName,
      gridCols: 1,
      section: "physicians",
      onChange: onReferringPhysicianChange,
      defaultOptions:
        isEditMode && admissionData?.referringPhysicianId
          ? [
              {
                id: admissionData.referringPhysicianId,
                providerName: admissionData.referringPhysicianName,
              },
            ]
          : [],
    },
    {
      name: "admittingDiagnosis",
      label: L("admittingDiagnosis", "Admitting Diagnosis"),
      type: "textarea",
      required: true,
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "hospitalServiceId",
      label: L("hospitalService", "Hospital / Medical Service"),
      type: "asyncSelect",
      loadOptions: loadHospitalServices,
      getOptionValue: (p) => p.id,
      getOptionLabel: (p) => p.specialityName || "-",
      required: true,
      gridCols: 1,
      section: "physicians",
      onChange: onHospitalServiceChange,
      defaultOptions:
        isEditMode && admissionData?.hospitalServiceId
          ? [
              {
                id: admissionData.hospitalServiceId,
                specialityName: admissionData.hospitalServiceName,
              },
            ]
          : [],
    },
    {
      name: "secondaryDiagnoses",
      label: L(
        "secondaryDiagnoses",
        "Secondary / Comorbid Diagnoses (optional)"
      ),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "chiefComplaints",
      label: L("chiefComplaints", "Chief Complaints (optional)"),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "relevantHistory",
      label: L("relevantHistory", "Relevant History (optional)"),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "historyOfPresentIllness",
      label: L(
        "historyOfPresentIllness",
        "History of Present Illness (optional)"
      ),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "pastSurgicalHistory",
      label: L("pastSurgicalHistory", "Past Surgical History (optional)"),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "familySocialHistory",
      label: L("familySocialHistory", "Family & Social History (optional)"),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "homeMedicationHistory",
      label: L(
        "homeMedicationHistory",
        "Home Medications (prior to admission) (optional)"
      ),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },
    {
      name: "initialExaminationFindings",
      label: L(
        "initialExaminationFindings",
        "Initial Examination Findings (optional)"
      ),
      type: "textarea",
      gridCols: 3,
      section: "physicians",
    },

    // ---- Section: Encounter Classification ----
    {
      name: "encounterClassificationDivider",
      label: tr(t, "form.dividers.encounter", "Encounter Classification"),
      type: "divider",
      gridCols: 12,
      section: "encounter",
    },
    {
      name: "patientClass",
      label: L("patientClass", "Patient Class"),
      type: "select",
      options: localize(t, "patientClass", PATIENT_CLASS_OPTIONS),
      required: true,
      gridCols: 1,
      section: "encounter",
    },
    {
      name: "priority",
      label: L("priority", "Priority"),
      type: "select",
      options: localize(t, "priority", PRIORITY_OPTIONS),
      required: true,
      gridCols: 1,
      section: "encounter",
    },
    {
      name: "levelOfCare",
      label: L("levelOfCare", "Level of Care"),
      type: "select",
      options: localize(t, "levelOfCare", LEVEL_OF_CARE_OPTIONS),
      required: true,
      gridCols: 1,
      section: "encounter",
    },
    {
      name: "financialClass",
      label: L("financialClass", "Financial Class"),
      type: "select",
      options: localize(t, "financialClass", FINANCIAL_CLASS_OPTIONS),
      required: true,
      gridCols: 1,
      section: "encounter",
    },

    // ---- Section: Readmission & Transfer ----
    {
      name: "readmissionDivider",
      label: tr(t, "form.dividers.readmission", "Readmission & Transfer"),
      type: "divider",
      gridCols: 12,
      section: "readmission",
    },
    {
      name: "reAdmissionSection",
      label: L("readmissionContext", "Readmission & Transfer Context"),
      type: "content",
      gridCols: 12,
      section: "readmission",
      content: (
        <ReAdmissionSection
          checked={isReAdmissionChecked}
          onCheckedChange={onReAdmissionCheckedChange}
          reasonDefaultValue={admissionData?.reAdmissionReason}
          onReasonChange={onReAdmissionReasonChange}
          previousAdmissionId={previousAdmissionId}
          onPreviousAdmissionChange={onPreviousAdmissionChange}
          previousAdmissionNumber={previousAdmissionNumber}
          loadPreviousAdmissions={loadPreviousAdmissions}
        />
      ),
    },
    ...(admitSourceValue === "Transfer from Another Facility"
      ? [
          {
            name: "transferringFacilityName",
            label: L("transferringFacilityName", "Transferring Facility Name"),
            type: "text",
            gridCols: 2,
            section: "readmission",
          },
        ]
      : []),

    // ---- Section: Ward / Room / Bed ----
    {
      name: "wardRoomBedDivider",
      label: tr(t, "form.dividers.wardRoomBed", "Ward / Room / Bed Assignment"),
      type: "divider",
      gridCols: 12,
      section: "wardRoomBed",
    },
    ...(isEditMode
      ? [
          {
            name: "bedAssignmentDisplay",
            label: L("wardRoomBed", "Ward / Room / Bed"),
            type: "content",
            gridCols: 3,
            section: "wardRoomBed",
            content: (
              <BedAssignmentDisplay
                wardName={admissionData?.wardName}
                roomName={admissionData?.roomName}
                bedCode={admissionData?.bedCode}
              />
            ),
          },
        ]
      : [
          {
            name: "wardId",
            label: L("ward", "Ward"),
            type: "select",
            options: wardOptions,
            required: true,
            onChange: onWardChange,
            gridCols: 1,
            section: "wardRoomBed",
          },
          {
            name: "roomId",
            label: L("room", "Room"),
            type: "select",
            options: roomOptions,
            required: true,
            disabled: roomOptions.length === 0,
            onChange: onRoomChange,
            gridCols: 1,
            section: "wardRoomBed",
          },
          ...(roomSelected && !hasVacantBeds
            ? [
                {
                  name: "bedIdNotice",
                  label: L("bed", "Bed"),
                  type: "content",
                  gridCols: 1,
                  section: "wardRoomBed",
                  content: (
                    <div>
                      <label className="block font-medium mb-2 md:text-sm lg:text-base">
                        {L("bed", "Bed")}
                        <span className="text-red-500">*</span>
                      </label>
                      <div className="w-full px-4 py-2 border border-red-200 rounded-lg bg-red-50 text-sm text-red-600">
                        {FT("noVacantBeds", "No vacant beds in this room")}
                      </div>
                    </div>
                  ),
                },
              ]
            : [
                {
                  name: "bedId",
                  label: L("bed", "Bed"),
                  type: "select",
                  options: bedOptions,
                  required: true,
                  disabled: bedOptions.length === 0,
                  gridCols: 1,
                  section: "wardRoomBed",
                },
              ]),
        ]),

    // ---- Section: Clinical Safety ----
    {
      name: "clinicalSafetyDivider",
      label: tr(t, "form.dividers.clinicalSafety", "Clinical Safety Snapshot"),
      type: "divider",
      gridCols: 12,
      section: "clinicalSafety",
    },
    {
      name: "heightCm",
      label: L("heightCm", "Height (cm)"),
      type: "float",
      min: 0,
      gridCols: 1,
      section: "clinicalSafety",
    },
    {
      name: "weightKg",
      label: L("weightKg", "Weight (kg)"),
      type: "float",
      min: 0,
      gridCols: 1,
      section: "clinicalSafety",
    },
    {
      name: "dietPreference",
      label: L("dietPreference", "Diet Preference"),
      type: "select",
      options: localize(t, "dietPreference", DIET_PREFERENCE_OPTIONS),
      gridCols: 1,
      section: "clinicalSafety",
    },
    {
      name: "allergiesReviewedField",
      label: L("allergiesReviewed", "Allergies Reviewed"),
      type: "content",
      gridCols: 12,
      section: "clinicalSafety",
      content: (
        <InlineCheckboxField
          id="allergiesReviewed"
          label={FT(
            "allergiesReviewedCheckbox",
            "Allergies reviewed and confirmed at admission"
          )}
          checked={allergiesReviewedChecked}
          onChange={onAllergiesReviewedChange}
        />
      ),
    },

    // ---- Section: Clinical Governance ----
    {
      name: "governanceSection",
      label: L("governance", "Clinical Governance"),
      type: "content",
      gridCols: 12,
      section: "governance",
      content: (
        <GovernanceSection
          codeStatus={codeStatusValue}
          onCodeStatusChange={onCodeStatusChange}
          isolationPrecaution={isolationPrecautionValue}
          onIsolationPrecautionChange={onIsolationPrecautionChange}
          advanceDirectiveOnFile={advanceDirectiveChecked}
          onAdvanceDirectiveChange={onAdvanceDirectiveChange}
          consentObtained={consentObtainedChecked}
          onConsentChange={onConsentObtainedChange}
        />
      ),
    },

    // ---- Section: Special Needs & MLC ----
    {
      name: "specialNeedsDivider",
      label: tr(t, "form.dividers.specialNeedsMlc", "Special Needs & MLC"),
      type: "divider",
      gridCols: 12,
      section: "specialNeedsMlc",
    },
    {
      name: "isVIPField",
      label: L("vip", "VIP"),
      type: "content",
      gridCols: 12,
      section: "specialNeedsMlc",
      content: (
        <InlineCheckboxField
          id="isVIP"
          label={FT("vipPatient", "VIP Patient")}
          checked={isVIPChecked}
          onChange={onIsVIPChange}
        />
      ),
    },
    {
      name: "specialArrangements",
      label: L(
        "specialArrangements",
        "Special Arrangements (e.g. Interpreter, Wheelchair, Attendant)"
      ),
      type: "text",
      gridCols: 2,
      section: "specialNeedsMlc",
    },
    {
      name: "preferredLanguage",
      label: L("preferredLanguage", "Preferred Language"),
      type: "text",
      gridCols: 1,
      section: "specialNeedsMlc",
    },
    {
      name: "mlcSection",
      label: L("mlc", "Medico-Legal Case"),
      type: "content",
      gridCols: 12,
      section: "specialNeedsMlc",
      content: (
        <MlcSection
          checked={isMlcChecked}
          onCheckedChange={onMlcCheckedChange}
          remarksDefaultValue={admissionData?.mlcRemarks}
          onRemarksChange={onMlcRemarksChange}
        />
      ),
    },

    // ---- Section: Discharge Planning (Stage 1 — readiness flag only; the
    // actual discharge is a separate, dedicated dialog on page.jsx, not part
    // of this form) ----
    {
      name: "dischargePlanningDivider",
      label: tr(t, "form.dividers.dischargePlanning", "Discharge Planning"),
      type: "divider",
      gridCols: 12,
      section: "dischargePlanning",
    },
    {
      name: "isDischargeReadyField",
      label: L("dischargeReady", "Discharge Ready"),
      type: "content",
      gridCols: 12,
      section: "dischargePlanning",
      content: (
        <InlineCheckboxField
          id="isDischargeReady"
          label={FT("dischargeReadyCheckbox", "Patient is ready for discharge")}
          description={FT(
            "dischargeReadyHelp",
            "Flags this admission on the discharge-planning worklist. This does not discharge the patient — that is a separate, deliberate action."
          )}
          checked={isDischargeReadyChecked}
          onChange={onIsDischargeReadyChange}
        />
      ),
    },
    ...(isDischargeReadyChecked
      ? [
          {
            name: "expectedDischargeDate",
            label: L("expectedDischargeDate", "Expected Discharge Date"),
            type: "date",
            gridCols: 1,
            section: "dischargePlanning",
          },
        ]
      : []),

    // ---- Section: Remarks & Review ----
    {
      name: "reviewDivider",
      label: tr(t, "form.dividers.review", "Remarks & Review"),
      type: "divider",
      gridCols: 12,
      section: "review",
    },
    {
      name: "remarks",
      label: L("remarks", "Remarks"),
      type: "textarea",
      gridCols: 3,
      section: "review",
    },
    {
      name: "reviewSummary",
      label: L("reviewSummary", "Review Summary"),
      type: "content",
      gridCols: 12,
      section: "review",
      content: <ReviewSummary groups={reviewGroups} onJump={onJumpToSection} />,
    },
  ];
};
