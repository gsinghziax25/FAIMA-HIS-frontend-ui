"use client";

import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

// Values are sent to / compared with the API and stay English; labels are translated at render
// through endoscopy.<group>.<keySlug(value)> in the "opd" dictionary.
export const PROCEDURE_TYPES = ["Gastroscopy", "Colonoscopy", "Bronchoscopy", "Cystoscopy", "ERCP", "Other"];
export const SEDATION_TYPES = ["None", "Topical", "Conscious", "Deep", "GA"];
export const PRIORITIES = ["Elective", "Urgent", "Emergency"];

// Modified Aldrete total at/above which the patient is fit for discharge from recovery.
export const ALDRETE_THRESHOLD = 9;
export const OPEN_STATUSES = "Scheduled,InProgress,Recovery";

export const enumLabel = (t, group, value) =>
  value ? t(`endoscopy.${group}.${keySlug(value)}`, { defaultValue: String(value) }) : "-";

// OPD request priorities (Routine / Urgent / STAT ...) -> unit priorities (Elective / Urgent / Emergency).
export const normalizePriority = (priority) => {
  const v = String(priority || "").trim().toLowerCase();
  if (v === "emergency" || v === "stat") return "Emergency";
  if (v === "urgent") return "Urgent";
  return "Elective";
};

// Same keyword inference the server applies, used only to pre-select the type in the schedule dialog.
export const inferProcedureType = (name) => {
  const n = String(name || "").toLowerCase();
  if (n.includes("ercp")) return "ERCP";
  if (n.includes("colon") || n.includes("sigmoid")) return "Colonoscopy";
  if (n.includes("gastro") || n.includes("egd") || n.includes("esophago") || n.includes("oesophago")) return "Gastroscopy";
  if (n.includes("bronch")) return "Bronchoscopy";
  if (n.includes("cysto")) return "Cystoscopy";
  return "Other";
};

const STATUS_STYLES = {
  Requested: "bg-amber-50 text-amber-700 border-amber-200",
  Scheduled: "bg-blue-50 text-blue-700 border-blue-200",
  InProgress: "bg-orange-50 text-orange-700 border-orange-200",
  Recovery: "bg-purple-50 text-purple-700 border-purple-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-red-50 text-red-700 border-red-200",
};

const PRIORITY_STYLES = {
  Elective: "bg-gray-100 text-gray-600 border-gray-300",
  Routine: "bg-gray-100 text-gray-600 border-gray-300",
  Urgent: "bg-amber-50 text-amber-700 border-amber-200",
  Emergency: "bg-red-50 text-red-700 border-red-200",
  STAT: "bg-red-50 text-red-700 border-red-200",
};

const pill = "inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap";

export const StatusBadge = ({ status }) => {
  const t = useT("opd");
  return (
    <span className={`${pill} ${STATUS_STYLES[status] || "bg-gray-100 text-gray-600 border-gray-300"}`}>
      {enumLabel(t, "status", status)}
    </span>
  );
};

export const PriorityBadge = ({ priority }) => {
  const t = useT("opd");
  if (!priority) return <span>-</span>;
  return (
    <span className={`${pill} ${PRIORITY_STYLES[priority] || "bg-gray-100 text-gray-600 border-gray-300"}`}>
      {enumLabel(t, "priority", priority)}
    </span>
  );
};

// Patient cell shared by the request and case tables.
export const PatientCell = ({ name, nameArabic, mrn }) => {
  const t = useT("opd");
  return (
    <div className="text-sm leading-5">
      <div className="font-medium">{name || "-"}</div>
      {nameArabic && (
        <div dir="rtl" className="text-xs text-gray-500 text-start">
          {nameArabic}
        </div>
      )}
      {mrn && (
        <div className="text-xs text-gray-500">
          {t("endoscopy.common.mrn")}: <bdi>{mrn}</bdi>
        </div>
      )}
    </div>
  );
};
