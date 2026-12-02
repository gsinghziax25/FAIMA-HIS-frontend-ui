// Hijri (Umm al-Qura, the official Saudi calendar) <-> Gregorian conversion using the browser's Intl data.
// All dates are handled as UTC calendar days so the result never shifts with the viewer's time zone.

const DAY_MS = 86400000;

let formatter = null;
const getFormatter = () => {
  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      timeZone: "UTC",
    });
  }
  return formatter;
};

/** Whether this browser ships the Umm al-Qura calendar (all current Chrome/Edge/Safari/Firefox do). */
export const hijriSupported = () => {
  try {
    const parts = getFormatter().formatToParts(new Date(Date.UTC(2000, 0, 1)));
    return parts.some((p) => p.type === "year" && Number(p.value) > 1400 && Number(p.value) < 1500);
  } catch {
    return false;
  }
};

/** Gregorian Date (or ISO yyyy-mm-dd) -> { year, month, day } in the Hijri calendar. */
export const gregorianToHijri = (input) => {
  const date = typeof input === "string" ? isoToUtcDate(input) : input;
  if (!date || Number.isNaN(date.getTime())) return null;
  const parts = getFormatter().formatToParts(date);
  const pick = (type) => Number(parts.find((p) => p.type === type)?.value);
  return { year: pick("year"), month: pick("month"), day: pick("day") };
};

/** Hijri { year, month, day } -> Gregorian Date (UTC midnight), or null when that Hijri date does not exist. */
export const hijriToGregorian = (year, month, day) => {
  if (!year || !month || !day) return null;
  // Mean Hijri year = 354.367 days; Hijri epoch (1 Muharram 1 AH) = 16 July 622 (Julian) = 19 July 622 UTC-ish.
  const estimate = Date.UTC(622, 6, 19) + ((year - 1) * 354.36707 + (month - 1) * 29.530589 + (day - 1)) * DAY_MS;
  for (let offset = -45; offset <= 45; offset++) {
    const candidate = new Date(Math.round(estimate / DAY_MS) * DAY_MS + offset * DAY_MS);
    const h = gregorianToHijri(candidate);
    if (h && h.year === year && h.month === month && h.day === day) return candidate;
  }
  return null;
};

/** Number of days (29 or 30) in a Hijri month, from the calendar itself. */
export const hijriMonthLength = (year, month) => (hijriToGregorian(year, month, 30) ? 30 : 29);

export const isoToUtcDate = (iso) => {
  if (!iso) return null;
  const [y, m, d] = String(iso).split("T")[0].split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(Date.UTC(y, m - 1, d));
};

export const utcDateToIso = (date) => (date ? date.toISOString().slice(0, 10) : "");

export const HIJRI_MONTHS = {
  en: [
    "Muharram", "Safar", "Rabi' al-Awwal", "Rabi' al-Thani", "Jumada al-Awwal", "Jumada al-Thani",
    "Rajab", "Sha'ban", "Ramadan", "Shawwal", "Dhu al-Qi'dah", "Dhu al-Hijjah",
  ],
  ar: [
    "محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة",
  ],
};
