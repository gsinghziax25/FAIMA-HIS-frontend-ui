"use client";

// Insurance / payer & eligibility step of patient registration (HL7 FHIR Coverage + NPHIES eligibility).
//
// Props: { patientId?, category, onCategoryChange, value, onChange, onAddDocument?, readOnly?, showErrors? }
//   category          "Cash" | "Insurance" | "Corporate" | "Government"   (Patient.PatientCategory)
//   onCategoryChange  (category) => void
//   Cash hides the coverage form (and, in registration mode, clears the drafts).
//
//   Registration mode (no patientId): `value` is a local array of draft coverages in the API's create shape
//     [{ priority: 1|2, payerId, payerName, planName, policyNumber, memberId, coverageClass, validFrom, validTo,
//        relationshipToPolicyholder, policyholderName, policyholderId, cardImageUrl }]
//     and every edit calls onChange(newList). "Check Eligibility" is disabled (needs a saved coverage).
//     Use validateCoverages(category, value) before saving and toCoveragePayload(item) to build the API body
//     (POST /api/PatientCoverage/patient/{id} per item, or the server-side AddForPatientAsync composite).
//   Saved mode (patientId): coverages load from / save to the API itself (value/onChange are ignored);
//     each card has Save / Remove, and "Check Eligibility" calls the NPHIES check on the saved coverage.
//   onAddDocument(file, "InsuranceCard")   optional; when given, a card-image picker is shown and the file is
//     handed to the documents panel (which owns storage). A thumbnail of the picked file is kept locally.
//   readOnly          disables every control.
//   showErrors        optional boolean; registration mode shows validation messages for all fields immediately
//     (the wizard sets it after a failed "Next").

import { useEffect, useMemo, useRef, useState } from "react";
import {
  FiAlertTriangle,
  FiCheckCircle,
  FiClock,
  FiPlus,
  FiShield,
  FiTrash2,
  FiUpload,
  FiXCircle,
} from "react-icons/fi";
import { useT } from "@/lib/i18n/useT";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { handleApiSuccess } from "@/utils/apiErrorHandler";
import {
  useCheckCoverageEligibilityMutation,
  useCoveragePayersQuery,
  useCreatePatientCoverageMutation,
  useDeletePatientCoverageMutation,
  usePatientCoveragesQuery,
  useUpdatePatientCoverageMutation,
} from "@/features/api/patientCoverageApi";

export const COVERAGE_CATEGORIES = [
  "Cash",
  "Insurance",
  "Corporate",
  "Government",
];
export const RELATIONSHIPS = ["Self", "Spouse", "Child", "Parent", "Other"];
const EXPIRING_SOON_DAYS = 30;

// ---------- pure helpers (exported so the wizard can reuse the same rules) ----------

export const emptyCoverage = (priority = 1) => ({
  priority,
  payerId: null,
  payerName: "",
  planName: "",
  policyNumber: "",
  memberId: "",
  coverageClass: "",
  validFrom: "",
  validTo: "",
  relationshipToPolicyholder: "Self",
  policyholderName: "",
  policyholderId: "",
  cardImageUrl: null,
});

const toDateInput = (v) => (v ? String(v).slice(0, 10) : "");

/** Server record -> editable draft (dates as yyyy-mm-dd, nulls as ""). */
export const normalizeCoverage = (rec) => ({
  ...emptyCoverage(rec?.priority ?? 1),
  payerId: rec?.payerId ?? null,
  payerName: rec?.payerName ?? "",
  planName: rec?.planName ?? "",
  policyNumber: rec?.policyNumber ?? "",
  memberId: rec?.memberId ?? "",
  coverageClass: rec?.coverageClass ?? "",
  validFrom: toDateInput(rec?.validFrom),
  validTo: toDateInput(rec?.validTo),
  relationshipToPolicyholder: rec?.relationshipToPolicyholder || "Self",
  policyholderName: rec?.policyholderName ?? "",
  policyholderId: rec?.policyholderId ?? "",
  cardImageUrl: rec?.cardImageUrl ?? null,
});

/** Draft -> API create/update body (empty strings become null, dates stay yyyy-mm-dd). */
export const toCoveragePayload = (c) => {
  const s = (v) =>
    v === undefined || v === null || String(v).trim() === ""
      ? null
      : String(v).trim();
  const self = (c.relationshipToPolicyholder || "Self") === "Self";
  return {
    priority: c.priority,
    payerId: c.payerId || null,
    payerName: s(c.payerName),
    planName: s(c.planName),
    policyNumber: s(c.policyNumber),
    memberId: s(c.memberId),
    coverageClass: s(c.coverageClass),
    validFrom: s(c.validFrom),
    validTo: s(c.validTo),
    relationshipToPolicyholder: c.relationshipToPolicyholder || "Self",
    policyholderName: self ? null : s(c.policyholderName),
    policyholderId: self ? null : s(c.policyholderId),
    cardImageUrl: s(c.cardImageUrl),
  };
};

const validCoverageDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
};

const firstValidEndDate = (validFrom) => {
  if (!validCoverageDate(validFrom)) return undefined;
  const date = new Date(`${validFrom}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};

/** Shared field rules for draft registration and saved coverage cards. */
export const validateCoverage = (c) => {
  const e = {};
  if (!c.payerId && !String(c.payerName ?? "").trim())
    e.payer = "payerRequired";
  if (!String(c.policyNumber ?? "").trim()) e.policyNumber = "required";
  if (!String(c.memberId ?? "").trim()) e.memberId = "required";
  if (!c.validFrom) e.validFrom = "validFromRequired";
  else if (!validCoverageDate(c.validFrom)) e.validFrom = "invalidDate";
  if (c.validTo && !validCoverageDate(c.validTo)) e.validTo = "invalidDate";
  else if (
    c.validTo &&
    validCoverageDate(c.validFrom) &&
    c.validTo <= c.validFrom
  )
    e.validTo = "validToBeforeFrom";
  const rel = c.relationshipToPolicyholder;
  if (!RELATIONSHIPS.includes(rel)) e.relationship = "relationshipRequired";
  else if (rel !== "Self" && !String(c.policyholderName ?? "").trim())
    e.policyholderName = "policyholderRequired";
  const limits = {
    payerName: 200,
    planName: 200,
    policyNumber: 100,
    memberId: 100,
    coverageClass: 100,
    policyholderName: 200,
    policyholderId: 100,
  };
  Object.entries(limits).forEach(([field, limit]) => {
    if (String(c[field] ?? "").trim().length > limit)
      e[field === "payerName" ? "payer" : field] = "tooLong";
  });
  return e;
};

/**
 * Whole-panel validation for registration mode. Returns {} when valid, else
 * { _: topLevelKey?, 1: {field: key}, 2: {field: key} }. Cash needs no coverage.
 */
export const validateCoverages = (category, list) => {
  if (!category || category === "Cash") return {};
  const items = Array.isArray(list) ? list : [];
  const out = {};
  const primary = items.find((i) => i.priority === 1);
  const secondary = items.find((i) => i.priority === 2);
  if (!primary) out._ = "primaryRequired";
  if (secondary && !primary) out._ = "secondaryNeedsPrimary";
  [primary, secondary].forEach((c) => {
    if (!c) return;
    const errs = validateCoverage(c);
    if (Object.keys(errs).length) out[c.priority] = errs;
  });
  return out;
};

/** { expired, days, warning } computed from ValidTo (mirrors the server's IsExpired / ExpiresInDays / Warning). */
export const coverageExpiry = (validTo) => {
  if (!validTo) return { expired: false, days: null, warning: null };
  const [y, m, d] = toDateInput(validTo).split("-").map(Number);
  if (!y) return { expired: false, days: null, warning: null };
  const today = new Date();
  const start = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );
  const days = Math.round((new Date(y, m - 1, d) - start) / 86400000);
  const warning =
    days < 0
      ? "coverageExpired"
      : days <= EXPIRING_SOON_DAYS
      ? "coverageExpiringSoon"
      : null;
  return { expired: days < 0, days, warning };
};

// ---------- small UI pieces ----------

const inputCls =
  "w-full px-3 py-2 border border-gray-300 rounded-lg bg-white text-sm outline-none focus:border-[#446986] focus:ring-1 focus:ring-[#446986] disabled:bg-gray-50 disabled:text-gray-500";

function Field({ label, required, error, children, className = "" }) {
  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700 mb-1.5">
        {label}
        {required && <span className="text-red-500 ms-0.5">*</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

const STATUS_STYLE = {
  Eligible: {
    cls: "bg-green-50 text-green-700 border-green-200",
    Icon: FiCheckCircle,
  },
  NotEligible: {
    cls: "bg-red-50 text-red-700 border-red-200",
    Icon: FiXCircle,
  },
  Error: {
    cls: "bg-amber-50 text-amber-700 border-amber-200",
    Icon: FiAlertTriangle,
  },
  NotConfigured: {
    cls: "bg-gray-100 text-gray-600 border-gray-200",
    Icon: FiClock,
  },
  NotChecked: {
    cls: "bg-gray-100 text-gray-600 border-gray-200",
    Icon: FiClock,
  },
};

function StatusChip({ status, t }) {
  const st = STATUS_STYLE[status] || STATUS_STYLE.NotChecked;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${st.cls}`}
    >
      <st.Icon className="w-3.5 h-3.5" />
      {t(
        `registration.insurance.eligibility.status.${
          STATUS_STYLE[status] ? status : "NotChecked"
        }`
      )}
    </span>
  );
}

function ExpiryBadge({ validTo, t }) {
  const { expired, days, warning } = coverageExpiry(validTo);
  if (!warning) return null;
  const text = expired
    ? t("registration.insurance.badges.expired")
    : days === 0
    ? t("registration.insurance.badges.expiresToday")
    : t("registration.insurance.badges.expiresIn", { days });
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        expired
          ? "bg-red-50 text-red-700 border-red-200"
          : "bg-amber-50 text-amber-700 border-amber-200"
      }`}
    >
      <FiAlertTriangle className="w-3.5 h-3.5" />
      <bdi>{text}</bdi>
    </span>
  );
}

// ---------- one coverage form (presentational) ----------

function CoverageCard({
  title,
  draft,
  onChange,
  errors,
  payers,
  disabled,
  onAddDocument,
  actions,
  eligibility,
  badge,
}) {
  const t = useT("patient");
  const [otherPayer, setOtherPayer] = useState(
    !draft.payerId && !!draft.payerName
  );
  const [preview, setPreview] = useState(null);
  const [touched, setTouched] = useState({});
  const previewRef = useRef(null);
  useEffect(
    () => () => previewRef.current && URL.revokeObjectURL(previewRef.current),
    []
  );

  const set = (patch) => onChange({ ...draft, ...patch });
  const liveErrors = validateCoverage(draft);
  const err = (f) => {
    const problem = errors?.[f] || (touched[f] ? liveErrors[f] : null);
    if (!problem) return null;
    if (problem === "required")
      return t("registration.insurance.errors.required", {
        label: t(`registration.insurance.fields.${f}`),
        defaultValue: "{{label}} is required.",
      });
    const fallback = {
      invalidDate: "Enter a valid date.",
      tooLong: "This value exceeds the maximum allowed length.",
    };
    return t(`registration.insurance.errors.${problem}`, {
      defaultValue: fallback[problem],
    });
  };
  const isSelf = (draft.relationshipToPolicyholder || "Self") === "Self";
  const payerSelectValue = draft.payerId || (otherPayer ? "__other" : "");

  const onPayerSelect = (v) => {
    if (v === "__other") {
      setOtherPayer(true);
      set({ payerId: null });
    } else if (v === "") {
      setOtherPayer(false);
      set({ payerId: null, payerName: "" });
    } else {
      setOtherPayer(false);
      const p = payers.find((x) => x.id === v);
      set({ payerId: v, payerName: p?.name ?? "" });
    }
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : null;
    previewRef.current = url;
    setPreview(url ? { url, name: file.name } : { url: null, name: file.name });
    onAddDocument?.(file, "InsuranceCard");
    e.target.value = "";
  };

  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
      onBlurCapture={(event) => {
        const name = event.target.name;
        if (name) setTouched((previous) => ({ ...previous, [name]: true }));
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-7 h-7 rounded-md bg-gray-100 text-[#446986]">
            <FiShield className="w-4 h-4" />
          </span>
          <h4 className="text-sm font-semibold text-gray-800">{title}</h4>
          {badge}
          <ExpiryBadge validTo={draft.validTo} t={t} />
        </div>
        <div className="flex items-center gap-2">{actions}</div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <Field
          label={t("registration.insurance.fields.payer")}
          required
          error={err("payer")}
        >
          <select
            className={inputCls}
            value={payerSelectValue}
            name="payer"
            disabled={disabled}
            onChange={(e) => onPayerSelect(e.target.value)}
          >
            <option value="">
              {t("registration.insurance.fields.payerPlaceholder")}
            </option>
            {payers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
            <option value="__other">
              {t("registration.insurance.fields.payerOther")}
            </option>
          </select>
        </Field>

        {payerSelectValue === "__other" && (
          <Field
            label={t("registration.insurance.fields.payerName")}
            required
            error={err("payer")}
          >
            <input
              className={inputCls}
              value={draft.payerName}
              name="payer"
              disabled={disabled}
              maxLength={200}
              onChange={(e) => set({ payerName: e.target.value })}
            />
          </Field>
        )}

        <Field
          label={t("registration.insurance.fields.plan")}
          error={err("planName")}
        >
          <input
            className={inputCls}
            value={draft.planName}
            name="planName"
            disabled={disabled}
            maxLength={200}
            onChange={(e) => set({ planName: e.target.value })}
          />
        </Field>

        <Field
          label={t("registration.insurance.fields.policyNumber")}
          required
          error={err("policyNumber")}
        >
          <input
            className={inputCls}
            dir="ltr"
            value={draft.policyNumber}
            name="policyNumber"
            disabled={disabled}
            maxLength={100}
            onChange={(e) => set({ policyNumber: e.target.value })}
          />
        </Field>

        <Field
          label={t("registration.insurance.fields.memberId")}
          required
          error={err("memberId")}
        >
          <input
            className={inputCls}
            dir="ltr"
            value={draft.memberId}
            name="memberId"
            disabled={disabled}
            maxLength={100}
            onChange={(e) => set({ memberId: e.target.value })}
          />
        </Field>

        <Field
          label={t("registration.insurance.fields.coverageClass")}
          error={err("coverageClass")}
        >
          <input
            className={inputCls}
            value={draft.coverageClass}
            name="coverageClass"
            disabled={disabled}
            maxLength={100}
            placeholder={t("registration.insurance.fields.coverageClassHint")}
            onChange={(e) => set({ coverageClass: e.target.value })}
          />
        </Field>

        <Field
          label={t("registration.insurance.fields.validFrom")}
          required
          error={err("validFrom")}
        >
          <input
            type="date"
            className={inputCls}
            value={draft.validFrom}
            name="validFrom"
            disabled={disabled}
            onChange={(e) => set({ validFrom: e.target.value })}
          />
        </Field>

        <Field
          label={t("registration.insurance.fields.validTo")}
          error={err("validTo")}
        >
          <input
            type="date"
            className={inputCls}
            value={draft.validTo}
            name="validTo"
            min={firstValidEndDate(draft.validFrom)}
            disabled={disabled}
            onChange={(e) => set({ validTo: e.target.value })}
          />
        </Field>

        <Field
          label={t("registration.insurance.fields.relationship")}
          required
          error={err("relationship")}
        >
          <select
            className={inputCls}
            value={draft.relationshipToPolicyholder || "Self"}
            name="relationship"
            disabled={disabled}
            onChange={(e) =>
              set({ relationshipToPolicyholder: e.target.value })
            }
          >
            {RELATIONSHIPS.map((r) => (
              <option key={r} value={r}>
                {t(`registration.insurance.relationship.${r}`)}
              </option>
            ))}
          </select>
        </Field>

        {!isSelf && (
          <>
            <Field
              label={t("registration.insurance.fields.policyholderName")}
              required
              error={err("policyholderName")}
            >
              <input
                className={inputCls}
                value={draft.policyholderName}
                name="policyholderName"
                disabled={disabled}
                maxLength={200}
                onChange={(e) => set({ policyholderName: e.target.value })}
              />
            </Field>
            <Field
              label={t("registration.insurance.fields.policyholderId")}
              error={err("policyholderId")}
            >
              <input
                className={inputCls}
                dir="ltr"
                value={draft.policyholderId}
                name="policyholderId"
                disabled={disabled}
                maxLength={100}
                onChange={(e) => set({ policyholderId: e.target.value })}
              />
            </Field>
          </>
        )}
      </div>

      {onAddDocument && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label
            className={`inline-flex items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-700 ${
              disabled ? "opacity-50" : "cursor-pointer hover:bg-gray-50"
            }`}
          >
            <FiUpload className="w-4 h-4" />
            {t("registration.insurance.fields.cardImage")}
            <input
              type="file"
              accept="image/*,application/pdf"
              className="hidden"
              disabled={disabled}
              onChange={onFile}
            />
          </label>
          {preview?.url && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview.url}
              alt={t("registration.insurance.fields.cardImage")}
              className="h-12 w-20 rounded-md border border-gray-200 object-cover"
            />
          )}
          {preview && !preview.url && (
            <span className="text-xs text-gray-500">
              <bdi>{preview.name}</bdi>
            </span>
          )}
          <span className="text-xs text-gray-500">
            {t("registration.insurance.fields.cardImageHint")}
          </span>
        </div>
      )}

      {eligibility}
    </div>
  );
}

// ---------- saved mode: one persisted-or-new card ----------

function SavedCoverageCard({
  priority,
  record,
  payers,
  disabled,
  onAddDocument,
  patientId,
  onRemoveEmpty,
  hasPrimary,
}) {
  const t = useT("patient");
  const base = useMemo(
    () => (record ? normalizeCoverage(record) : emptyCoverage(priority)),
    [record, priority]
  );
  const [draft, setDraft] = useState(base);
  const [attempted, setAttempted] = useState(false);
  useEffect(() => {
    setDraft(base);
    setAttempted(false);
  }, [base]);

  const [createCov, { isLoading: creating }] =
    useCreatePatientCoverageMutation();
  const [updateCov, { isLoading: updating }] =
    useUpdatePatientCoverageMutation();
  const [deleteCov, { isLoading: deleting }] =
    useDeletePatientCoverageMutation();
  const [checkElig, { isLoading: checking }] =
    useCheckCoverageEligibilityMutation();

  const dirty =
    JSON.stringify(toCoveragePayload(draft)) !==
      JSON.stringify(toCoveragePayload(base)) || !record;
  const errors = attempted ? validateCoverage(draft) : {};
  const busy = creating || updating || deleting || checking;

  const save = async () => {
    setAttempted(true);
    if (Object.keys(validateCoverage(draft)).length) return;
    try {
      const body = toCoveragePayload({ ...draft, priority });
      if (record) await updateCov({ id: record.id, body }).unwrap();
      else await createCov({ patientId, body }).unwrap();
      handleApiSuccess(t("registration.insurance.toast.saved"));
    } catch {
      /* the base query already toasts the server message */
    }
  };

  const remove = async () => {
    if (!record) return onRemoveEmpty?.();
    try {
      await deleteCov(record.id).unwrap();
      handleApiSuccess(t("registration.insurance.toast.removed"));
      onRemoveEmpty?.();
    } catch {
      /* toasted */
    }
  };

  const check = async () => {
    try {
      await checkElig(record.id).unwrap();
    } catch {
      /* toasted */
    }
  };

  const status = record?.eligibilityStatus || "NotChecked";
  const eligibility = (
    <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-gray-700">
          {t("registration.insurance.eligibility.title")}
        </span>
        <StatusChip status={status} t={t} />
        {record?.eligibilityCheckedOn && (
          <span className="text-xs text-gray-500">
            {t("registration.insurance.eligibility.checkedOn")}{" "}
            <bdi>{new Date(record.eligibilityCheckedOn).toLocaleString()}</bdi>
          </span>
        )}
        <button
          type="button"
          onClick={check}
          disabled={disabled || busy || !record || dirty}
          title={
            !record || dirty
              ? t("registration.insurance.eligibility.saveCardFirst")
              : undefined
          }
          className="ms-auto rounded-lg border border-[#446986] px-3 py-1.5 text-sm font-medium text-[#446986] hover:bg-[#446986] hover:text-white disabled:opacity-50 disabled:pointer-events-none"
        >
          {checking
            ? t("registration.insurance.eligibility.checking")
            : t("registration.insurance.eligibility.check")}
        </button>
      </div>
      {status === "NotConfigured" && (
        <p className="mt-2 text-xs text-gray-600">
          {t("registration.insurance.eligibility.notConfiguredHint")}
        </p>
      )}
      {record?.eligibilitySummary && status !== "NotConfigured" && (
        <p className="mt-2 whitespace-pre-line text-xs text-gray-700">
          {record.eligibilitySummary}
        </p>
      )}
    </div>
  );

  const actions = (
    <>
      {!disabled && (
        <button
          type="button"
          onClick={save}
          disabled={
            busy || (!dirty && !!record) || (priority === 2 && !hasPrimary)
          }
          className="rounded-lg bg-[#446986] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#162B40] disabled:opacity-50 disabled:pointer-events-none"
        >
          {creating || updating
            ? t("registration.insurance.actions.saving")
            : t("registration.insurance.actions.save")}
        </button>
      )}
      {!disabled && (priority === 2 || record) && (
        <button
          type="button"
          onClick={remove}
          disabled={busy}
          className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          <FiTrash2 className="w-4 h-4" />
          {priority === 2
            ? t("registration.insurance.removeSecondary")
            : t("registration.insurance.actions.remove")}
        </button>
      )}
    </>
  );

  return (
    <CoverageCard
      title={
        priority === 1
          ? t("registration.insurance.primary")
          : t("registration.insurance.secondary")
      }
      draft={draft}
      onChange={setDraft}
      errors={errors}
      payers={payers}
      disabled={disabled || busy}
      onAddDocument={onAddDocument}
      actions={actions}
      eligibility={eligibility}
      badge={
        !record && (
          <span className="rounded-full border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs text-gray-500">
            {t("registration.insurance.notSavedYet")}
          </span>
        )
      }
    />
  );
}

// ---------- the panel ----------

export default function PatientInsurancePanel({
  patientId,
  category,
  onCategoryChange,
  value,
  onChange,
  onAddDocument,
  readOnly = false,
  showErrors = false,
}) {
  const t = useT("patient");
  const savedMode = !!patientId;
  const isCash = !category || category === "Cash";

  const { data: payersRes } = useCoveragePayersQuery(undefined, {
    skip: isCash,
  });
  const payers = payersRes?.data ?? [];

  const { data: savedRes, isLoading: loadingSaved } = usePatientCoveragesQuery(
    patientId,
    { skip: !savedMode }
  );
  const saved = savedRes?.data ?? [];
  const savedPrimary = saved.find((c) => c.priority === 1);
  const savedSecondary = saved.find((c) => c.priority === 2);
  const [addingSecondary, setAddingSecondary] = useState(false);

  // registration-mode drafts
  const list = useMemo(() => (Array.isArray(value) ? value : []), [value]);
  const draftPrimary = list.find((c) => c.priority === 1);
  const draftSecondary = list.find((c) => c.priority === 2);
  const errors = useMemo(
    () => (savedMode || !showErrors ? {} : validateCoverages(category, list)),
    [savedMode, showErrors, category, list]
  );

  const upsertDraft = (item) => {
    const others = list.filter((c) => c.priority !== item.priority);
    onChange?.([...others, item].sort((a, b) => a.priority - b.priority));
  };
  const removeDraft = (priority) =>
    onChange?.(list.filter((c) => c.priority !== priority));

  const changeCategory = (next) => {
    if (next === "Cash" && !savedMode && list.length) onChange?.([]);
    onCategoryChange?.(next);
  };

  const noPrimaryTip = t("registration.insurance.eligibility.saveFirst");

  return (
    <section className="space-y-4">
      <div>
        <h3 className="text-base font-semibold text-gray-800">
          {t("registration.insurance.title")}
        </h3>
        <p className="text-sm text-gray-500">
          {t("registration.insurance.subtitle")}
        </p>
      </div>

      {/* Category */}
      <div>
        <span className="block text-sm font-medium text-gray-700 mb-2">
          {t("registration.insurance.category.label")}
        </span>
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label={t("registration.insurance.category.label")}
        >
          {COVERAGE_CATEGORIES.map((c) => {
            const active = (category || "Cash") === c;
            return (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={readOnly}
                onClick={() => changeCategory(c)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-60 ${
                  active
                    ? "border-[#446986] bg-[#446986] text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {t(`registration.insurance.category.${c}`)}
              </button>
            );
          })}
        </div>
      </div>

      {isCash ? (
        <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-600">
          {t("registration.insurance.cashNote")}
          {savedMode && saved.length > 0 && (
            <p className="mt-1 text-amber-700">
              <bdi>{saved.length}</bdi>{" "}
              {t("registration.insurance.cashWithSaved")}
            </p>
          )}
        </div>
      ) : savedMode ? (
        loadingSaved ? (
          <p className="text-sm text-gray-500">
            {t("registration.insurance.loading")}
          </p>
        ) : (
          <div className="space-y-4">
            <SavedCoverageCard
              key={`p-${savedPrimary?.id ?? "new"}`}
              priority={1}
              record={savedPrimary}
              payers={payers}
              disabled={readOnly}
              onAddDocument={onAddDocument}
              patientId={patientId}
              hasPrimary
            />
            {(savedSecondary || addingSecondary) && (
              <SavedCoverageCard
                key={`s-${savedSecondary?.id ?? "new"}`}
                priority={2}
                record={savedSecondary}
                payers={payers}
                disabled={readOnly}
                onAddDocument={onAddDocument}
                patientId={patientId}
                hasPrimary={!!savedPrimary}
                onRemoveEmpty={() => setAddingSecondary(false)}
              />
            )}
            {!savedSecondary && !addingSecondary && !readOnly && (
              <button
                type="button"
                onClick={() => setAddingSecondary(true)}
                disabled={!savedPrimary}
                title={
                  !savedPrimary
                    ? t("registration.insurance.secondaryNeedsPrimary")
                    : undefined
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
              >
                <FiPlus className="w-4 h-4" />
                {t("registration.insurance.addSecondary")}
              </button>
            )}
          </div>
        )
      ) : (
        <div className="space-y-4">
          {errors._ && (
            <p className="text-sm text-red-600">
              {t(`registration.insurance.errors.${errors._}`)}
            </p>
          )}

          <CoverageCard
            title={t("registration.insurance.primary")}
            draft={draftPrimary ?? emptyCoverage(1)}
            onChange={upsertDraft}
            errors={errors[1]}
            payers={payers}
            disabled={readOnly}
            onAddDocument={onAddDocument}
            eligibility={<EligibilityPlaceholder tip={noPrimaryTip} t={t} />}
          />

          {draftSecondary ? (
            <CoverageCard
              title={t("registration.insurance.secondary")}
              draft={draftSecondary}
              onChange={upsertDraft}
              errors={errors[2]}
              payers={payers}
              disabled={readOnly}
              onAddDocument={onAddDocument}
              actions={
                !readOnly && (
                  <button
                    type="button"
                    onClick={() => removeDraft(2)}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50"
                  >
                    <FiTrash2 className="w-4 h-4" />
                    {t("registration.insurance.removeSecondary")}
                  </button>
                )
              }
              eligibility={<EligibilityPlaceholder tip={noPrimaryTip} t={t} />}
            />
          ) : (
            !readOnly && (
              <button
                type="button"
                onClick={() => upsertDraft({ ...emptyCoverage(2) })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <FiPlus className="w-4 h-4" />
                {t("registration.insurance.addSecondary")}
              </button>
            )
          )}
        </div>
      )}
    </section>
  );
}

// Registration mode: eligibility needs a saved coverage, so the button is disabled with a tooltip.
function EligibilityPlaceholder({ tip, t }) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-3">
      <span className="text-sm font-medium text-gray-700">
        {t("registration.insurance.eligibility.title")}
      </span>
      <StatusChip status="NotChecked" t={t} />
      <Tooltip>
        <TooltipTrigger asChild>
          <span className="ms-auto inline-block" tabIndex={0}>
            <button
              type="button"
              disabled
              className="rounded-lg border border-[#446986] px-3 py-1.5 text-sm font-medium text-[#446986] opacity-50 pointer-events-none"
            >
              {t("registration.insurance.eligibility.check")}
            </button>
          </span>
        </TooltipTrigger>
        <TooltipContent>{tip}</TooltipContent>
      </Tooltip>
    </div>
  );
}
