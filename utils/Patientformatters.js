import { formatDateShort } from "@/lib/i18n/format";

export const EMPTY = "—";

export const val = (v) => {
  if (v === null || v === undefined || v === "") return EMPTY;
  return v;
};

export const ADDRESS_TYPE = { CORRESPONDENCE: 1, PERMANENT: 0 };

export const fullName = (p) =>
  [p?.patientName, p?.patientMiddleName, p?.patientLastName].filter(Boolean).join(" ") || EMPTY;

// `lang` is the UI language ("en" | "ar"); get it from useLocaleFormat() in components.
export const formatDate = (iso, lang = "en") => formatDateShort(iso, lang);

export const formatPhone = (n) => (n === null || n === undefined || n === "" ? EMPTY : String(n));
