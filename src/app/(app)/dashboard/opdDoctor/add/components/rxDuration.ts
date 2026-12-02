// Prescription duration helpers (OPD -> Doctor Station -> Prescription).
// Mirrors HL7 FHIR MedicationRequest.dosageInstruction.timing.repeat (duration + durationUnit d|wk|mo),
// dispenseRequest.quantity / numberOfRepeatsAllowed and the Epic / Oracle Health e-prescribing choices
// (fixed N days/weeks/months, until finished, ongoing, PRN, auto-calculated dispense quantity, refills).
// The English enum values below are sent to / read from the API; only their labels are translated.

import { keySlug } from "@/lib/i18n/slug";

export const DURATION_TYPES = ["Fixed", "UntilFinished", "Ongoing", "PRN"] as const;
export const DURATION_UNITS = ["Days", "Weeks", "Months"] as const;
export type DurationType = (typeof DURATION_TYPES)[number];
export type DurationUnit = (typeof DURATION_UNITS)[number];

export const MAX_FIXED_DAYS = 365;
export const MAX_REFILLS = 11;

export type DurationFields = {
  durationType: string;
  durationValue: string;
  durationUnit: string;
  duration: string; // optional OPD_DurationMaster quick-pick id
};

export type QuickPick = {
  id: string;
  label: string;
  value: number;
  unit: string;
};

export const emptyDuration = (): DurationFields => ({
  durationType: "Fixed",
  durationValue: "",
  durationUnit: "Days",
  duration: "",
});

export const normalizeUnit = (unit?: string | null): DurationUnit | "" => {
  const key = String(unit ?? "").trim().toLowerCase();
  return DURATION_UNITS.find((u) => u.toLowerCase() === key) ?? "";
};

export const normalizeType = (type?: string | null): DurationType | "" => {
  const key = String(type ?? "").trim().toLowerCase();
  return DURATION_TYPES.find((x) => x.toLowerCase() === key) ?? "";
};

export const daysPerUnit = (unit?: string | null) => {
  const u = normalizeUnit(unit);
  return u === "Weeks" ? 7 : u === "Months" ? 30 : 1;
};

/** Total days of a Fixed duration, or null when not a complete Fixed duration. */
export const durationTotalDays = (d: Partial<DurationFields>): number | null => {
  if ((d.durationType || "Fixed") !== "Fixed") return null;
  const value = Number(d.durationValue);
  if (!Number.isFinite(value) || value <= 0) return null;
  return value * daysPerUnit(d.durationUnit);
};

/** Returns a message key (under rxDuration.errors) or null when the duration is valid. */
export const validateDuration = (d: Partial<DurationFields>): string | null => {
  const type = d.durationType || "Fixed";
  if (type !== "Fixed") return null;
  const raw = String(d.durationValue ?? "").trim();
  if (!raw) return "required";
  const value = Number(raw);
  if (!Number.isInteger(value) || value <= 0) return "invalid";
  if (!normalizeUnit(d.durationUnit)) return "invalid";
  if (value * daysPerUnit(d.durationUnit) > MAX_FIXED_DAYS) return "tooLong";
  return null;
};

/** Translated display text: "7 days", "2 weeks", "Until finished", "Ongoing", "PRN / As needed". */
export const formatDuration = (
  t: any,
  d: {
    durationType?: string | null;
    durationValue?: number | string | null;
    durationUnit?: string | null;
  },
  fallback?: string | null
): string => {
  const type = normalizeType(d.durationType) || "Fixed";
  if (type !== "Fixed") return t(`rxDuration.types.${keySlug(type)}`);
  const value = Number(d.durationValue);
  const unit = normalizeUnit(d.durationUnit);
  if (Number.isFinite(value) && value > 0 && unit) {
    return t(`rxDuration.fmt.${keySlug(unit)}`, { count: value });
  }
  return fallback ?? "";
};

// ---- Dispense quantity auto-suggestion -------------------------------------------------------
// quantity = times-per-day x dose-units x total days. Dose units are only resolvable when the
// dosage form is a countable unit (tablet, capsule, ...); liquids/creams are skipped silently.

const COUNTABLE_FORM =
  /^(?:(\d+(?:\.\d+)?)|(\d+)\s*\/\s*(\d+))?\s*(tab|cap|pill|sachet|amp|vial|patch|suppos|lozenge|inj)/i;

export const doseUnitsFromDosage = (dosage?: string | null): number | null => {
  const match = COUNTABLE_FORM.exec(String(dosage ?? "").trim());
  if (!match) return null;
  if (match[1]) return Number(match[1]) || null;
  if (match[2] && match[3]) {
    const denominator = Number(match[3]);
    return denominator ? Number(match[2]) / denominator : null;
  }
  return 1;
};

/** Doses per day from a frequency master row (timesPerDay, else 24 / hourInterval). */
export const timesPerDayFromFrequency = (item: any): number | null => {
  const times = Number(item?.timesPerDay);
  if (Number.isFinite(times) && times > 0) return times;
  const hours = Number(item?.hourInterval);
  if (Number.isFinite(hours) && hours > 0) return 24 / hours;
  return null;
};

export const suggestQuantity = (
  d: Partial<DurationFields>,
  dosage: string | undefined,
  timesPerDay: number | null | undefined
): { quantity: number; perDay: number; dose: number; days: number } | null => {
  const days = durationTotalDays(d);
  const dose = doseUnitsFromDosage(dosage);
  if (!days || !dose || !timesPerDay) return null;
  const quantity = Math.ceil(timesPerDay * dose * days);
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 9999) return null;
  return { quantity, perDay: timesPerDay, dose, days };
};

/** Builds the quick-pick list from the OPD_DurationMaster rows (name + value + unit). */
export const buildQuickPicks = (rows: any[]): QuickPick[] =>
  (rows ?? [])
    .map((item) => {
      const unit = normalizeUnit(item?.unit) || "Days";
      const value = Number(item?.days);
      return {
        id: String(item?.id ?? ""),
        label: String(item?.name ?? item?.days ?? ""),
        value,
        unit,
      };
    })
    .filter((p) => p.id && p.label && Number.isFinite(p.value) && p.value > 0);
