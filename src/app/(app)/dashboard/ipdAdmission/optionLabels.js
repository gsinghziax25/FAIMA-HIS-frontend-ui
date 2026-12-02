// Translates the static option lists in ipdAdmission/constants.jsx at render time.
// The option `value` (what the API stores / what code compares) is never touched; only
// the displayed label comes from the `ipd` dictionary:  admission.options.<group>.<slug(value)>.
// Unknown values fall back to the original English label.
import { keySlug } from "@/lib/i18n/slug";

// t = useT("ipd")
export const optionLabel = (t, group, value, fallback) =>
  t(`admission.options.${group}.${keySlug(value)}`, {
    defaultValue: fallback ?? String(value ?? ""),
  });

// localizeOptions(t, "admissionType", ADMISSION_TYPE_OPTIONS) -> same array, translated labels
export const localizeOptions = (t, group, options = []) =>
  options.map((o) => ({ ...o, label: optionLabel(t, group, o.value, o.label) }));

// Groups (one per exported *_OPTIONS array in constants.jsx):
//  admissionType, admitSource, arrivalMode, patientClass, priority, levelOfCare,
//  financialClass, dietPreference, codeStatus, isolationPrecaution, dischargeDisposition,
//  dischargeMedicationAction, transferReason, conditionAtDischarge
