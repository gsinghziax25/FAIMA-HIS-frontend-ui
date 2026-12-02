// Pure helpers for the registration consent draft (no React). Re-exported from PatientConsentPanel.jsx.
//
// Draft shape (what the wizard keeps and passes as `value` to PatientConsentPanel):
//   {
//     consentedBy: "Patient" | "Guardian",      // forced to "Guardian" for minors
//     method: "Signature" | "ESign" | "Paper" | "Verbal",
//     signature: string | null,                 // PNG data URL from SignaturePad
//     accepts: { PrivacyNotice, GeneralTreatment, DataSharing, PhotoBiometric, Sms, WhatsApp, Email, Marketing }  // booleans
//     emergency: { on: boolean, reason: string },
//     items: CreatePatientConsentDTO[]          // ready to POST - kept in sync by the panel
//   }
// The wizard sends `draft.items` (or rebuilds it with buildConsentItems) to the composite registration endpoint.

export const DOCUMENT_TYPES = ["PrivacyNotice", "GeneralTreatment", "DataSharing", "PhotoBiometric"];
export const REQUIRED_TYPES = ["PrivacyNotice", "GeneralTreatment"];
export const OPTIONAL_DOCUMENT_TYPES = ["DataSharing", "PhotoBiometric"];
export const CHANNEL_TYPES = ["Sms", "WhatsApp", "Email", "Marketing"];
export const ALL_CONSENT_TYPES = [...DOCUMENT_TYPES, ...CHANNEL_TYPES];
// OTP is intentionally absent: it needs the SMS gateway, which is not connected yet.
export const CONSENT_METHODS = ["Signature", "ESign", "Paper", "Verbal"];
export const SIGNATURE_METHODS = ["Signature", "ESign"];
export const EMERGENCY_REASON_MIN = 5;
export const EMERGENCY_REASON_MAX = 300;

// Must match the versions in HIS.Patient.Manager PatientConsentRules.CurrentVersions and the notice text in the locale files.
export const CONSENT_VERSIONS = {
  PrivacyNotice: "PN-2026.1",
  GeneralTreatment: "GT-2026.1",
  DataSharing: "DS-2026.1",
  PhotoBiometric: "PB-2026.1",
};

export const emptyConsentDraft = () => ({
  consentedBy: "Patient",
  method: "Signature",
  signature: null,
  accepts: Object.fromEntries(ALL_CONSENT_TYPES.map((x) => [x, false])),
  emergency: { on: false, reason: "" },
  items: [],
});

/** Normalises whatever the parent passed (undefined, partial) into a full draft. */
export const normaliseDraft = (value) => {
  const base = emptyConsentDraft();
  if (!value) return base;
  return {
    ...base,
    ...value,
    accepts: { ...base.accepts, ...(value.accepts || {}) },
    emergency: { ...base.emergency, ...(value.emergency || {}) },
  };
};

/**
 * Builds the CreatePatientConsentDTO list for the draft.
 * opts: { isMinor, guardian: { name, relationship }, language: "en"|"ar" }
 *  - emergency exception  -> only PrivacyNotice + GeneralTreatment rows flagged isEmergencyException
 *  - otherwise            -> the 4 notices (yes/no, so a refusal is on record) + each opted-in channel
 */
export function buildConsentItems(draftIn, { isMinor = false, guardian, language = "en" } = {}) {
  const draft = normaliseDraft(draftIn);
  const lang = language === "ar" ? "ar" : "en";
  if (draft.emergency.on) {
    return REQUIRED_TYPES.map((consentType) => ({
      consentType,
      granted: false,
      language: lang,
      consentedBy: "Patient",
      method: "Verbal",
      version: CONSENT_VERSIONS[consentType],
      isEmergencyException: true,
      emergencyReason: draft.emergency.reason.trim(),
    }));
  }

  const byGuardian = isMinor || draft.consentedBy === "Guardian";
  const needsSignature = SIGNATURE_METHODS.includes(draft.method);
  const common = {
    language: lang,
    consentedBy: byGuardian ? "Guardian" : "Patient",
    guardianName: byGuardian ? guardian?.name?.trim() || undefined : undefined,
    guardianRelationship: byGuardian ? guardian?.relationship || undefined : undefined,
    method: draft.method,
  };

  const items = DOCUMENT_TYPES.map((consentType) => ({
    ...common,
    consentType,
    granted: !!draft.accepts[consentType],
    version: CONSENT_VERSIONS[consentType],
    signatureData: needsSignature && draft.accepts[consentType] && draft.signature ? draft.signature : undefined,
  }));
  CHANNEL_TYPES.filter((c) => draft.accepts[c]).forEach((consentType) =>
    items.push({ ...common, consentType, granted: true })
  );
  return items;
}

/**
 * Validation for the wizard. Returns an object { field: "registration.consent.errors.<key>" } - empty when valid.
 * Values are full i18n keys: show them with t(key).
 * opts: { isMinor, guardian: { name, relationship } }
 */
export function validateConsentDraft(draftIn, { isMinor = false, guardian } = {}) {
  const draft = normaliseDraft(draftIn);
  const errors = {};
  const key = (k) => `registration.consent.errors.${k}`;

  if (draft.emergency.on) {
    const reason = draft.emergency.reason.trim();
    if (reason.length < EMERGENCY_REASON_MIN) errors.emergencyReason = key("emergencyReason");
    return errors;
  }

  if (!draft.accepts.PrivacyNotice) errors.privacy = key("privacyRequired");
  if (!draft.accepts.GeneralTreatment) errors.treatment = key("treatmentRequired");

  const byGuardian = isMinor || draft.consentedBy === "Guardian";
  if (byGuardian && (!guardian?.name?.trim() || !guardian?.relationship)) errors.guardian = key("guardianRequired");

  if (!CONSENT_METHODS.includes(draft.method)) errors.method = key("methodRequired");
  else if (SIGNATURE_METHODS.includes(draft.method) && !draft.signature) errors.signature = key("signatureRequired");

  return errors;
}

/** true only when photo / biometric consent is granted in the draft (and it is not an emergency exception). */
export const canRegisterFace = (draft) => !!draft?.accepts?.PhotoBiometric && !draft?.emergency?.on;
