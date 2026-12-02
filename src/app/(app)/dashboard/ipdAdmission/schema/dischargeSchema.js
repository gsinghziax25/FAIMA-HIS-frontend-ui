import * as yup from "yup";

// Validation messages come from the `ipd` dictionary (admShared.validation.*). Pass the
// `t` from useT("ipd") — e.g. useMemo(() => getDischargeSchema(t), [t]). Without `t` the
// English messages are used, so the legacy `dischargeSchema` export keeps working.
export const getDischargeSchema = (t) => {
  const msg = (key, fallback) =>
    t ? t(`admShared.validation.${key}`, { defaultValue: fallback }) : fallback;

  return yup.object({
    dischargeDate: yup
      .string()
      .required(msg("dischargeDateRequired", "Discharge Date & Time is required"))
      .test(
        "discharge-date-not-future",
        msg(
          "dischargeDateFuture",
          "Discharge Date & Time cannot be in the future"
        ),
        (value) => {
          if (!value) return true;

          const selectedDate = new Date(value);
          if (Number.isNaN(selectedDate.getTime())) return false;

          return selectedDate <= new Date();
        }
      ),
    dischargeDisposition: yup
      .string()
      .required(msg("dispositionRequired", "Discharge Disposition is required")),
    dischargingPhysicianId: yup
      .string()
      .required(msg("physicianRequired", "Discharging Physician is required")),
    finalDiagnosis: yup
      .string()
      .trim()
      .required(msg("finalDiagnosisRequired", "Final Diagnosis is required")),
    proceduresPerformed: yup.string().nullable(),
    complications: yup.string().nullable(),
    conditionAtDischarge: yup
      .string()
      .required(msg("conditionRequired", "Condition at Discharge is required")),
    dischargeSummaryNotes: yup.string().nullable(),
    dischargeMedicationsReconciled: yup
      .boolean()
      .oneOf([true], msg("medicationsReconciled", "Medications must be reconciled")),
    dischargeEducationProvided: yup
      .boolean()
      .oneOf([true], msg("educationProvided", "Discharge education must be provided")),
    dischargeSummaryProvidedToPatient: yup
      .boolean()
      .oneOf(
        [true],
        msg("summaryProvided", "Discharge summary must be provided to patient")
      ),
    dateOfDeath: yup.string().nullable(),
    causeOfDeath: yup.string().nullable(),
    dietAdvice: yup.string().nullable(),
    activityRestrictions: yup.string().nullable(),
    woundCareInstructions: yup.string().nullable(),
    homeCareInstructions: yup.string().nullable(),
    warningSigns: yup.string().nullable(),
    patientEducationNotes: yup.string().nullable(),
    followUpDoctorId: yup.string().nullable(),
    // followUpDate: yup.string().nullable(),
    followUpDate: yup
      .date()
      .nullable()
      .transform((value, originalValue) =>
        originalValue === "" ? null : value
      )
      .test(
        "follow-up-date-validation",
        "Follow-up Date must be greater than or equal to Discharge Date",
        function (value) {
          const { dischargeDate } = this.parent;

          if (!value || !dischargeDate) return true;

          return new Date(value).setHours(0, 0, 0, 0) >=
            new Date(dischargeDate).setHours(0, 0, 0, 0);
        }
      ),
    followUpInvestigationsRequired: yup.string().nullable(),
    referralInstructions: yup.string().nullable(),
    emergencyContactInstructions: yup.string().nullable(),
    followUpAppointmentId: yup.string().nullable(),
  });
};

export const dischargeSchema = getDischargeSchema();
