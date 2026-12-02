let dischargeMedRowSeq = 0;

export const makeMedicationRow = () => ({
  rowId: `dmed-${++dischargeMedRowSeq}`,
  medicineId: "",
  medicineLabel: "",
  dose: "",
  route: "",
  frequency: "",
  durationDays: "",
  instructions: "",
  action: "Continue",
});

const nowLocalDatetimeInput = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");

  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const emptyDischargeForm = () => ({
  dischargeDate: nowLocalDatetimeInput(),
  dischargeDisposition: "",
  dischargingPhysicianId: "",
  finalDiagnosis: "",
  proceduresPerformed: "",
  complications: "",
  conditionAtDischarge: "",
  dischargeSummaryNotes: "",
  dischargeMedicationsReconciled: false,
  dischargeEducationProvided: false,
  dischargeSummaryProvidedToPatient: false,
  dateOfDeath: "",
  causeOfDeath: "",
  dietAdvice: "",
  activityRestrictions: "",
  woundCareInstructions: "",
  homeCareInstructions: "",
  warningSigns: "",
  patientEducationNotes: "",
  followUpDoctorId: "",
  followUpDate: "",
  followUpInvestigationsRequired: "",
  referralInstructions: "",
  emergencyContactInstructions: "",
  followUpAppointmentId: "",
});