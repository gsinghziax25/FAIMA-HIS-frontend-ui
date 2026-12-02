"use client";

// Field definitions for the registration wizard's FormMaster. Fields carry `section` ids
// (identity | demographics) so one form instance serves both wizard steps and every value
// survives moving between steps. Conditional fields (issuing country, expiry, mother) are included or
// left out from the current ID type, so what the user sees always matches what the server requires.

import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { Info } from "lucide-react";
import Select from "@/components/ui/Select";
import DobField, { MIN_DOB } from "./DobField";
import IdentifySearch from "./IdentifySearch";
import ContactField, {
  contactProblem,
  cleanNationalNumber,
} from "./ContactField";

// Mirrors PatientNameRules on the server (the server is the authority).
const NAME_PATTERN = /^[\p{L}\p{M}]+(?:[ '’-][\p{L}\p{M}]+)*$/u;
const NAME_MAX = 50;

// Must match FormMaster's grid column count so the photo lands in the top-right cell.
const GRID_COLS = 4;

export const ID_TYPES = [
  "NationalId",
  "Iqama",
  "Passport",
  "GccId",
  "BorderNumber",
  "VisaVisitor",
  "VisaHajjUmrah",
  "Newborn",
  "Temporary",
];

const NEEDS_EXPIRY = [
  "Iqama",
  "Passport",
  "GccId",
  "VisaVisitor",
  "VisaHajjUmrah",
];
const NEEDS_COUNTRY = ["Passport", "GccId", "VisaVisitor", "VisaHajjUmrah"];
const GENERATED = ["Newborn", "Temporary"];
const NUMERIC_IDS = ["NationalId", "Iqama", "BorderNumber"];

export const idTypeNeeds = (idType) => ({
  expiry: NEEDS_EXPIRY.includes(idType),
  country: NEEDS_COUNTRY.includes(idType),
  generated: GENERATED.includes(idType),
  mother: idType === "Newborn",
});

// Client-side mirror of PatientIdRules.NormalizeAndValidate (format only; the Absher check digit and
// uniqueness are enforced by the server). Letters are accepted in either case; the server upper-cases.
const ID_PATTERNS = {
  NationalId: /^1\d{9}$/,
  Iqama: /^2\d{9}$/,
  BorderNumber: /^\d{10}$/,
  Passport: /^[A-Za-z0-9]{6,15}$/,
  GccId: /^[A-Za-z0-9]{6,15}$/,
  VisaVisitor: /^[A-Za-z0-9\-/]{6,20}$/,
  VisaHajjUmrah: /^[A-Za-z0-9\-/]{6,20}$/,
};
const ID_PATTERN_KEYS = {
  NationalId: "nationalId",
  Iqama: "iqama",
  BorderNumber: "border",
  Passport: "passport",
  GccId: "gcc",
  VisaVisitor: "visa",
  VisaHajjUmrah: "visa",
};

const mismatchedSalutation = (title, gender) =>
  (title === "Mr" && gender === "female") ||
  ((title === "Mrs" || title === "Miss") && gender === "male");

const expiryNote = (value, t) => {
  if (!value) return null;
  const days = differenceInCalendarDays(parseISO(value), new Date());
  if (days >= 0 && days <= 90)
    return {
      tone: "text-amber-600",
      text: t("registration.id.expiringSoon", { days }),
    };
  return null;
};

/**
 * @param ctx.values        current form values (idType / residency / title / gender drive what is shown)
 * @param ctx.idTypeOptions [{label,value}] allowed for the chosen residency
 * @param ctx.lookup        { matches: [...], loading, number } from the ID duplicate lookup
 */
export const getRegistrationFields = ({
  t,
  options,
  values = {},
  editId,
  idTypeOptions,
  countryOptions,
  residencyOptions,
  accountsList,
  loadMotherOptions,
  lookup,
  onOpenExisting,
  onIdBlur,
  patientImagePreviewUrl,
  onAutoTransliterate,
  arabicName = {},
  crmMatches = [],
  leadPrefilledFields,
  selectedCrmLeadId,
  onCrmLeadSelect,
}) => {
  const idType = values.id_type || "";
  const needs = idTypeNeeds(idType);
  const idLabel = idType
    ? t(`registration.idTypes.${idType}`)
    : t("form.fields.nationalId");
  const numericId = NUMERIC_IDS.includes(idType);
  const leadBadge = (name) => leadPrefilledFields?.has(name) && (
    <span className="ms-2 inline-block rounded-full bg-blue-100 px-2 py-0.5 align-middle text-[11px] font-medium text-blue-800">
      {t("registration.crmLead.fromLead")}
    </span>
  );

  // ------------------------------------------------------------------ IDENTITY

  // Search / Identify first (new registrations only): open the existing record instead of duplicating it.
  const identifyFields = editId
    ? []
    : [
        {
          name: "_identify",
          section: "identity",
          type: "custom",
          gridCols: 12,
          render: () => (
            <>
              <IdentifySearch onOpen={onOpenExisting} />
              {(crmMatches.length > 0 || leadPrefilledFields?.size > 0) && (
                <div className="mt-4 flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-900" role="status">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{t("registration.crmLead.found")}</p>
                      <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium">
                        {t("registration.crmLead.data")}
                      </span>
                    </div>
                    <p className="mt-1">
                      {t(crmMatches.length > 1 && !selectedCrmLeadId
                        ? "registration.crmLead.chooseMatch"
                        : "registration.crmLead.prefilled")}
                    </p>
                  </div>
                </div>
              )}
              {crmMatches.length > 1 && (
                <div className="mt-4">
                  <Select
                    label={t("registration.crmLead.label")}
                    placeholder={t("registration.crmLead.placeholder")}
                    value={selectedCrmLeadId}
                    showClearButton={false}
                    options={crmMatches.map((lead) => ({
                      value: lead.id,
                      label: [
                        lead.fullName || [lead.firstName, lead.lastName].filter(Boolean).join(" "),
                        lead.dateOfBirth?.split("T")[0],
                        lead.email || lead.mobile || lead.phone,
                      ].filter(Boolean).join(" · "),
                      lead,
                    }))}
                    onChange={(_, option) => onCrmLeadSelect(option?.lead)}
                  />
                </div>
              )}
            </>
          ),
        },
      ];

  const photoField = {
    name: "profile_image",
    section: "identity",
    label: t("form.fields.photo"),
    type: "file",
    placeholder: t("form.fields.photoPlaceholder"),
    gridCols: 1,
    required: false,
    existingImageUrl: patientImagePreviewUrl,
  };

  const nameField = (name, label, placeholder, extra = {}) => ({
    name,
    section: "identity",
    label,
    type: "text",
    placeholder,
    maxLength: NAME_MAX,
    pattern: { value: NAME_PATTERN, message: t("form.validation.nameChars") },
    gridCols: 1,
    ...extra,
  });

  // Patient name block first.
  const nameFields = [
    {
      name: "title",
      section: "identity",
      label: t("form.fields.salutation"),
      type: "select",
      placeholder: t("form.fields.salutationPlaceholder"),
      required: true,
      gridCols: 1,
      options: options.salutationOptions,
    },
    nameField(
      "first_name",
      t("form.fields.firstName"),
      t("form.fields.firstNamePlaceholder"),
      {
        required: true,
        onBlurCallback: onAutoTransliterate,
        arabicPreview: arabicName.first,
      }
    ),
    {
      name: "contactNumber",
      section: "identity",
      type: "custom",
      gridCols: 1,
      rules: {
        validate: (v, form) => {
          const problem = contactProblem(
            form.contact_country_code || "+966",
            v,
            true
          );
          return problem ? t(`registration.contact.problem.${problem}`) : true;
        },
      },
      render: ({ watch, setValue, error }) => (
        <ContactField
          labelAdornment={leadBadge("contactNumber")}
          code={watch("contact_country_code") || "+966"}
          number={watch("contactNumber") ?? ""}
          error={error}
          onChange={({ code, number }) => {
            setValue("contact_country_code", code, { shouldValidate: false });
            setValue("contactNumber", number);
          }}
        />
      ),
    },
    nameField(
      "middle_name",
      t("registration.names.father"),
      t("registration.names.fatherPlaceholder"),
      {
        onBlurCallback: onAutoTransliterate,
        arabicPreview: arabicName.middle,
      }
    ),
    nameField(
      "grandfather_name",
      t("registration.names.grandfather"),
      t("registration.names.grandfatherPlaceholder")
    ),
    nameField(
      "last_name",
      t("registration.names.family"),
      t("form.fields.lastNamePlaceholder"),
      {
        required: true,
        onBlurCallback: onAutoTransliterate,
        arabicPreview: arabicName.last,
      }
    ),
  ];
  // Photo in the last cell of the first row (top right).
  nameFields.splice(Math.max(GRID_COLS - 1, 0), 0, photoField);

  // Residency + ID block after the names.
  const idFields = [
    {
      name: "residency",
      section: "identity",
      label: t("form.fields.residency"),
      required: true,
      type: "select",
      placeholder: t("form.fields.residencyPlaceholder"),
      gridCols: 1,
      options: residencyOptions,
    },
    {
      name: "id_type",
      section: "identity",
      label: t("registration.id.type"),
      required: true,
      type: "select",
      placeholder: t("registration.id.typePlaceholder"),
      gridCols: 1,
      options: idTypeOptions,
    },
    {
      name: "national_id_number",
      section: "identity",
      label: needs.generated
        ? t("registration.id.number")
        : t("registration.id.numberOf", { type: idLabel }),
      type: "text",
      placeholder: needs.generated
        ? t("registration.id.generated")
        : t("form.fields.nationalIdPlaceholder"),
      gridCols: 1,
      required: !needs.generated,
      disabled: needs.generated,
      maxLength: numericId ? 10 : 20,
      inputMode: numericId ? "numeric" : undefined,
      onBlurCallback: onIdBlur,
      ...(ID_PATTERNS[idType] && !needs.generated
        ? {
            pattern: {
              value: ID_PATTERNS[idType],
              message: t(`registration.id.problem.${ID_PATTERN_KEYS[idType]}`),
            },
          }
        : {}),
    },
  ];

  if (needs.country) {
    idFields.push({
      name: "id_issuing_country",
      section: "identity",
      label: t("registration.id.issuingCountry"),
      required: true,
      type: "select",
      placeholder: t("form.fields.nationalityPlaceholder"),
      gridCols: 1,
      options: countryOptions,
    });
  }
  if (needs.expiry) {
    idFields.push({
      name: "id_expiry",
      section: "identity",
      label: t("registration.id.expiry"),
      required: true,
      type: "date",
      placeholder: t("registration.id.expiry"),
      min: () => format(new Date(), "yyyy-MM-dd"),
      minMessage: t("registration.id.expired"),
      gridCols: 1,
    });
  }
  if (needs.mother) {
    idFields.push({
      name: "mother_patient_id",
      section: "identity",
      label: t("registration.id.mother"),
      required: true,
      type: "asyncSelect",
      placeholder: t("registration.id.motherPlaceholder"),
      gridCols: 1,
      loadOptions: loadMotherOptions,
      getOptionValue: (p) => p.id,
      getOptionLabel: (p) =>
        `${[p.patientName, p.patientLastName].filter(Boolean).join(" ")} (${
          p.mrnNumber
        })`,
    });
  }

  // ID lookup / duplicate banner + expiry warning (full width)
  idFields.push({
    name: "_idStatus",
    section: "identity",
    type: "custom",
    gridCols: 12,
    render: ({ watch }) => {
      const note = needs.expiry ? expiryNote(watch("id_expiry"), t) : null;
      return (
        <div className="space-y-2">
          {lookup?.matches?.length > 0 && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
              <p className="font-semibold">
                {t("registration.id.alreadyRegistered")}
              </p>
              <ul className="mt-1 space-y-1">
                {lookup.matches.map((m) => (
                  <li
                    key={m.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <span>
                      {[m.patientName, m.patientLastName]
                        .filter(Boolean)
                        .join(" ")}{" "}
                      · <bdi>{m.mrnNumber}</bdi>
                    </span>
                    {onOpenExisting && (
                      <button
                        type="button"
                        className="underline"
                        onClick={() => onOpenExisting(m)}
                      >
                        {t("registration.id.openRecord")}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {note && (
            <p className={`text-sm font-medium ${note.tone}`}>{note.text}</p>
          )}
          {needs.generated && (
            <p className="text-sm text-gray-500">
              {t(
                `registration.id.${
                  idType === "Newborn" ? "newbornHint" : "temporaryHint"
                }`
              )}
            </p>
          )}
        </div>
      );
    },
  });

  const fields = [...identifyFields, ...nameFields, ...idFields];

  fields.push(
    // ------------------------------------------------------------------ DEMOGRAPHICS
    {
      name: "dob",
      section: "demographics",
      type: "custom",
      gridCols: 1,
      rules: {
        required: t("form.required", { label: t("form.fields.dob") }),
        validate: (v) => {
          if (!v) return true;
          const date = new Date(v);
          if (date < new Date(MIN_DOB)) return t("registration.dob.tooEarly");
          if (date > new Date()) return t("registration.dob.future");
          return true;
        },
      },
      render: ({ watch, setValue, error }) => (
        <>
          {" "}
          <DobField
            labelAdornment={leadBadge("dob")}
            value={watch("dob")}
            onChange={(iso) => setValue("dob", iso)}
            calendarMode={watch("dob_calendar_mode") || "gregorian"}
            onCalendarModeChange={(mode) => setValue("dob_calendar_mode", mode)}
            error={error}
          />
        </>
      ),
    },
    {
      name: "age",
      section: "demographics",
      label: t("form.fields.age"),
      type: "float",
      placeholder: t("form.fields.agePlaceholder"),
      required: true,
      readOnly: true,
      min: 0,
      gridCols: 1,
    },
    {
      name: "gender",
      section: "demographics",
      label: t("form.fields.gender"),
      type: "select",
      required: true,
      placeholder: t("form.fields.genderPlaceholder"),
      gridCols: 1,
      options: options.genderOptions,
    },
    {
      name: "_genderWarning",
      section: "demographics",
      type: "custom",
      gridCols: 12,
      render: ({ watch }) =>
        mismatchedSalutation(watch("title"), watch("gender")) ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-2 text-sm text-amber-800">
            {t("registration.names.salutationMismatch")}
          </p>
        ) : null,
    },
    {
      name: "marital_status",
      section: "demographics",
      label: t("form.fields.maritalStatus"),
      required: true,
      type: "select",
      placeholder: t("form.fields.maritalStatusPlaceholder"),
      gridCols: 1,
      options: options.maritalOptions,
    },
    {
      name: "nationality",
      section: "demographics",
      label: t("form.fields.nationality"),
      required: true,
      type: "select",
      placeholder: t("form.fields.nationalityPlaceholder"),
      gridCols: 1,
      options: countryOptions,
    },
    {
      name: "blood_group",
      section: "demographics",
      label: t("form.fields.bloodGroup"),
      type: "select",
      placeholder: t("form.fields.bloodGroupPlaceholder"),
      required: false,
      gridCols: 1,
      options: options.bloodGroupOptions,
    },
    {
      name: "religion",
      section: "demographics",
      label: t("form.fields.religion"),
      type: "select",
      placeholder: t("form.fields.religionPlaceholder"),
      gridCols: 1,
      options: options.religionOptions,
    },
    {
      name: "CrmAccountId",
      section: "demographics",
      label: t("form.fields.crmAccount"),
      type: "select",
      placeholder: t("form.fields.crmAccountPlaceholder"),
      gridCols: 1,
      options: accountsList,
    },
    {
      name: "patient_source",
      section: "demographics",
      label: t("form.fields.patientSource"),
      type: "text",
      placeholder: t("form.fields.patientSourcePlaceholder"),
      required: false,
      maxLength: 100,
      gridCols: 1,
    },

    // ------------------------------------------------------------------ CONTACT
    {
      name: "contact_ownership",
      section: "identity",
      label: t("registration.contact.ownership"),
      type: "select",
      placeholder: t("registration.contact.ownershipPlaceholder"),
      gridCols: 1,
      options: ["Self", "Guardian", "Family"].map((v) => ({
        value: v,
        label: t(`registration.contact.owner.${v}`),
      })),
    },
    {
      name: "email",
      section: "identity",
      label: t("form.fields.email"),
      type: "email",
      placeholder: t("form.fields.emailPlaceholder"),
      required: false,
      validateOnBlur: true,
      maxLength: 254,
      maxMessage: t("form.fields.emailTooLong"),
      pattern: {
        value:
          /^[a-z0-9_+%-]+(?:\.[a-z0-9_+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i,
        message: t("form.fields.emailInvalid"),
      },
      gridCols: 1,
    },
    nameField(
      "emergency_contact",
      t("form.fields.emergencyContact"),
      t("form.fields.emergencyContactPlaceholder"),
      { section: "identity", required: false, validateOnBlur: true }
    ),
    {
      name: "emergency_phone",
      section: "identity",
      type: "custom",
      gridCols: 1,
      rules: {
        validate: (number, form) => {
          if (!number) return true;
          const code = form.emergency_phone_country_code || "+966";
          const problem = contactProblem(code, number);
          if (problem === "india") return t("form.validation.emergencyPhoneDigits");
          return problem ? t(`registration.contact.problem.${problem}`) : true;
        },
      },
      render: ({ watch, setValue, error }) => (
        <ContactField
          label={t("form.fields.emergencyPhone")}
          required={false}
          code={watch("emergency_phone_country_code") || "+966"}
          number={watch("emergency_phone") ?? ""}
          error={error}
          onChange={({ code, number }) => {
            setValue("emergency_phone_country_code", code, { shouldValidate: false });
            setValue("emergency_phone", number);
          }}
        />
      ),
    }
  );

  if (editId) {
    fields.push({
      name: "active",
      section: "identity",
      label: t("form.fields.active"),
      type: "radio",
      options: [
        { label: t("options.status.active"), value: true },
        { label: t("options.status.inactive"), value: false },
      ],
      gridCols: 1,
      defaultValue: true,
    });
  }

  return fields.map((field) => leadPrefilledFields?.has(field.name)
    ? { ...field, labelAdornment: leadBadge(field.name) }
    : field);
};

export { cleanNationalNumber };
