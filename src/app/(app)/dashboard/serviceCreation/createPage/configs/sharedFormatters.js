import i18n from "@/lib/i18n/config";
import { dateLocale } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

// Non-hook translator for module-level constants / derive helpers (their callers re-render on a
// language change). Everything here lives in the `service` module, section `serviceCreationB`.
export const tService = (key, options) => i18n.t(key, { ns: "service", ...options });

export const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

// Localised weekday label for a stored index (0 = Sunday). Falls back to the English name.
export const getDayName = (index) => {
  const name = DAY_NAMES[index];
  if (name === undefined) return name;
  return tService(`serviceCreationB.days.${keySlug(name)}`, { defaultValue: name });
};

/**
 * Formats an ISO date string into a locale-aware display string.
 * English keeps the original en-IN output; Arabic uses Gregorian dates with Western digits.
 * @param {string|null} value
 * @returns {string}
 */
export const formatDateTime = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleString(
    i18n.language === "ar" ? dateLocale("ar") : "en-IN",
    {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }
  );
};
