"use client";

/**
 * PatientConsentPanel - consent & privacy capture (HL7 FHIR Consent / Saudi PDPL / MOH + Joint Commission informed consent).
 *
 * Two modes behind one prop contract:
 *
 *  1. REGISTRATION mode (no `patientId`) - works on a local draft owned by the wizard. Nothing is sent from here.
 *       value    : draft (see consentDraft.js) { consentedBy, method, signature, accepts, emergency, items }
 *       onChange : (nextDraft) => void.  `nextDraft.items` is always a ready-to-send CreatePatientConsentDTO[] list
 *                  (kept in sync with language / guardian / minor changes), so the wizard sends `draft.items`.
 *     Use `validateConsentDraft(draft, { isMinor, guardian })` before leaving the step and `canRegisterFace(draft)` to
 *     decide whether the face may be enrolled.
 *
 *  2. SAVED mode (`patientId`) - loads the effective status of every consent type from the server, lets staff record the
 *     missing ones (same form), withdraw a granted one with a mandatory reason, and browse the full history.
 *
 * Props
 *   patientId?         string   saved mode when set
 *   value?, onChange?           registration-mode draft (above)
 *   patientName?       string   shown in the header
 *   isMinor?           bool     patient is under 18 -> the guardian must consent (forced), guardian details are required
 *   guardian?          { name, relationship, idNumber?, contactNumber? }  value of <GuardianFields/> (recorded as the consenting guardian)
 *   language?          "en"|"ar"  language the notices are shown in (controlled). Falls back to an internal state.
 *   onLanguageChange?  (lang) => void
 *   readOnly?          bool     view only (no accept toggles, no withdraw, no save)
 *   emergencyAllowed?  bool     show the emergency exception (default: true in registration mode, false in saved mode)
 *   showErrors?        bool     registration mode: reveal validation messages (set after the user tried to continue)
 *   onSaved?           () => void   saved mode, called after a successful save / withdrawal
 *
 * Exports: default PatientConsentPanel, validateConsentDraft, canRegisterFace, buildConsentItems, emptyConsentDraft.
 *
 * Notice wording lives in locales (registration.consent.notices.*) and is PLACEHOLDER text pending legal review.
 * OTP verification is intentionally not offered (needs the SMS gateway).
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  History,
  Languages,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import { useT } from "@/lib/i18n/useT";
import { loadModule } from "@/lib/i18n/loadModule";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { showAlert } from "@/utils/sweetalert";
import {
  useGrantPatientConsentMutation,
  useLazyConsentSignatureQuery,
  usePatientConsentQuery,
  useWithdrawPatientConsentMutation,
} from "@/features/api/patientConsentApi";
import SignaturePad from "./SignaturePad";
import ConsentStatusBadge from "./ConsentStatusBadge";
import {
  CHANNEL_TYPES,
  CONSENT_METHODS,
  CONSENT_VERSIONS,
  DOCUMENT_TYPES,
  EMERGENCY_REASON_MAX,
  EMERGENCY_REASON_MIN,
  REQUIRED_TYPES,
  SIGNATURE_METHODS,
  buildConsentItems,
  canRegisterFace,
  emptyConsentDraft,
  normaliseDraft,
  validateConsentDraft,
} from "./consentDraft";

export {
  validateConsentDraft,
  canRegisterFace,
  buildConsentItems,
  emptyConsentDraft,
};

const MIN_WITHDRAW_REASON = 3;
const WITHDRAW_REASON_MAX = 300;

// Server timestamps are UTC without a zone suffix - mark them so the browser converts to local time.
const asUtc = (s) =>
  typeof s === "string" && !/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? `${s}Z` : s;
const formatWhen = (s, lang) => {
  if (!s) return "";
  const d = new Date(asUtc(s));
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(lang === "ar" ? "ar-SA-u-nu-latn" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(d);
};

function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`flex h-6 w-11 shrink-0 items-center rounded-full px-0.5 transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "justify-end bg-green-500" : "justify-start bg-gray-300"
      }`}
    >
      <span className="h-5 w-5 rounded-full bg-white shadow" />
    </button>
  );
}

export default function PatientConsentPanel({
  patientId,
  value,
  onChange,
  patientName,
  isMinor = false,
  guardian,
  language,
  onLanguageChange,
  readOnly = false,
  emergencyAllowed,
  showErrors: showErrorsProp = false,
  onSaved,
}) {
  const t = useT("patient");
  const savedMode = !!patientId;

  // ---- notice language (controlled or internal) ----
  const [localLang, setLocalLang] = useState("en");
  const lang = language === "ar" || language === "en" ? language : localLang;
  const setLang = (l) => {
    setLocalLang(l);
    onLanguageChange?.(l);
  };
  useEffect(() => {
    loadModule("patient", lang);
  }, [lang]);
  // Translate in the notice language regardless of the UI language.
  const tn = useCallback(
    (key, opts) => t(key, { lng: lang, ...opts }),
    [t, lang]
  );

  // ---- draft state ----
  const [localDraft, setLocalDraft] = useState(() => normaliseDraft(value));
  const draft = savedMode ? localDraft : normaliseDraft(value);
  const forced = isMinor; // minors: guardian consents, no choice

  const commit = useCallback(
    (patch) => {
      const next = { ...draft, ...patch };
      if (forced) next.consentedBy = "Guardian";
      next.items = buildConsentItems(next, {
        isMinor,
        guardian,
        language: lang,
      });
      if (savedMode) setLocalDraft(next);
      onChange?.(next);
    },
    [draft, forced, isMinor, guardian, lang, savedMode, onChange]
  );

  // Registration mode: keep `items` in sync when language / guardian / minor flag change, and force guardian for minors.
  useEffect(() => {
    if (savedMode || readOnly || !onChange) return;
    const base = normaliseDraft(value);
    const wanted = forced ? { ...base, consentedBy: "Guardian" } : base;
    const items = buildConsentItems(wanted, {
      isMinor,
      guardian,
      language: lang,
    });
    if (
      JSON.stringify(items) !== JSON.stringify(base.items) ||
      wanted.consentedBy !== base.consentedBy
    ) {
      onChange({ ...wanted, items });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    savedMode,
    readOnly,
    forced,
    isMinor,
    guardian?.name,
    guardian?.relationship,
    lang,
    value,
  ]);

  const setAccept = (type, on) =>
    commit({ accepts: { ...draft.accepts, [type]: on } });
  const setEmergency = (patch) =>
    commit({ emergency: { ...draft.emergency, ...patch } });

  // ---- saved mode data ----
  const {
    data: summary,
    isLoading,
    isError,
  } = usePatientConsentQuery(
    { patientId, includeHistory: false },
    { skip: !savedMode }
  );
  const [showHistory, setShowHistory] = useState(false);
  const { data: historyData, isFetching: historyLoading } =
    usePatientConsentQuery(
      { patientId, includeHistory: true },
      { skip: !savedMode || !showHistory }
    );
  const [grant, { isLoading: saving }] = useGrantPatientConsentMutation();
  const [withdraw, { isLoading: withdrawing }] =
    useWithdrawPatientConsentMutation();
  const [fetchSignature] = useLazyConsentSignatureQuery();

  const infoOf = useCallback(
    (type) => summary?.types?.find((x) => x.consentType === type),
    [summary]
  );
  const grantedNow = useCallback(
    (type) => infoOf(type)?.status === "Granted",
    [infoOf]
  );

  const [toWithdraw, setToWithdraw] = useState(null); // { id, type }
  const [reason, setReason] = useState("");
  const [sigView, setSigView] = useState(null); // { id, data }
  const [showErrors, setShowErrors] = useState(false);
  const reveal = showErrorsProp || showErrors;

  // ---- validation ----
  const errors = useMemo(() => {
    if (!savedMode) return validateConsentDraft(draft, { isMinor, guardian });
    // Saved mode: only what is being recorded now needs evidence.
    const e = {};
    const key = (k) => `registration.consent.errors.${k}`;
    if (draft.emergency.on) {
      if (draft.emergency.reason.trim().length < EMERGENCY_REASON_MIN)
        e.emergencyReason = key("emergencyReason");
      return e;
    }
    const recordingRequired = REQUIRED_TYPES.some(
      (x) => draft.accepts[x] && !grantedNow(x)
    );
    if (
      SIGNATURE_METHODS.includes(draft.method) &&
      recordingRequired &&
      !draft.signature
    )
      e.signature = key("signatureRequired");
    if (
      (isMinor || draft.consentedBy === "Guardian") &&
      guardian &&
      (!guardian.name?.trim() || !guardian.relationship)
    )
      e.guardian = key("guardianRequired");
    return e;
  }, [savedMode, draft, isMinor, guardian, grantedNow]);

  const byGuardian = forced || draft.consentedBy === "Guardian";
  const needsSignature =
    SIGNATURE_METHODS.includes(draft.method) && !draft.emergency.on;
  const showEmergency = emergencyAllowed ?? !savedMode;

  // ---- saved mode actions ----
  const saveSaved = async () => {
    setShowErrors(true);
    if (Object.keys(errors).length) return;
    const items = buildConsentItems(draft, {
      isMinor,
      guardian,
      language: lang,
    })
      .filter((i) => i.granted || i.isEmergencyException)
      .filter((i) => !grantedNow(i.consentType));
    if (!items.length) {
      showAlert("info", t("registration.consent.saved.nothingToSave"));
      return;
    }
    try {
      await grant({ patientId, items }).unwrap();
      handleApiSuccess(t("registration.consent.saved.saved"));
      setLocalDraft(emptyConsentDraft());
      setShowErrors(false);
      onSaved?.();
    } catch (err) {
      handleApiError(err);
    }
  };

  const confirmWithdraw = async () => {
    try {
      const res = await withdraw({
        id: toWithdraw.id,
        patientId,
        reason: reason.trim(),
      }).unwrap();
      handleApiSuccess(t("registration.consent.withdraw.done"));
      if (res?.biometricDeletionPending)
        showAlert(
          "warning",
          t("registration.consent.withdraw.biometricPending"),
          { timer: 8000 }
        );
      setToWithdraw(null);
      setReason("");
      onSaved?.();
    } catch (err) {
      handleApiError(err);
    }
  };

  const openSignature = async (id) => {
    setSigView({ id, data: undefined });
    try {
      const res = await fetchSignature(id).unwrap();
      setSigView({ id, data: res?.signatureData || null });
    } catch {
      setSigView({ id, data: null });
    }
  };

  // ---- small renderers ----
  const detailsLine = (info) => {
    const who =
      info.consentedBy === "Guardian"
        ? t("registration.consent.saved.byGuardian", {
            name: info.guardianName,
            relationship: info.guardianRelationship,
          })
        : t("registration.consent.saved.byPatient");
    return t("registration.consent.saved.details", {
      status: t(`registration.consent.status.${info.status}`),
      date: formatWhen(info.capturedOn, lang),
      by: who,
      method: t(`registration.consent.method.${info.method}`, {
        defaultValue: info.method || "",
      }),
    });
  };

  const renderStatusBlock = (type) => {
    if (!savedMode) return null;
    const info = infoOf(type);
    if (!info) return null;
    return (
      <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-gray-600">
        <ConsentStatusBadge status={info.status} />
        {info.status !== "NotGiven" && <span>{detailsLine(info)}</span>}
        {info.isOutdated && (
          <span className="inline-flex items-center gap-1 text-amber-700">
            <AlertTriangle size={12} />
            {t("registration.consent.saved.outdated", {
              current: info.currentVersion,
            })}
          </span>
        )}
        {info.status === "Withdrawn" && info.withdrawalReason && (
          <span className="text-red-700">
            {t("registration.consent.saved.withdrawnOn", {
              date: formatWhen(info.withdrawnOn, lang),
              reason: info.withdrawalReason,
            })}
          </span>
        )}
      </div>
    );
  };

  const withdrawButton = (type) => {
    const info = infoOf(type);
    if (
      readOnly ||
      !savedMode ||
      !info ||
      info.status !== "Granted" ||
      !info.consentId
    )
      return null;
    return (
      <button
        type="button"
        onClick={() => {
          setReason("");
          setToWithdraw({ id: info.consentId, type });
        }}
        className="rounded border border-red-300 px-3 py-1 text-xs font-medium text-red-700 hover:bg-red-50"
      >
        {t("registration.consent.saved.withdraw")}
      </button>
    );
  };

  const acceptDisabled = readOnly || draft.emergency.on;

  const renderNotice = (type, errorKey) => {
    const required = REQUIRED_TYPES.includes(type);
    const already = savedMode && grantedNow(type);
    const err = reveal ? errors[errorKey] : null;
    return (
      <div
        key={type}
        className={`rounded-lg border bg-white p-4 ${
          err ? "border-red-300" : "border-gray-200"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-gray-900">
            {tn(`registration.consent.notices.${type}.title`)}
          </h4>
          <div className="flex items-center gap-2 text-xs">
            <span
              className={
                required ? "font-medium text-red-600" : "text-gray-500"
              }
            >
              {t(
                required
                  ? "registration.consent.required"
                  : "registration.consent.optional"
              )}
            </span>
            <span className="rounded bg-gray-100 px-2 py-0.5 text-gray-600">
              <bdi>
                {t("registration.consent.version", {
                  version: CONSENT_VERSIONS[type],
                })}
              </bdi>
            </span>
          </div>
        </div>
        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          lang={lang}
          className="mt-2 max-h-36 overflow-auto whitespace-pre-line rounded bg-gray-50 p-3 text-sm leading-relaxed text-gray-700"
        >
          {tn(`registration.consent.notices.${type}.body`)}
        </div>
        {renderStatusBlock(type)}
        {!already && (
          <label
            className={`mt-3 flex items-start gap-2 text-sm ${
              acceptDisabled ? "opacity-60" : "cursor-pointer"
            }`}
          >
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 accent-[#446986]"
              checked={!!draft.accepts[type]}
              disabled={acceptDisabled}
              onChange={(e) => setAccept(type, e.target.checked)}
            />
            <span>
              {t(
                byGuardian
                  ? "registration.consent.accept.guardian"
                  : "registration.consent.accept.patient"
              )}
            </span>
          </label>
        )}
        {already && <div className="mt-3">{withdrawButton(type)}</div>}
        {err && <p className="mt-2 text-sm text-red-600">{t(err)}</p>}
      </div>
    );
  };

  const renderChannel = (type) => {
    const already = savedMode && grantedNow(type);
    const label = t(`registration.consent.channels.${type}`);
    return (
      <div
        key={type}
        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3"
      >
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-900">{label}</p>
          <p className="text-xs text-gray-500">
            {t(`registration.consent.channels.${type}Hint`)}
          </p>
          {renderStatusBlock(type)}
        </div>
        {already ? (
          withdrawButton(type)
        ) : (
          <Toggle
            checked={!!draft.accepts[type]}
            disabled={acceptDisabled}
            label={label}
            onChange={(on) => setAccept(type, on)}
          />
        )}
      </div>
    );
  };

  if (savedMode && isLoading) {
    return (
      <div className="flex items-center gap-2 p-4 text-sm text-gray-500">
        <Loader2 size={16} className="animate-spin" />
        {t("registration.consent.saved.loading")}
      </div>
    );
  }
  if (savedMode && isError) {
    return (
      <p className="p-4 text-sm text-red-600">
        {t("registration.consent.saved.loadFailed")}
      </p>
    );
  }

  const methodErr = reveal && errors.method;
  const sigErr = reveal && errors.signature;
  const guardianErr = reveal && errors.guardian;
  const emergencyErr = reveal && errors.emergencyReason;

  return (
    <div className="flex flex-col gap-5">
      {/* header + notice language */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 text-[#446986]" size={20} />
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              {t("registration.consent.title")}
              {patientName ? (
                <span className="font-normal text-gray-500">
                  {" "}
                  - {patientName}
                </span>
              ) : null}
            </h3>
            <p className="text-xs text-gray-500">
              {t("registration.consent.subtitle")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Languages size={16} className="text-gray-500" aria-hidden="true" />
          <span className="text-xs text-gray-500">
            {t("registration.consent.language.label")}
          </span>
          <div
            className="inline-flex overflow-hidden rounded border border-gray-300"
            role="group"
          >
            {["en", "ar"].map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`px-3 py-1 text-xs font-medium ${
                  lang === l
                    ? "bg-[#446986] text-white"
                    : "bg-white text-gray-700 hover:bg-gray-50"
                }`}
              >
                {t(`registration.consent.language.${l}`)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* who */}
      <section className="rounded-lg border border-gray-200 bg-gray-50/50 p-4">
        <h4 className="mb-2 text-sm font-semibold text-gray-900">
          {t("registration.consent.who.title")}
        </h4>
        <div className="flex flex-wrap gap-4">
          {["Patient", "Guardian"].map((w) => (
            <label
              key={w}
              className={`flex items-center gap-2 text-sm ${
                forced && w === "Patient" ? "opacity-50" : "cursor-pointer"
              }`}
            >
              <input
                type="radio"
                name="consent-by"
                className="h-4 w-4 accent-[#446986]"
                checked={byGuardian ? w === "Guardian" : w === "Patient"}
                disabled={
                  readOnly || draft.emergency.on || (forced && w === "Patient")
                }
                onChange={() => commit({ consentedBy: w })}
              />
              {t(
                `registration.consent.who.${
                  w === "Patient" ? "patient" : "guardian"
                }`
              )}
            </label>
          ))}
        </div>
        {forced && (
          <p className="mt-2 text-xs text-amber-700">
            {t("registration.consent.who.forcedMinor")}
          </p>
        )}
        {byGuardian && guardian?.name ? (
          <p className="mt-2 text-sm text-gray-700">
            {t("registration.consent.who.guardianLine", {
              name: guardian.name,
              relationship: guardian.relationship || "-",
            })}
          </p>
        ) : null}
        {guardianErr && (
          <p className="mt-2 text-sm text-red-600">
            {t(guardianErr)} {t("registration.consent.who.guardianMissing")}
          </p>
        )}
      </section>

      {/* notices */}
      <section className="flex flex-col gap-3">
        {renderNotice("PrivacyNotice", "privacy")}
        {renderNotice("GeneralTreatment", "treatment")}
        {DOCUMENT_TYPES.filter((x) => !REQUIRED_TYPES.includes(x)).map((type) =>
          renderNotice(type)
        )}
      </section>

      {/* communication preferences */}
      <section className="flex flex-col gap-2">
        <div>
          <h4 className="text-sm font-semibold text-gray-900">
            {t("registration.consent.channels.title")}
          </h4>
          <p className="text-xs text-gray-500">
            {t("registration.consent.channels.hint")}
          </p>
        </div>
        {CHANNEL_TYPES.map((type) => renderChannel(type))}
      </section>

      {/* method + signature */}
      {!readOnly && (
        <section className="rounded-lg border border-gray-200 bg-white p-4">
          <h4 className="mb-2 text-sm font-semibold text-gray-900">
            {t("registration.consent.method.title")}
          </h4>
          <div className="flex flex-wrap gap-4">
            {CONSENT_METHODS.map((m) => (
              <label
                key={m}
                className={`flex items-center gap-2 text-sm ${
                  draft.emergency.on ? "opacity-50" : "cursor-pointer"
                }`}
              >
                <input
                  type="radio"
                  name="consent-method"
                  className="h-4 w-4 accent-[#446986]"
                  checked={draft.method === m}
                  disabled={draft.emergency.on}
                  onChange={() =>
                    commit({
                      method: m,
                      signature: SIGNATURE_METHODS.includes(m)
                        ? draft.signature
                        : null,
                    })
                  }
                />
                {t(`registration.consent.method.${m}`)}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-gray-500">
            {t("registration.consent.method.otpNote")}
          </p>
          {methodErr && (
            <p className="mt-1 text-sm text-red-600">{t(methodErr)}</p>
          )}

          {needsSignature && (
            <div className="mt-4">
              <p className="mb-1 text-sm font-medium text-gray-800">
                {t("registration.consent.signature.title")}
                <span className="text-red-500">*</span>
              </p>
              <SignaturePad
                value={draft.signature}
                onChange={(data) => commit({ signature: data })}
                hasError={!!sigErr}
              />
              {sigErr && (
                <p className="mt-1 text-sm text-red-600">{t(sigErr)}</p>
              )}
            </div>
          )}
        </section>
      )}

      {/* emergency exception */}
      {showEmergency && !readOnly && (
        <section
          className={`rounded-lg border p-4 ${
            draft.emergency.on
              ? "border-orange-300 bg-orange-50"
              : "border-gray-200 bg-white"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h4 className="text-sm font-semibold text-gray-900">
                {t("registration.consent.emergency.toggle")}
              </h4>
              <p className="text-xs text-gray-600">
                {t("registration.consent.emergency.hint")}
              </p>
            </div>
            <Toggle
              checked={draft.emergency.on}
              label={t("registration.consent.emergency.toggle")}
              onChange={(on) => setEmergency({ on })}
            />
          </div>
          {draft.emergency.on && (
            <div className="mt-3">
              <label className="mb-1 block text-sm font-medium">
                {t("registration.consent.emergency.reason")}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                className={`min-h-[72px] w-full rounded border p-2 text-sm outline-none focus:border-orange-500 ${
                  emergencyErr ? "border-red-400" : "border-gray-300"
                }`}
                maxLength={EMERGENCY_REASON_MAX}
                value={draft.emergency.reason}
                placeholder={t(
                  "registration.consent.emergency.reasonPlaceholder"
                )}
                onChange={(e) => setEmergency({ reason: e.target.value })}
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span className="text-red-600">
                  {emergencyErr ? t(emergencyErr) : ""}
                </span>
                <span>
                  <bdi>{draft.emergency.reason.trim().length}</bdi>/
                  <bdi>{EMERGENCY_REASON_MAX}</bdi>
                </span>
              </div>
            </div>
          )}
        </section>
      )}

      {/* saved mode: save + history */}
      {savedMode && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#446986] hover:underline"
          >
            <History size={16} />
            {t(
              showHistory
                ? "registration.consent.saved.hideHistory"
                : "registration.consent.saved.history"
            )}
            {showHistory ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {!readOnly && (
            <Button
              size="sm"
              className="!px-4 !py-2"
              onClick={saveSaved}
              disabled={saving}
            >
              {saving ? <Loader2 size={16} className="animate-spin" /> : null}
              {t(
                saving
                  ? "registration.consent.saved.saving"
                  : "registration.consent.saved.saveButton"
              )}
            </Button>
          )}
        </div>
      )}

      {savedMode && showHistory && (
        <div className="overflow-x-auto rounded-lg border border-gray-200">
          {historyLoading && !historyData ? (
            <p className="p-3 text-sm text-gray-500">
              {t("registration.consent.saved.loading")}
            </p>
          ) : !historyData?.history?.length ? (
            <p className="p-3 text-sm text-gray-500">
              {t("registration.consent.saved.historyEmpty")}
            </p>
          ) : (
            <table className="w-full text-start text-xs">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  {[
                    "type",
                    "decision",
                    "version",
                    "by",
                    "method",
                    "when",
                    "recordedBy",
                    "note",
                  ].map((c) => (
                    <th key={c} className="px-3 py-2 text-start font-medium">
                      {t(`registration.consent.saved.col.${c}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {historyData.history.map((h) => {
                  const decision = h.withdrawnOn
                    ? "decisionWithdrawn"
                    : h.isEmergencyException
                    ? "decisionEmergency"
                    : h.granted
                    ? "decisionGranted"
                    : "decisionDeclined";
                  return (
                    <tr
                      key={h.id}
                      className="border-t border-gray-100 align-top"
                    >
                      <td className="px-3 py-2">
                        {t(
                          `registration.consent.notices.${h.consentType}.title`,
                          {
                            defaultValue: t(
                              `registration.consent.channels.${h.consentType}`,
                              { defaultValue: h.consentType }
                            ),
                          }
                        )}
                      </td>
                      <td className="px-3 py-2">
                        {t(`registration.consent.saved.${decision}`)}
                        {h.withdrawnOn && (
                          <div className="text-red-700">
                            {formatWhen(h.withdrawnOn, lang)}
                            {h.withdrawalReason
                              ? ` - ${h.withdrawalReason}`
                              : ""}
                          </div>
                        )}
                        {h.isEmergencyException && h.emergencyReason && (
                          <div className="text-orange-700">
                            {h.emergencyReason}
                          </div>
                        )}
                      </td>
                      <td className="px-3 py-2">
                        <bdi>{h.version || "-"}</bdi>
                      </td>
                      <td className="px-3 py-2">
                        {h.consentedBy === "Guardian"
                          ? t("registration.consent.saved.byGuardian", {
                              name: h.guardianName,
                              relationship: h.guardianRelationship,
                            })
                          : t("registration.consent.saved.byPatient")}
                      </td>
                      <td className="px-3 py-2">
                        {t(`registration.consent.method.${h.method}`, {
                          defaultValue: h.method === "None" ? "-" : h.method,
                        })}
                        {h.hasSignature && (
                          <button
                            type="button"
                            className="ms-2 text-[#446986] underline"
                            onClick={() => openSignature(h.id)}
                          >
                            {t("registration.consent.saved.viewSignature")}
                          </button>
                        )}
                      </td>
                      <td className="px-3 py-2 whitespace-nowrap">
                        {formatWhen(h.capturedOn, lang)}
                      </td>
                      <td className="px-3 py-2">{h.capturedByName || "-"}</td>
                      <td className="px-3 py-2">{h.notes || ""}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* withdraw dialog */}
      <Dialog
        open={!!toWithdraw}
        onOpenChange={(o) => !o && !withdrawing && setToWithdraw(null)}
      >
        <DialogContent className="max-w-md gap-0 p-0">
          <DialogHeader className="bg-red-600 px-5 py-3 text-start text-white">
            <DialogTitle>
              {t("registration.consent.withdraw.title")}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {t("registration.consent.withdraw.message")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-3 p-5">
            {toWithdraw && (
              <div className="rounded border bg-gray-50 p-2 text-sm font-semibold">
                {t(`registration.consent.notices.${toWithdraw.type}.title`, {
                  defaultValue: t(
                    `registration.consent.channels.${toWithdraw.type}`,
                    { defaultValue: toWithdraw.type }
                  ),
                })}
              </div>
            )}
            <p className="text-sm text-gray-600">
              {t("registration.consent.withdraw.message")}
            </p>
            {toWithdraw && (
              <p className="flex items-start gap-1.5 rounded bg-amber-50 p-2 text-xs text-amber-800">
                <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                {t(`registration.consent.withdraw.effect.${toWithdraw.type}`, {
                  defaultValue: "",
                })}
              </p>
            )}
            <div>
              <label className="mb-1 block text-sm font-medium">
                {t("registration.consent.withdraw.reasonLabel")}
                <span className="text-red-500">*</span>
              </label>
              <textarea
                className="min-h-[80px] w-full rounded border border-gray-300 p-2 text-sm outline-none focus:border-red-500"
                maxLength={WITHDRAW_REASON_MAX}
                value={reason}
                placeholder={t(
                  "registration.consent.withdraw.reasonPlaceholder"
                )}
                onChange={(e) => setReason(e.target.value)}
              />
              <span className="text-xs text-gray-500">
                <bdi>{reason.trim().length}</bdi>/
                <bdi>{WITHDRAW_REASON_MAX}</bdi>
                {reason.trim().length < MIN_WITHDRAW_REASON
                  ? ` - ${t("registration.consent.withdraw.reasonMin", {
                      min: MIN_WITHDRAW_REASON,
                    })}`
                  : ""}
              </span>
            </div>
          </div>
          <DialogFooter className="border-t px-5 py-3">
            <Button
              variant="outline"
              size="sm"
              className="!px-4 !py-2"
              onClick={() => setToWithdraw(null)}
              disabled={withdrawing}
            >
              {t("registration.consent.withdraw.cancel")}
            </Button>
            <Button
              variant="danger"
              size="sm"
              className="!px-4 !py-2"
              onClick={confirmWithdraw}
              disabled={
                withdrawing || reason.trim().length < MIN_WITHDRAW_REASON
              }
            >
              {withdrawing ? (
                <Loader2 size={16} className="animate-spin" />
              ) : null}
              {t("registration.consent.withdraw.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* signature viewer */}
      <Dialog open={!!sigView} onOpenChange={(o) => !o && setSigView(null)}>
        <DialogContent className="max-w-md gap-0 p-0">
          <DialogHeader className="bg-[#446986] px-5 py-3 text-start text-white">
            <DialogTitle>
              {t("registration.consent.signature.title")}
            </DialogTitle>
            <DialogDescription className="sr-only">
              {t("registration.consent.signature.pad")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex min-h-[120px] items-center justify-center bg-white p-4">
            {sigView?.data === undefined ? (
              <Loader2 className="animate-spin text-gray-400" />
            ) : sigView.data ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={sigView.data}
                alt={t("registration.consent.signature.title")}
                className="max-h-48 max-w-full"
              />
            ) : (
              <p className="text-sm text-gray-500">
                {t("registration.consent.saved.signatureUnavailable")}
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
