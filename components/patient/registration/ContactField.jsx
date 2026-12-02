"use client";

// Mobile number with a country-code selector (default +966).
// Props: { code, number, onChange({ code, number }), error?, required?, label?, disabled? }
// The number is the national significant number without a leading 0 (Saudi mobiles: 5XXXXXXXX); the server
// validates the same rule (PatientIdRules.ValidateContact).

import { useT } from "@/lib/i18n/useT";

export const COUNTRY_CODES = [
  { code: "+966", key: "sa" },
  { code: "+971", key: "ae" },
  { code: "+965", key: "kw" },
  { code: "+973", key: "bh" },
  { code: "+974", key: "qa" },
  { code: "+968", key: "om" },
  { code: "+20", key: "eg" },
  { code: "+962", key: "jo" },
  { code: "+967", key: "ye" },
  { code: "+249", key: "sd" },
  { code: "+91", key: "in" },
  { code: "+92", key: "pk" },
  { code: "+880", key: "bd" },
  { code: "+63", key: "ph" },
  { code: "+94", key: "lk" },
  { code: "+977", key: "np" },
  { code: "+62", key: "id" },
  { code: "+44", key: "gb" },
  { code: "+1", key: "us" },
];

/** Digits only, no leading zeros (05XXXXXXXX and 5XXXXXXXX are the same Saudi mobile). */
export const cleanNationalNumber = (raw) => String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");

/** Returns a translation key suffix for the first problem, or null when valid. Mirrors the server rule. */
export const contactProblem = (code, number, required = true) => {
  const digits = cleanNationalNumber(number);
  if (!digits) return required ? "required" : null;
  if ((code || "+966") === "+966") return /^5\d{8}$/.test(digits) ? null : "saudi";
  if (code === "+91") return digits.length === 10 ? null : "india";
  return digits.length >= 6 && digits.length <= 14 ? null : "length";
};

export const splitStoredContactNumber = (value, fallbackCode = "+966") => {
  const raw = String(value ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+") || digits.length > 10) {
    const country = COUNTRY_CODES.find(({ code }) => digits.startsWith(code.slice(1)));
    if (country) {
      return { code: country.code, number: cleanNationalNumber(digits.slice(country.code.length - 1)) };
    }
  }
  return { code: fallbackCode, number: cleanNationalNumber(digits) };
};

export default function ContactField({ code, number, onChange, error, required = true, label, labelAdornment, disabled }) {
  const t = useT("patient");
  const current = code || "+966";

  return (
    <div>
      <label className="block font-medium mb-2 md:text-sm lg:text-base">
        {label ?? t("form.fields.contactNumber")}
        {required && <span className="text-red-500">*</span>}
        {labelAdornment}
      </label>
      <div className="flex gap-2" dir="ltr">
        <select
          value={current}
          disabled={disabled}
          onChange={(e) => onChange({ code: e.target.value, number })}
          className="w-28 shrink-0 px-2 py-2 border border-gray-300 rounded-lg bg-white outline-none focus:ring-1 focus:ring-primary text-sm"
          aria-label={t("registration.contact.countryCode")}
        >
          {COUNTRY_CODES.map((c) => (
            <option key={c.code} value={c.code}>
              {c.code} {t(`registration.contact.countries.${c.key}`)}
            </option>
          ))}
        </select>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          disabled={disabled}
          value={number ?? ""}
          maxLength={current === "+966" ? 10 : 14}
          placeholder={current === "+966" ? "5XXXXXXXX" : t("form.fields.contactNumberPlaceholder")}
          onChange={(e) => onChange({ code: current, number: e.target.value.replace(/[^\d]/g, "") })}
          onBlur={(e) => onChange({ code: current, number: cleanNationalNumber(e.target.value) })}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-1 focus:ring-primary"
        />
      </div>
      {error && <p className="text-red-600 text-sm mt-1">{error.message}</p>}
    </div>
  );
}
