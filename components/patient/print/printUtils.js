// Shared helpers for the patient identification print set (card, wristband, label, forms).
// Standards: Joint Commission NPSG.01.01.01 (two identifiers: full name + MRN/DOB on every artefact),
// HL7 FHIR Patient.identifier (the barcode / QR encode the MRN), bilingual KSA documents.

export const DOCUMENT_TYPES = ["Card", "Wristband", "Label", "RegistrationForm", "ConsentForm"];

// Physical page of each artefact, in millimetres. Used for the preview frame and for the @page rule.
export const PAGE_SPECS = {
  Card: { w: 85.6, h: 54, margin: 0, pages: 2 }, // CR80 / ISO 7810 ID-1, front + back
  Wristband: { w: 250, h: 25, margin: 0, pages: 1 },
  Label: { w: 50, h: 25, margin: 0, pages: 1 },
  RegistrationForm: { w: 210, h: 297, margin: 0, pages: 1 }, // A4, margins handled inside the document
  ConsentForm: { w: 210, h: 297, margin: 0, pages: 1 },
};

// Preview zoom so wide artefacts fit the dialog.
export const PREVIEW_ZOOM = { Card: 1.5, Wristband: 0.62, Label: 3, RegistrationForm: 0.62, ConsentForm: 0.62 };

const clean = (v) => (v === undefined || v === null ? "" : String(v).trim());

export const join = (...parts) => parts.map(clean).filter(Boolean).join(" ");

/** Saudi four-part name: First, Father (middle), Grandfather, Family (last). */
export function fullNameEn(patient) {
  if (!patient) return "";
  return join(
    patient.patientName,
    patient.patientMiddleName,
    patient.grandfatherName,
    patient.patientLastName
  );
}

export function fullNameAr(patient) {
  return clean(patient?.patientNameArabic);
}

/** Name shown for the given print language, falling back so the artefact is never nameless. */
export function displayNames(patient, language) {
  const en = fullNameEn(patient);
  const ar = fullNameAr(patient);
  const showEn = language === "en" || language === "both" || !ar;
  const showAr = (language === "ar" || language === "both") && !!ar;
  return { en, ar, showEn, showAr };
}

export const GENDER_KEYS = { 0: "male", 1: "female", 2: "other" };
export const genderKey = (g) => GENDER_KEYS[Number(g)] || "other";

export function genderShort(g) {
  return { 0: "M", 1: "F", 2: "O" }[Number(g)] || "";
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** dd Mon yyyy with Western digits, so the date reads identically in every language (NPSG: unambiguous identifier). */
export function formatDate(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime()) || d.getFullYear() < 1900) return "";
  return `${String(d.getDate()).padStart(2, "0")} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatDateTime(value) {
  if (!value) return "";
  const normalized = /(?:Z|[+-]\d{2}:\d{2})$/i.test(String(value)) ? value : `${value}Z`;
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return "";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${formatDate(d)} ${hh}:${mm}`;
}

export function ageText(patient) {
  if (patient?.age !== undefined && patient?.age !== null && patient.age !== "") {
    const a = Number(patient.age);
    if (!Number.isNaN(a)) return a < 1 ? "<1" : String(Math.floor(a));
  }
  if (!patient?.dob) return "";
  const d = new Date(patient.dob);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  let years = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) years -= 1;
  return years < 1 ? "<1" : String(years);
}

export const phoneText = (cc, number) => {
  const n = clean(number);
  if (!n) return "";
  const code = clean(cc);
  return code ? `${code.startsWith("+") ? code : `+${code}`} ${n}` : n;
};

/** One-line address from a PatientAddressDTO. */
export function addressLine(a) {
  if (!a) return "";
  return [a.address1, a.address2, a.address3, a.areaName, a.cityName, a.stateName, a.countryName, a.postCode ? String(a.postCode) : ""]
    .map(clean)
    .filter(Boolean)
    .join(", ");
}

export const ADDRESS_TYPE_KEYS = { 0: "correspondence", 1: "permanent" };

export const mrnOf = (patient) => clean(patient?.mrnNumber);

/** Builds a full HTML document string for the isolated print frame. */
export function buildPrintDocument({ title, bodyHtml, css, pageCss, dir = "ltr" }) {
  const safeTitle = String(title || "Print").replace(/[<>&]/g, "");
  return `<!DOCTYPE html><html dir="${dir}"><head><meta charset="utf-8"><title>${safeTitle}</title><style>${css}</style><style>${pageCss}</style></head><body>${bodyHtml}</body></html>`;
}

export function pageCssFor(documentType) {
  const spec = PAGE_SPECS[documentType] || PAGE_SPECS.RegistrationForm;
  return `@page{size:${spec.w}mm ${spec.h}mm;margin:${spec.margin}mm}html,body{margin:0;padding:0;background:#fff}`;
}
