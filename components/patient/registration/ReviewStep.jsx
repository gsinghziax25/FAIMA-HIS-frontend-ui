"use client";

// Last wizard step: everything that will be saved, section by section, with warnings and a jump-back link.
// Props:
//   info          the identity and demographics form values
//   labelOf(options, value)  -> display label for a select value
//   options       { residency, nationality, country, gender, marital, bloodGroup }
//   idTypeLabel   translated ID type
//   addresses     { permanent: {...} } raw address form values
//   category, coverages, documents, consentDraft, guardian, isMinor
//   editMode      true when editing a saved patient: coverage, documents and consents are managed live in their own
//                 panels there, so they are not summarised here
//   warnings      [{ key, text }]  non-blocking things the user should know (expired ID, coverage ending...)
//   onEdit(step)  jump to a step

import { useT } from "@/lib/i18n/useT";

const Row = ({ label, children }) =>
  children ? (
    <div className="flex flex-col sm:flex-row sm:gap-3 py-1">
      <dt className="sm:w-48 shrink-0 text-xs font-semibold uppercase tracking-wide rtl:tracking-normal text-gray-500">
        {label}
      </dt>
      <dd className="text-sm text-gray-900 break-words">{children}</dd>
    </div>
  ) : null;

function Section({ title, step, onEdit, children, editLabel }) {
  return (
    <section className="rounded-lg border border-gray-200 bg-white">
      <header className="flex items-center justify-between border-b border-gray-100 px-4 py-2">
        <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
        <button
          type="button"
          className="text-xs text-primary underline"
          onClick={() => onEdit(step)}
        >
          {editLabel}
        </button>
      </header>
      <dl className="px-4 py-2">{children}</dl>
    </section>
  );
}

export default function ReviewStep({
  info = {},
  labelOf,
  options = {},
  idTypeLabel,
  addresses = {},
  category,
  coverages = [],
  documents = [],
  consentDraft,
  guardian,
  isMinor,
  warnings = [],
  onEdit,
  editMode = false,
}) {
  const t = useT("patient");
  const edit = t("registration.review.edit");
  const fullName = [
    info.title,
    info.first_name,
    info.middle_name,
    info.grandfather_name,
    info.last_name,
  ]
    .filter(Boolean)
    .join(" ");
  const addr = (a) =>
    a ? [a.address, a.street, a.pin].filter(Boolean).join(", ") || null : null;
  const consentItems = consentDraft?.items ?? [];
  const granted = consentItems
    .filter((c) => c.granted !== false)
    .map((c) =>
      t(`registration.consentTypes.${c.consentType}`, {
        defaultValue: c.consentType,
      })
    );

  return (
    <div className="space-y-4">
      {warnings.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          <p className="mb-1 font-semibold">
            {t("registration.review.warningsTitle")}
          </p>
          <ul className="list-disc ps-5 space-y-0.5">
            {warnings.map((w) => (
              <li key={w.key}>{w.text}</li>
            ))}
          </ul>
        </div>
      )}

      <Section
        title={t("registration.steps.identity")}
        step="identity"
        onEdit={onEdit}
        editLabel={edit}
      >
        <Row label={t("registration.review.name")}>{fullName}</Row>
        <Row label={t("registration.id.type")}>{idTypeLabel}</Row>
        <Row label={t("registration.id.number")}>
          {info.national_id_number ? (
            <bdi>{info.national_id_number}</bdi>
          ) : (
            t("registration.id.generated")
          )}
        </Row>
        <Row label={t("form.fields.residency")}>
          {labelOf(options.residency, info.residency)}
        </Row>
        <Row label={t("registration.id.issuingCountry")}>
          {labelOf(options.country, info.id_issuing_country)}
        </Row>
        <Row label={t("registration.id.expiry")}>
          {info.id_expiry ? <bdi>{info.id_expiry}</bdi> : null}
        </Row>
        <Row label={t("form.fields.contactNumber")}>
          <bdi>{`${info.contact_country_code || "+966"} ${
            info.contactNumber ?? ""
          }`}</bdi>
        </Row>
        <Row label={t("registration.contact.ownership")}>
          {info.contact_ownership
            ? t(`registration.contact.owner.${info.contact_ownership}`)
            : null}
        </Row>
        <Row label={t("form.fields.email")}>{info.email}</Row>
        <Row label={t("form.fields.emergencyContact")}>
          {info.emergency_contact}
        </Row>
        <Row label={t("form.fields.emergencyPhone")}>
          {info.emergency_phone && (
            <bdi>{`${info.emergency_phone_country_code || "+966"} ${info.emergency_phone}`}</bdi>
          )}
        </Row>
      </Section>

      <Section
        title={t("registration.steps.demographics")}
        step="demographics"
        onEdit={onEdit}
        editLabel={edit}
      >
        <Row label={t("form.fields.dob")}>
          <bdi>{info.dob}</bdi>
          {info.age !== undefined && info.age !== "" ? ` (${info.age})` : ""}
        </Row>
        <Row label={t("form.fields.gender")}>
          {labelOf(options.gender, info.gender)}
        </Row>
        <Row label={t("form.fields.maritalStatus")}>
          {labelOf(options.marital, info.marital_status)}
        </Row>
        <Row label={t("form.fields.nationality")}>
          {labelOf(options.nationality, info.nationality)}
        </Row>
        <Row label={t("form.fields.bloodGroup")}>{info.blood_group}</Row>
      </Section>

      <Section
        title={t("registration.steps.address")}
        step="address"
        onEdit={onEdit}
        editLabel={edit}
      >
        <Row label={t("form.sections.permanent")}>
          {addr(addresses.permanent)}
        </Row>
      </Section>

      <Section
        title={t("registration.steps.insurance")}
        step="insurance"
        onEdit={onEdit}
        editLabel={edit}
      >
        <Row label={t("registration.review.category")}>
          {category
            ? t(`registration.category.${category}`, { defaultValue: category })
            : null}
        </Row>
        {!editMode &&
          coverages.map((c, i) => (
            <Row
              key={i}
              label={
                c.priority === 2
                  ? t("registration.review.secondaryCoverage")
                  : t("registration.review.primaryCoverage")
              }
            >
              {[c.payerName, c.planName, c.policyNumber || c.memberId]
                .filter(Boolean)
                .join(" · ")}
            </Row>
          ))}
        <Row label={t("registration.review.documents")}>
          {editMode
            ? null
            : documents.length
            ? documents.map((d) => d.file?.name || d.fileName).join(", ")
            : null}
        </Row>
      </Section>

      <Section
        title={t("registration.steps.consent")}
        step="consent"
        onEdit={onEdit}
        editLabel={edit}
      >
        {editMode ? null : consentDraft?.emergency?.on ? (
          <Row label={t("registration.review.emergency")}>
            {consentDraft.emergency.reason}
          </Row>
        ) : (
          <Row label={t("registration.review.consents")}>
            {granted.length
              ? granted.join(", ")
              : t("registration.review.noneGranted")}
          </Row>
        )}
        {isMinor && (
          <Row label={t("registration.review.guardian")}>
            {[guardian?.name, guardian?.relationship]
              .filter(Boolean)
              .join(" · ")}
          </Row>
        )}
      </Section>
    </div>
  );
}
