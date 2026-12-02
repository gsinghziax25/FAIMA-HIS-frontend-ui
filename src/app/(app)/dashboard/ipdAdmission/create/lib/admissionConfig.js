import {
  FiFileText,
  FiUsers,
  FiLayers,
  FiHome,
  FiHeart,
  FiShield,
  FiStar,
  FiClipboard,
} from "react-icons/fi";
import {
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";

export const TRANSFER_SOURCE = "Transfer from Another Facility";

// `fields` drives per-step trigger() gating and error → step mapping.
export const ADMISSION_STEPS = [
  {
    id: "core",
    title: "Patient & Core Info",
    subtitle: "Admission details and source",
    description: "Provide admission details and source information",
    icon: FiFileText,
    fields: ["patientId", "admissionType", "admitSource", "sourceOPDVisitId", "admissionDate", "arrivalMode", "expectedLOS"],
  },
  {
    id: "physicians",
    title: "Physicians & Diagnosis",
    subtitle: "Attending doctor and diagnosis",
    description: "Assign the care team and record the admitting diagnosis",
    icon: FiUsers,
    fields: [
      "admittingPhysicianId", "attendingPhysicianId", "referringPhysicianId", "hospitalServiceId",
      "admittingDiagnosis", "secondaryDiagnoses", "chiefComplaints", "relevantHistory",
      "historyOfPresentIllness", "pastSurgicalHistory", "familySocialHistory",
      "homeMedicationHistory", "initialExaminationFindings",
    ],
  },
  {
    id: "encounter",
    title: "Encounter Classification",
    subtitle: "Type of encounter",
    description: "Classify the encounter and link any prior admission",
    icon: FiLayers,
    fields: ["patientClass", "priority", "levelOfCare", "financialClass", "isReAdmission", "previousAdmissionId", "reAdmissionReason", "transferringFacilityName"],
  },
  {
    id: "wardRoomBed",
    title: "Ward / Room / Bed",
    subtitle: "Assign bed and ward",
    description: "Allocate a vacant bed for this admission",
    icon: FiHome,
    fields: ["wardId", "roomId", "bedId"],
  },
  {
    id: "clinicalSafety",
    title: "Clinical Safety",
    subtitle: "Precautions and requirements",
    description: "Capture the clinical safety snapshot at admission",
    icon: FiHeart,
    fields: ["heightCm", "weightKg", "dietPreference", "allergiesReviewed"],
  },
  {
    id: "governance",
    title: "Clinical Governance",
    subtitle: "Consent and compliance",
    description: "Code status, isolation precautions and consent",
    icon: FiShield,
    fields: ["codeStatus", "isolationPrecaution", "advanceDirectiveOnFile", "consentObtained"],
  },
  {
    id: "specialNeeds",
    title: "Special Needs & MLC",
    subtitle: "Special handling requirements",
    description: "Special arrangements and medico-legal details",
    icon: FiStar,
    fields: ["isVIP", "specialArrangements", "preferredLanguage", "isMedicoLegalCase", "mlcRemarks"],
  },
  {
    id: "review",
    title: "Remarks & Review",
    subtitle: "Additional notes",
    description: "Add remarks and discharge planning, then review before submitting",
    icon: FiClipboard,
    fields: ["remarks", "isDischargeReady", "expectedDischargeDate"],
  },
];

// datetime-local needs local "YYYY-MM-DDTHH:mm" (toISOString() would shift to UTC).
export const nowLocalDatetimeInput = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const OPTIONAL_TEXT_FIELDS = [
  "secondaryDiagnoses", "chiefComplaints", "relevantHistory", "historyOfPresentIllness",
  "pastSurgicalHistory", "familySocialHistory", "homeMedicationHistory",
  "initialExaminationFindings", "specialArrangements", "preferredLanguage",
];

export const getCreateDefaults = () => ({
  patientId: null, admissionType: null, admitSource: null, sourceOPDVisitId: null,
  admissionDate: nowLocalDatetimeInput(), arrivalMode: null, expectedLOS: "",
  admittingPhysicianId: null, attendingPhysicianId: null, referringPhysicianId: null,
  hospitalServiceId: null, admittingDiagnosis: "",
  ...Object.fromEntries(OPTIONAL_TEXT_FIELDS.map((k) => [k, ""])),
  patientClass: null, priority: null, levelOfCare: "General Ward", financialClass: null,
  isReAdmission: false, previousAdmissionId: null, reAdmissionReason: "", transferringFacilityName: "",
  wardId: null, roomId: null, bedId: null,
  heightCm: "", weightKg: "", dietPreference: null, allergiesReviewed: false,
  codeStatus: "Full Code", isolationPrecaution: "None", advanceDirectiveOnFile: false, consentObtained: false,
  isVIP: false, isMedicoLegalCase: false, mlcRemarks: "",
  remarks: "", isDischargeReady: false, expectedDischargeDate: "",
});

const idOrNull = (v) => v || null;
const str = (v) => v ?? "";

export const mapAdmissionToForm = (a) => ({
  ...getCreateDefaults(),
  patientId: idOrNull(a.patientId),
  admissionType: idOrNull(a.admissionType),
  admitSource: idOrNull(a.admitSource),
  sourceOPDVisitId: idOrNull(a.sourceOPDVisitId),
  admissionDate: "",
  arrivalMode: idOrNull(a.arrivalMode),
  expectedLOS: a.expectedLOS ?? "",
  admittingPhysicianId: idOrNull(a.admittingPhysicianId),
  attendingPhysicianId: idOrNull(a.attendingPhysicianId),
  referringPhysicianId: idOrNull(a.referringPhysicianId),
  hospitalServiceId: idOrNull(a.hospitalServiceId),
  admittingDiagnosis: str(a.admittingDiagnosis),
  ...Object.fromEntries(OPTIONAL_TEXT_FIELDS.map((k) => [k, str(a[k])])),
  patientClass: idOrNull(a.patientClass),
  priority: idOrNull(a.priority),
  levelOfCare: a.levelOfCare || "General Ward",
  financialClass: idOrNull(a.financialClass),
  isReAdmission: Boolean(a.isReAdmission),
  previousAdmissionId: idOrNull(a.previousAdmissionId),
  reAdmissionReason: str(a.reAdmissionReason),
  transferringFacilityName: str(a.transferringFacilityName),
  heightCm: a.heightCm ?? "",
  weightKg: a.weightKg ?? "",
  dietPreference: idOrNull(a.dietPreference),
  allergiesReviewed: Boolean(a.allergiesReviewed),
  codeStatus: a.codeStatus || "Full Code",
  isolationPrecaution: a.isolationPrecaution || "None",
  advanceDirectiveOnFile: Boolean(a.advanceDirectiveOnFile),
  consentObtained: Boolean(a.consentObtained),
  isVIP: Boolean(a.isVIP),
  isMedicoLegalCase: Boolean(a.isMedicoLegalCase),
  mlcRemarks: str(a.mlcRemarks),
  remarks: str(a.remarks),
  isDischargeReady: Boolean(a.isDischargeReady),
  expectedDischargeDate: a.expectedDischargeDate
    ? String(a.expectedDischargeDate).slice(0, 10)
    : "",
});

// Display labels for async pickers (Select stores only ids).
export const patientOptionLabel = (p) =>
  p?.mrnNumber ? `${p.patientName} (${p.mrnNumber})` : p?.patientName || "";
export const providerOptionLabel = (p) =>
  p?.specializationName ? `${p.providerName} (${p.specializationName})` : p?.providerName || "";
export const opdVisitLabel = (v) =>
  `${v?.visitNumber || "Visit"} — ${v?.visitDate ? String(v.visitDate).slice(0, 10) : "-"}${
    v?.providerName ? ` (${v.providerName})` : ""
  }`;

export const labelsFromAdmission = (a) => ({
  patientId: a.patientMRN ? `${a.patientName} (${a.patientMRN})` : a.patientName || "",
  admittingPhysicianId: a.admittingPhysicianName || "",
  attendingPhysicianId: a.attendingPhysicianName || "",
  referringPhysicianId: a.referringPhysicianName || "",
  hospitalServiceId: a.hospitalServiceName || "",
  previousAdmissionId: a.previousAdmissionNumber || "",
  sourceOPDVisitId: a.sourceOPDVisitId ? `Visit ${a.sourceOPDVisitId.slice(0, 8)}…` : "",
});

const n = (v) => (v === "" || v === undefined ? null : v);

// `values` are yup-cast (trimmed strings, numbers or null) via handleSubmit.
export const buildAdmissionPayload = (v, { isEditMode, admissionData, id }) => {
  const common = {
    admissionType: v.admissionType,
    admitSource: v.admitSource,
    arrivalMode: v.arrivalMode,
    admittingDiagnosis: v.admittingDiagnosis,
    admittingPhysicianId: v.admittingPhysicianId,
    attendingPhysicianId: v.attendingPhysicianId,
    referringPhysicianId: n(v.referringPhysicianId),
    hospitalServiceId: v.hospitalServiceId,
    expectedLOS: v.expectedLOS ?? null,
    remarks: n(v.remarks),
    isMedicoLegalCase: Boolean(v.isMedicoLegalCase),
    mlcRemarks: v.isMedicoLegalCase ? n(v.mlcRemarks) : null,
    patientClass: v.patientClass,
    priority: v.priority,
    levelOfCare: v.levelOfCare,
    financialClass: v.financialClass,
    isReAdmission: Boolean(v.isReAdmission),
    reAdmissionReason: v.isReAdmission ? n(v.reAdmissionReason) : null,
    previousAdmissionId: v.isReAdmission ? n(v.previousAdmissionId) : null,
    transferringFacilityName:
      v.admitSource === TRANSFER_SOURCE ? n(v.transferringFacilityName) : null,
    heightCm: v.heightCm ?? null,
    weightKg: v.weightKg ?? null,
    allergiesReviewed: Boolean(v.allergiesReviewed),
    ...Object.fromEntries(OPTIONAL_TEXT_FIELDS.map((k) => [k, n(v[k])])),
    sourceOPDVisitId: n(v.sourceOPDVisitId),
    dietPreference: n(v.dietPreference),
    codeStatus: v.codeStatus || "Full Code",
    advanceDirectiveOnFile: Boolean(v.advanceDirectiveOnFile),
    isolationPrecaution: v.isolationPrecaution || "None",
    consentObtained: Boolean(v.consentObtained),
    isVIP: Boolean(v.isVIP),
    isDischargeReady: Boolean(v.isDischargeReady),
    expectedDischargeDate: v.isDischargeReady ? n(v.expectedDischargeDate) : null,
  };

  if (isEditMode) {
    return buildUpdatePayload({ ...admissionData, ...common, id });
  }

  return buildCreatePayload({
    ...common,
    patientId: v.patientId,
    admissionDate: new Date(v.admissionDate).toISOString(),
    wardId: v.wardId,
    roomId: v.roomId,
    bedId: v.bedId,
  });
};