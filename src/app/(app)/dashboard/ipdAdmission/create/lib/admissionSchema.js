import * as yup from "yup";

const emptyToNull = (value, original) =>
  original === "" || original === null || original === undefined ? null : value;

const optionalNumber = (label, max) =>
  yup
    .number()
    .transform(emptyToNull)
    .nullable()
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`)
    .max(max, `${label} must be ${max} or less`);

const requiredSelect = (label) =>
  yup.string().nullable().required(`${label} is required`);

const optionalSelect = () => yup.string().nullable();

const optionalText = (max = 4000) =>
  yup.string().trim().max(max, `Maximum ${max} characters`);

// Required on create only — locked / read-only once the admission exists.
const createOnlyRequired = (label) =>
  yup
    .string()
    .nullable()
    .when("$isEditMode", {
      is: true,
      then: (s) => s.notRequired(),
      otherwise: (s) => s.required(`${label} is required`),
    });

export const admissionSchema = yup.object({
  // 1. Patient & Core Info
  patientId: createOnlyRequired("Patient"),
  admissionType: requiredSelect("Admission type"),
  admitSource: requiredSelect("Admit source"),
  sourceOPDVisitId: optionalSelect(),
  admissionDate: createOnlyRequired("Admission date & time"),
  arrivalMode: requiredSelect("Arrival mode"),
  expectedLOS: optionalNumber("Expected length of stay", 365).integer(
    "Enter whole days"
  ),

  // 2. Physicians & Diagnosis
  admittingPhysicianId: requiredSelect("Admitting physician"),
  attendingPhysicianId: requiredSelect("Attending physician"),
  referringPhysicianId: optionalSelect(),
  hospitalServiceId: requiredSelect("Hospital / medical service"),
  admittingDiagnosis: optionalText().required("Admitting diagnosis is required"),
  secondaryDiagnoses: optionalText(),
  chiefComplaints: optionalText(),
  relevantHistory: optionalText(),
  historyOfPresentIllness: optionalText(),
  pastSurgicalHistory: optionalText(),
  familySocialHistory: optionalText(),
  homeMedicationHistory: optionalText(),
  initialExaminationFindings: optionalText(),

  // 3. Encounter Classification (+ readmission / transfer)
  patientClass: requiredSelect("Patient class"),
  priority: requiredSelect("Priority"),
  levelOfCare: requiredSelect("Level of care"),
  financialClass: requiredSelect("Financial class"),
  isReAdmission: yup.boolean(),
  previousAdmissionId: optionalSelect(),
  reAdmissionReason: optionalText(),
  transferringFacilityName: optionalText(200),

  // 4. Ward / Room / Bed
  wardId: createOnlyRequired("Ward"),
  roomId: createOnlyRequired("Room"),
  bedId: createOnlyRequired("Vacant bed"),

  // 5. Clinical Safety
  heightCm: optionalNumber("Height", 300),
  weightKg: optionalNumber("Weight", 500),
  dietPreference: optionalSelect(),
  allergiesReviewed: yup.boolean(),

  // 6. Clinical Governance
  codeStatus: requiredSelect("Code status"),
  isolationPrecaution: requiredSelect("Isolation precaution"),
  advanceDirectiveOnFile: yup.boolean(),
  consentObtained: yup
    .boolean()
    .oneOf([true], "General treatment consent is required"),

  // 7. Special Needs & MLC
  isVIP: yup.boolean(),
  specialArrangements: optionalText(500),
  preferredLanguage: optionalText(100),
  isMedicoLegalCase: yup.boolean(),
  mlcRemarks: optionalText(),

  // 8. Remarks & Review (+ discharge planning)
  remarks: optionalText(),
  isDischargeReady: yup.boolean(),
  expectedDischargeDate: yup.string().nullable(),
});