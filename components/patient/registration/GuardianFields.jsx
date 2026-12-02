"use client";

/**
 * GuardianFields - guardian block shown (and mandatory) when the patient is under 18.
 * The server already enforces the guardian for minors (Patient.GuardianName / Relationship / IdNumber / ContactNumber).
 *
 * Props
 *   value    { name, relationship, idNumber, contactNumber }   all strings
 *   onChange (nextValue) => void
 *   errors?  { name?, relationship?, idNumber?, contactNumber? }   i18n keys or plain messages (translated if a key)
 *   disabled? bool
 *
 * Also exported: validateGuardian(value) -> errors object (empty when valid), GUARDIAN_RELATIONSHIPS,
 * emptyGuardian(). Error values are full i18n keys under registration.consent.guardian.errors.
 */

import { useT } from "@/lib/i18n/useT";

// `value` is what is stored on Patient.GuardianRelationship / PatientConsent.GuardianRelationship; `key` is the i18n key.
export const GUARDIAN_RELATIONSHIPS = [
  { value: "Father", key: "Father" },
  { value: "Mother", key: "Mother" },
  { value: "Brother", key: "Brother" },
  { value: "Sister", key: "Sister" },
  { value: "Spouse", key: "Spouse" },
  { value: "Legal guardian", key: "LegalGuardian" },
  { value: "Other", key: "Other" },
];

export const emptyGuardian = () => ({ name: "", relationship: "", idNumber: "", contactNumber: "" });

const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '’.-][\p{L}\p{M}]+)*$/u;

/** Returns { field: "registration.consent.guardian.errors.<key>" } for every problem; {} when valid. */
export function validateGuardian(value) {
  const v = value || {};
  const errors = {};
  const key = (k) => `registration.consent.guardian.errors.${k}`;
  const name = (v.name || "").trim();
  if (!name) errors.name = key("nameRequired");
  else if (name.length > 150 || !NAME_PATTERN.test(name)) errors.name = key("nameInvalid");
  if (!v.relationship) errors.relationship = key("relationshipRequired");
  const id = (v.idNumber || "").trim();
  if (!id) errors.idNumber = key("idRequired");
  else if (!/^[A-Za-z0-9-]{5,20}$/.test(id)) errors.idNumber = key("idInvalid");
  const phone = (v.contactNumber || "").replace(/\D/g, "");
  if (!phone) errors.contactNumber = key("contactRequired");
  else if (phone.length < 8 || phone.length > 15) errors.contactNumber = key("contactInvalid");
  return errors;
}

export default function GuardianFields({ value, onChange, errors = {}, disabled = false }) {
  const t = useT("patient");
  const v = { ...emptyGuardian(), ...(value || {}) };
  const set = (patch) => onChange?.({ ...v, ...patch });
  const msg = (e) => (e ? t(e, { defaultValue: e }) : null);

  const input =
    "w-full rounded-lg border px-4 py-2 outline-none focus:ring-1 focus:ring-primary disabled:bg-gray-100";

  return (
    <fieldset className="rounded-lg border border-amber-200 bg-amber-50/40 p-4" disabled={disabled}>
      <legend className="px-2 text-sm font-semibold text-amber-800">{t("registration.consent.guardian.title")}</legend>
      <p className="mb-3 text-xs text-amber-800">{t("registration.consent.guardian.hint")}</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">
            {t("registration.consent.guardian.name")}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={v.name}
            maxLength={150}
            onChange={(e) => set({ name: e.target.value })}
            className={`${input} ${errors.name ? "border-red-400" : "border-gray-300"}`}
          />
          {errors.name && <p className="mt-1 text-sm text-red-600">{msg(errors.name)}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            {t("registration.consent.guardian.relationship")}
            <span className="text-red-500">*</span>
          </label>
          <select
            value={v.relationship}
            onChange={(e) => set({ relationship: e.target.value })}
            className={`${input} bg-white ${errors.relationship ? "border-red-400" : "border-gray-300"}`}
          >
            <option value="">{t("registration.consent.guardian.select")}</option>
            {GUARDIAN_RELATIONSHIPS.map((r) => (
              <option key={r.value} value={r.value}>
                {t(`registration.consent.guardian.relationships.${r.key}`)}
              </option>
            ))}
          </select>
          {errors.relationship && <p className="mt-1 text-sm text-red-600">{msg(errors.relationship)}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            {t("registration.consent.guardian.idNumber")}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            dir="ltr"
            value={v.idNumber}
            maxLength={20}
            onChange={(e) => set({ idNumber: e.target.value.replace(/[^A-Za-z0-9-]/g, "") })}
            className={`${input} text-start ${errors.idNumber ? "border-red-400" : "border-gray-300"}`}
          />
          {errors.idNumber && <p className="mt-1 text-sm text-red-600">{msg(errors.idNumber)}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            {t("registration.consent.guardian.contactNumber")}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            dir="ltr"
            inputMode="tel"
            value={v.contactNumber}
            maxLength={16}
            onChange={(e) => set({ contactNumber: e.target.value.replace(/[^\d+]/g, "") })}
            className={`${input} text-start ${errors.contactNumber ? "border-red-400" : "border-gray-300"}`}
          />
          {errors.contactNumber && <p className="mt-1 text-sm text-red-600">{msg(errors.contactNumber)}</p>}
        </div>
      </div>
    </fieldset>
  );
}
