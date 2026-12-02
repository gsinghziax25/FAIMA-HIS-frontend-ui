"use client";

import React, { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trans } from "react-i18next";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FiFileText,
  FiClipboard,
  FiShield,
  FiClock,
  FiUser,
} from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import { ShieldCheck, LogIn, Clock3, CircleCheck } from "lucide-react";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  getCurrentUser,
  buildCreatePayload,
  buildUpdatePayload,
} from "@/utils/buildPayloadMeta";
import {
  useGetOTCaseByIdQuery,
  useUpdateOTCaseMutation,
  useGetOTConsentsByCaseQuery,
  useCreateOTConsentMutation,
  useUpdateOTConsentMutation,
  useGetOrCreateOTSafetyChecklistMutation,
  useUpdateOTSafetyChecklistMutation,
} from "@/features/api/otApi";
import { PreOpDiagnosisSection } from "./sections/PreOpDiagnosisSection";
import { StatusBadge, PriorityBadge } from "../constants";
import {
  inputClass,
  formatDateTime,
  toLocalInputValue,
  SectionCard,
} from "./shared";
import { AnesthesiaRecordSection } from "./sections/AnesthesiaRecordSection";
import { OperativeNoteSection } from "./sections/OperativeNoteSection";
import { IntraOpVitalsSection } from "./sections/IntraOpVitalsSection";
import { ImplantsConsumablesSection } from "./sections/ImplantsConsumablesSection";
import { BloodFluidSection } from "./sections/BloodFluidSection";
import { ComplicationsSection } from "./sections/ComplicationsSection";
import { PACUSection } from "./sections/PACUSection";
import { RequestAdmissionSection } from "./sections/RequestAdmissionSection";
import { BillingSection } from "./sections/BillingSection";
import {
  OTSectionCard,
  OTFormField,
  useOTValidation,
} from "./sections/OTFormControls";
import {
  FiActivity,
  FiPackage,
  FiDroplet,
  FiAlertTriangle,
  FiHeart,
  FiDollarSign,
} from "react-icons/fi";
import { FaBed } from "react-icons/fa";

const SECTIONS = [
  { id: "summary", icon: <FiUser className="w-4 h-4" /> },
  { id: "preop", icon: <FiFileText className="w-4 h-4" /> },
  { id: "consent", icon: <FiClipboard className="w-4 h-4" /> },
  { id: "checklist", icon: <FiShield className="w-4 h-4" /> },
  { id: "timing", icon: <FiClock className="w-4 h-4" /> },
  { id: "anesthesia", icon: <FiActivity className="w-4 h-4" /> },
  { id: "operative", icon: <FiFileText className="w-4 h-4" /> },
  { id: "intraopvitals", icon: <FiHeart className="w-4 h-4" /> },
  { id: "implants", icon: <FiPackage className="w-4 h-4" /> },
  { id: "bloodfluid", icon: <FiDroplet className="w-4 h-4" /> },
  { id: "complications", icon: <FiAlertTriangle className="w-4 h-4" /> },
  { id: "pacu", icon: <FiUser className="w-4 h-4" /> },
  { id: "admission", icon: <FaBed className="w-4 h-4" /> },
  { id: "billing", icon: <FiDollarSign className="w-4 h-4" /> },
];

const Navigator = ({ activeSection, onSelect }) => {
  const t = useT("ot");
  const tb = useT("billing");
  return (
    <nav
      aria-label={t("otCase.sectionsNav")}
      className="shrink-0 md:w-64 border-b md:border-b-0 md:border-e border-gray-300 md:sticky md:top-20 md:self-start bg-white"
    >
      <ul className="flex flex-col gap-0.5 p-2">
        {SECTIONS.map((s) => {
          const isActive = s.id === activeSection;
          return (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => onSelect(s.id)}
                className={`w-full flex items-center gap-2.5 rounded-md border-s-4 ps-2.5 pe-3 py-2.5 text-sm font-medium text-start transition cursor-pointer ${
                  isActive
                    ? "border-(--primary-red) bg-red-50 text-(--primary-red)"
                    : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-(--primary-red)"
                }`}
              >
                {s.icon}
                <span className="truncate">
                  {s.id === "billing"
                    ? tb("billingPanel.title")
                    : t(`otCase.sections.${s.id}`)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

const CaseSummarySection = ({ otCase }) => {
  const t = useT("ot");
  return (
    <SectionCard title={t("otCase.summary.title")}>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3 text-sm">
        <div>
          <span className="text-gray-500">
            {t("otCase.summary.caseNumber")}
          </span>
          <div className="font-medium">
            <bdi>{otCase.caseNumber}</bdi>
          </div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.status")}</span>
          <div>
            <StatusBadge status={otCase.status} />
          </div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.priority")}</span>
          <div>
            <PriorityBadge priority={otCase.priority} />
          </div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.patient")}</span>
          <div className="font-medium">{otCase.patientName || "-"}</div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.mrn")}</span>
          <div>
            <bdi>{otCase.patientMRN || "-"}</bdi>
          </div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.ageGender")}</span>
          <div>
            {otCase.patientAge != null ? (
              <bdi>
                {t("otCase.summary.ageYears", { count: otCase.patientAge })}
              </bdi>
            ) : (
              "-"
            )}{" "}
            · {otCase.patientGender || "-"}
          </div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.careType")}</span>
          <div>
            {otCase.isInpatient
              ? t("otCase.summary.inpatient")
              : t("otCase.summary.dayCare")}
          </div>
        </div>
        {otCase.isInpatient && (
          <>
            <div>
              <span className="text-gray-500">
                {t("otCase.summary.admissionNumber")}
              </span>
              <div>
                <bdi>{otCase.admissionNumber || "-"}</bdi>
              </div>
            </div>
            <div>
              <span className="text-gray-500">
                {t("otCase.summary.wardRoomBed")}
              </span>
              <div>
                {[otCase.wardName, otCase.roomName, otCase.bedCode]
                  .filter(Boolean)
                  .join(" / ") || "-"}
              </div>
            </div>
          </>
        )}
        <div>
          <span className="text-gray-500">{t("otCase.summary.procedure")}</span>
          <div className="font-medium">{otCase.procedureName || "-"}</div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.theatre")}</span>
          <div>{otCase.theatreName || "-"}</div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.scheduled")}</span>
          <div>
            <bdi>{formatDateTime(otCase.scheduledDate)}</bdi>
          </div>
        </div>
        <div>
          <span className="text-gray-500">{t("otCase.summary.surgeon")}</span>
          <div>{otCase.surgeonName || "-"}</div>
        </div>
        <div>
          <span className="text-gray-500">
            {t("otCase.summary.assistantSurgeon")}
          </span>
          <div>{otCase.assistantSurgeonName || "-"}</div>
        </div>
        <div>
          <span className="text-gray-500">
            {t("otCase.summary.anesthetist")}
          </span>
          <div>{otCase.anesthesiologistName || "-"}</div>
        </div>
        <div>
          <span className="text-gray-500">
            {t("otCase.summary.scrubNurse")}
          </span>
          <div>{otCase.scrubNurseName || "-"}</div>
        </div>
        <div>
          <span className="text-gray-500">
            {t("otCase.summary.circulatingNurse")}
          </span>
          <div>{otCase.circulatingNurseName || "-"}</div>
        </div>
      </div>
    </SectionCard>
  );
};

const CONSENT_TYPES = [
  { value: "Procedure", label: "Procedure Consent", required: true },
  { value: "Anesthesia", label: "Anesthesia Consent", required: true },
  {
    value: "BloodTransfusion",
    label: "Blood Transfusion Consent",
    required: false,
  },
  { value: "HighRisk", label: "High-Risk Consent", required: false },
];

const CONSENT_STATUSES = ["Pending", "Obtained", "Refused"];

const ConsentCard = ({ caseId, type, existing }) => {
  const t = useT("ot");
  const typeLabel = t(`otCase.consent.types.${keySlug(type.value)}`, {
    defaultValue: type.label,
  });
  const [createConsent, { isLoading: creating }] = useCreateOTConsentMutation();
  const [updateConsent, { isLoading: updating }] = useUpdateOTConsentMutation();
  const saving = creating || updating;

  const [form, setForm] = useState({
    consentStatus: existing?.consentStatus || "",
    patientOrAttendantName: existing?.patientOrAttendantName || "",
    witnessedBy: existing?.witnessedBy || "",
    refusalReason: existing?.refusalReason || "",
  });

  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const requiredFields = [["consentStatus", t("otCase.consent.status")]];
    if (form.consentStatus === "Refused")
      requiredFields.push(["refusalReason", t("otCase.consent.refusalReason")]);
    if (!validate(form, requiredFields)) return;
    const currentUser = getCurrentUser();
    const fields = {
      caseId,
      consentType: type.value,
      consentStatus: form.consentStatus,
      isConsented: form.consentStatus === "Obtained",
      consentDate:
        form.consentStatus !== "Pending" ? new Date().toISOString() : null,
      obtainedBy: form.consentStatus === "Obtained" ? currentUser?.id : null,
      patientOrAttendantName: form.patientOrAttendantName || null,
      witnessedBy: form.witnessedBy || null,
      refusalReason:
        form.consentStatus === "Refused" ? form.refusalReason : null,
    };
    try {
      if (existing) {
        await updateConsent(
          buildUpdatePayload({ ...existing, ...fields })
        ).unwrap();
      } else {
        await createConsent(buildCreatePayload(fields)).unwrap();
      }
      handleApiSuccess(t("otCase.consent.saved", { type: typeLabel }));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const statusStyle =
    form.consentStatus === "Obtained"
      ? "border-green-300 bg-green-50"
      : form.consentStatus === "Refused"
      ? "border-red-300 bg-red-50"
      : "border-blue-100 bg-white";

  return (
    <form
      onSubmit={handleSave}
      noValidate
      className={`overflow-hidden rounded-xl border shadow-xs ${statusStyle}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blue-100 bg-blue-50/50 px-5 py-4">
        <h3 className="text-base font-semibold text-[#214465]">
          {typeLabel} {type.required && <span className="text-red-500">*</span>}
        </h3>
        {existing?.obtainedByName && (
          <span className="text-xs text-[#446986]">
            {t("otCase.consent.obtainedBy", { name: existing.obtainedByName })}
          </span>
        )}
      </div>
      <fieldset disabled={saving} className="min-w-0 p-5">
        <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
          <OTFormField
            name={`${type.value}-consentStatus`}
            label={t("otCase.consent.status")}
            value={form.consentStatus}
            onChange={(value) => setField("consentStatus", value)}
            required
            error={errors.consentStatus}
            disabled={saving}
            placeholder={t("otFormPlaceholders.consentStatus")}
            options={CONSENT_STATUSES.map((value) => ({
              value,
              label: t(`otCase.consent.statuses.${keySlug(value)}`, {
                defaultValue: value,
              }),
            }))}
          />
          <OTFormField
            name={`${type.value}-patientOrAttendantName`}
            label={t("otCase.consent.patientOrAttendant")}
            value={form.patientOrAttendantName}
            onChange={(value) => setField("patientOrAttendantName", value)}
            disabled={saving}
            placeholder={t("otFormPlaceholders.patientOrAttendantName")}
          />
          <OTFormField
            name={`${type.value}-witnessedBy`}
            label={t("otCase.consent.witnessedBy")}
            value={form.witnessedBy}
            onChange={(value) => setField("witnessedBy", value)}
            disabled={saving}
            placeholder={t("otFormPlaceholders.witnessedBy")}
          />
          {form.consentStatus === "Refused" && (
            <OTFormField
              name={`${type.value}-refusalReason`}
              label={t("otCase.consent.refusalReason")}
              type="textarea"
              value={form.refusalReason}
              onChange={(value) => setField("refusalReason", value)}
              required
              error={errors.refusalReason}
              disabled={saving}
              placeholder={t("otFormPlaceholders.refusalReason")}
            />
          )}
        </div>
        <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
          <Button type="submit" variant="danger" disabled={saving}>
            {saving ? t("common.saving") : t("common.save")}
          </Button>
        </div>
      </fieldset>
    </form>
  );
};

const ConsentSection = ({ caseId }) => {
  const t = useT("ot");
  const { data: consentsResp, isLoading } = useGetOTConsentsByCaseQuery(
    caseId,
    { skip: !caseId }
  );
  const consents = consentsResp?.data ?? [];

  return (
    <OTSectionCard title={t("otCase.consent.title")}>
      {isLoading ? (
        <p className="text-sm text-gray-400">{t("common.loading")}</p>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {CONSENT_TYPES.map((type) => (
            <ConsentCard
              key={type.value}
              caseId={caseId}
              type={type}
              existing={consents.find((c) => c.consentType === type.value)}
            />
          ))}
        </div>
      )}
    </OTSectionCard>
  );
};

const Toggle = ({ label, checked, onChange, note }) => (
  <label className="flex items-start gap-3 rounded-md px-2 py-1.5 cursor-pointer select-none transition-colors hover:bg-slate-50">
    <input
      type="checkbox"
      checked={Boolean(checked)}
      onChange={(e) => onChange(e.target.checked)}
      className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#446986] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#446986]"
    />
    <span className="text-sm leading-5 text-[#214465]">
      {label}
      {note && <span className="block text-xs text-gray-400">{note}</span>}
    </span>
  </label>
);

const TriToggle = ({ label, value, onChange }) => {
  const t = useT("ot");
  return (
    <div
      role="group"
      aria-label={label}
      className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-md px-2 py-1.5 hover:bg-slate-50"
    >
      <span className="text-sm leading-5 text-[#214465]">{label}</span>
      <div className="flex flex-wrap gap-4 text-xs text-[#446986]">
        {[
          { v: true, l: t("common.yes") },
          { v: false, l: t("common.no") },
          { v: null, l: t("otCase.checklist.na") },
        ].map((opt) => (
          <label
            key={String(opt.v)}
            className="flex items-center gap-1 cursor-pointer"
          >
            <input
              type="radio"
              checked={value === opt.v}
              onChange={() => onChange(opt.v)}
              className="h-4 w-4 cursor-pointer accent-[#446986]"
            />
            {opt.l}
          </label>
        ))}
      </div>
    </div>
  );
};

const ChecklistPhase = ({
  title,
  phaseKey,
  completedOn,
  completedByName,
  onComplete,
  completing,
  children,
}) => {
  const t = useT("ot");
  const PhaseIcon =
    phaseKey === "signIn"
      ? LogIn
      : phaseKey === "timeOut"
      ? Clock3
      : CircleCheck;
  return (
    <div className="overflow-hidden rounded-xl border border-blue-100 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-slate-50 to-blue-50/40 px-4 py-3 md:px-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#446986] text-white shadow-sm">
            <PhaseIcon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-[#214465]">{title}</h3>
            <p className="mt-0.5 text-xs leading-5 text-[#55789b]">
              {t(`otCase.checklist.descriptions.${phaseKey}`)}
            </p>
          </div>
        </div>
        {completedOn ? (
          <span className="inline-flex max-w-full items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-2 text-xs font-medium text-green-700">
            <CircleCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <Trans
              t={t}
              i18nKey={
                completedByName
                  ? "otCase.checklist.completedBy"
                  : "otCase.checklist.completed"
              }
              values={{
                date: formatDateTime(completedOn),
                name: completedByName,
              }}
              components={{ bdi: <bdi /> }}
            />
          </span>
        ) : (
          <Button
            size="sm"
            variant="danger"
            onClick={onComplete}
            disabled={completing}
            className="min-h-9 gap-2 rounded-lg px-4 text-xs"
          >
            <PhaseIcon className="h-4 w-4" aria-hidden="true" />
            {t("otCase.checklist.markComplete", { phase: title })}
          </Button>
        )}
      </div>
      <div className="px-3 py-3 md:ps-[4.25rem] md:pe-5">{children}</div>
    </div>
  );
};

const SafetyChecklistSection = ({ caseId, tenantId, entityId }) => {
  const t = useT("ot");
  const [getOrCreate, { data: checklistResp, isLoading }] =
    useGetOrCreateOTSafetyChecklistMutation();
  const [updateChecklist, { isLoading: saving }] =
    useUpdateOTSafetyChecklistMutation();
  const [checklist, setChecklist] = useState(null);

  useEffect(() => {
    if (!caseId) return;
    const currentUser = getCurrentUser();
    getOrCreate({ caseId, tenantId, entityId, currentUserId: currentUser?.id })
      .unwrap()
      .then((res) => setChecklist(res.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [caseId]);

  const setField = (name, value) =>
    setChecklist((prev) => ({ ...prev, [name]: value }));

  const persist = async (extra = {}) => {
    const currentUser = getCurrentUser();
    const payload = buildUpdatePayload({
      ...checklist,
      ...extra,
      modifyBy: currentUser?.id,
    });
    try {
      await updateChecklist(payload).unwrap();
      setChecklist((prev) => ({ ...prev, ...extra }));
      handleApiSuccess(t("otCase.checklist.saved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (isLoading || !checklist) {
    return (
      <SectionCard title={t("otCase.checklist.title")}>
        <p className="text-sm text-gray-400">{t("common.loading")}</p>
      </SectionCard>
    );
  }

  const currentUser = getCurrentUser();

  return (
    <section className="mb-6 overflow-hidden rounded-xl border border-blue-100 bg-white shadow-md">
      <header className="flex items-center gap-4 bg-gradient-to-r from-[#214465] via-[#2c5277] to-[#55789b] px-5 py-5 text-white md:px-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15">
          <ShieldCheck className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="border-s border-white/40 ps-4">
          <h2 className="text-lg font-semibold leading-7 md:text-xl">
            {t("otCase.checklist.title")}
          </h2>
          <p className="mt-1 text-xs leading-5 text-blue-100">
            {t("otCase.checklist.description")}
          </p>
        </div>
      </header>
      <div className="space-y-4 bg-gradient-to-br from-blue-50/40 to-white p-3 md:p-5">
        <ChecklistPhase
          phaseKey="signIn"
          title={t("otCase.checklist.phases.signIn")}
          completedOn={checklist.signInCompletedOn}
          completedByName={checklist.signInCompletedByName}
          completing={saving}
          onComplete={() =>
            persist({
              signInCompletedOn: new Date().toISOString(),
              signInCompletedBy: currentUser?.id,
            })
          }
        >
          <Toggle
            label={t("otCase.checklist.items.identity")}
            checked={checklist.signInPatientIdentityConfirmed}
            onChange={(v) => persist({ signInPatientIdentityConfirmed: v })}
          />
          <Toggle
            label={t("otCase.checklist.items.siteMarked")}
            checked={checklist.signInSiteMarked}
            onChange={(v) => persist({ signInSiteMarked: v })}
          />
          <Toggle
            label={t("otCase.checklist.items.anesthesiaCheck")}
            checked={checklist.signInAnesthesiaSafetyCheckCompleted}
            onChange={(v) =>
              persist({ signInAnesthesiaSafetyCheckCompleted: v })
            }
          />
          <Toggle
            label={t("otCase.checklist.items.pulseOximeter")}
            checked={checklist.signInPulseOximeterFunctioning}
            onChange={(v) => persist({ signInPulseOximeterFunctioning: v })}
          />
          <Toggle
            label={t("otCase.checklist.items.knownAllergy")}
            checked={checklist.signInKnownAllergy}
            onChange={(v) => persist({ signInKnownAllergy: v })}
          />
          {checklist.signInKnownAllergy && (
            <div className="py-2">
              <input
                type="text"
                className={inputClass}
                placeholder={t("otCase.checklist.allergyDetails")}
                defaultValue={checklist.signInAllergyDetails || ""}
                onBlur={(e) =>
                  persist({ signInAllergyDetails: e.target.value })
                }
              />
            </div>
          )}
          <Toggle
            label={t("otCase.checklist.items.difficultAirway")}
            checked={checklist.signInDifficultAirwayOrAspirationRisk}
            onChange={(v) =>
              persist({ signInDifficultAirwayOrAspirationRisk: v })
            }
          />
          <Toggle
            label={t("otCase.checklist.items.bloodLoss")}
            checked={checklist.signInRiskOfBloodLossOver500ml}
            onChange={(v) => persist({ signInRiskOfBloodLossOver500ml: v })}
          />
        </ChecklistPhase>

        <ChecklistPhase
          phaseKey="timeOut"
          title={t("otCase.checklist.phases.timeOut")}
          completedOn={checklist.timeOutCompletedOn}
          completedByName={checklist.timeOutCompletedByName}
          completing={saving}
          onComplete={() =>
            persist({
              timeOutCompletedOn: new Date().toISOString(),
              timeOutCompletedBy: currentUser?.id,
            })
          }
        >
          <Toggle
            label={t("otCase.checklist.items.teamIntroduced")}
            checked={checklist.timeOutTeamMembersIntroduced}
            onChange={(v) => persist({ timeOutTeamMembersIntroduced: v })}
          />
          <Toggle
            label={t("otCase.checklist.items.verbalConfirm")}
            checked={checklist.timeOutProcedureSiteConfirmedVerbally}
            onChange={(v) =>
              persist({ timeOutProcedureSiteConfirmedVerbally: v })
            }
          />
          <Toggle
            label={t("otCase.checklist.items.criticalEvents")}
            checked={checklist.timeOutCriticalEventsReviewed}
            onChange={(v) => persist({ timeOutCriticalEventsReviewed: v })}
          />
          <TriToggle
            label={t("otCase.checklist.items.antibiotic")}
            value={checklist.timeOutAntibioticProphylaxisGiven}
            onChange={(v) => persist({ timeOutAntibioticProphylaxisGiven: v })}
          />
          <TriToggle
            label={t("otCase.checklist.items.imaging")}
            value={checklist.timeOutImagingDisplayed}
            onChange={(v) => persist({ timeOutImagingDisplayed: v })}
          />
        </ChecklistPhase>

        <ChecklistPhase
          phaseKey="signOut"
          title={t("otCase.checklist.phases.signOut")}
          completedOn={checklist.signOutCompletedOn}
          completedByName={checklist.signOutCompletedByName}
          completing={saving}
          onComplete={() =>
            persist({
              signOutCompletedOn: new Date().toISOString(),
              signOutCompletedBy: currentUser?.id,
            })
          }
        >
          <Toggle
            label={t("otCase.checklist.items.procedureNameRecorded")}
            checked={checklist.signOutProcedureNameRecorded}
            onChange={(v) => persist({ signOutProcedureNameRecorded: v })}
          />
          <Toggle
            label={t("otCase.checklist.items.countsCorrect")}
            checked={checklist.signOutCountsCorrect}
            onChange={(v) => persist({ signOutCountsCorrect: v })}
          />
          <TriToggle
            label={t("otCase.checklist.items.specimenLabeled")}
            value={checklist.signOutSpecimenLabeled}
            onChange={(v) => persist({ signOutSpecimenLabeled: v })}
          />
          <Toggle
            label={t("otCase.checklist.items.equipmentProblems")}
            checked={checklist.signOutEquipmentProblems}
            onChange={(v) => persist({ signOutEquipmentProblems: v })}
          />
          {checklist.signOutEquipmentProblems && (
            <div className="py-2">
              <input
                type="text"
                className={inputClass}
                placeholder={t("otCase.checklist.equipmentDetails")}
                defaultValue={checklist.signOutEquipmentProblemsDetails || ""}
                onBlur={(e) =>
                  persist({ signOutEquipmentProblemsDetails: e.target.value })
                }
              />
            </div>
          )}
          <Toggle
            label={t("otCase.checklist.items.recoveryConcerns")}
            checked={checklist.signOutRecoveryConcernsDiscussed}
            onChange={(v) => persist({ signOutRecoveryConcernsDiscussed: v })}
          />
        </ChecklistPhase>
      </div>
    </section>
  );
};

const TIMING_FIELDS = [
  { key: "patientEnteredOTTime", required: true },
  { key: "anesthesiaStartTime" },
  { key: "actualStartTime", required: true },
  { key: "actualEndTime", required: true },
  { key: "anesthesiaEndTime" },
  { key: "patientTransferredToRecoveryTime" },
  { key: "otExitTime", required: true },
];

const TimingSection = ({ otCase }) => {
  const t = useT("ot");
  const [updateCase, { isLoading: saving }] = useUpdateOTCaseMutation();
  const [values, setValues] = useState(
    Object.fromEntries(
      TIMING_FIELDS.map((f) => [f.key, toLocalInputValue(otCase[f.key])])
    )
  );

  const [errors, setErrors] = useState({});
  const setField = (key, val) => {
    setValues((prev) => ({ ...prev, [key]: val }));
    if (val) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const recordNow = (key) =>
    setField(key, toLocalInputValue(new Date().toISOString()));

  const handleSave = async (event) => {
    event.preventDefault();
    const nextErrors = Object.fromEntries(
      TIMING_FIELDS.filter((field) => field.required && !values[field.key]).map(
        (field) => [
          field.key,
          t("common.fieldRequired", {
            field: t(`otCase.timing.fields.${field.key}`),
          }),
        ]
      )
    );
    setErrors(nextErrors);
    const firstInvalid = TIMING_FIELDS.find((field) => nextErrors[field.key]);
    if (firstInvalid) {
      event.currentTarget.elements.namedItem(firstInvalid.key)?.focus();
      return;
    }
    const payload = buildUpdatePayload({
      ...otCase,
      ...Object.fromEntries(
        TIMING_FIELDS.map((f) => [
          f.key,
          values[f.key] ? new Date(values[f.key]).toISOString() : null,
        ])
      ),
    });
    try {
      await updateCase(payload).unwrap();
      handleApiSuccess(t("otCase.timing.saved"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  return (
    <section className="mb-6 overflow-hidden rounded-xl border border-blue-100 bg-white shadow-md">
      <header className="flex items-center gap-4 bg-gradient-to-r from-[#214465] via-[#2c5277] to-[#55789b] px-5 py-5 text-white md:px-6">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15">
          <FiClock className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="border-s border-white/40 ps-4 text-lg font-semibold leading-7 md:text-xl">
          {t("otCase.timing.title")}
        </h2>
      </header>
      <form onSubmit={handleSave} noValidate>
        <fieldset
          disabled={saving}
          className="min-w-0 bg-gradient-to-br from-blue-50/40 to-white p-5 md:p-6"
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
            {TIMING_FIELDS.map((f) => (
              <div key={f.key} className="min-w-0">
                <label
                  htmlFor={`timing-${f.key}`}
                  className="mb-2 block text-sm font-medium text-[#214465]"
                >
                  {t(`otCase.timing.fields.${f.key}`)}
                  {f.required && <span className="ms-1 text-red-500">*</span>}
                </label>
                <div className="flex items-start gap-2">
                  <Input
                    id={`timing-${f.key}`}
                    name={f.key}
                    type="datetime-local"
                    className={`min-h-11 min-w-0 border-slate-300 bg-white text-sm text-[#214465] shadow-xs ${
                      errors[f.key] ? "border-red-500" : ""
                    }`}
                    value={values[f.key]}
                    required={Boolean(f.required)}
                    aria-required={Boolean(f.required)}
                    aria-invalid={Boolean(errors[f.key])}
                    aria-describedby={
                      errors[f.key] ? `timing-${f.key}-error` : undefined
                    }
                    onChange={(e) => setField(f.key, e.target.value)}
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="min-h-11 shrink-0 gap-1.5 px-3"
                    onClick={() => recordNow(f.key)}
                  >
                    <FiClock className="h-4 w-4" aria-hidden="true" />
                    {t("otCase.now")}
                  </Button>
                </div>
                {errors[f.key] && (
                  <p
                    id={`timing-${f.key}-error`}
                    role="alert"
                    className="mt-1 text-xs text-red-600"
                  >
                    {errors[f.key]}
                  </p>
                )}
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
            <Button
              type="submit"
              variant="danger"
              disabled={saving}
              className="min-h-11 gap-2 rounded-lg px-5"
            >
              <FiClock className="h-4 w-4" aria-hidden="true" />
              {saving ? t("common.saving") : t("otCase.timing.save")}
            </Button>
          </div>
        </fieldset>
      </form>
    </section>
  );
};

export default function OtCaseDetailPage({ params }) {
  const t = useT("ot");
  const { id } = use(params);
  const router = useRouter();
  const [activeSection, setActiveSection] = useState(SECTIONS[0].id);

  const { data: caseResp, isLoading } = useGetOTCaseByIdQuery(
    { id },
    { skip: !id }
  );
  const otCase = caseResp?.data;
  const currentUser = getCurrentUser();

  if (isLoading || !otCase) {
    return (
      <div className="p-4 md:p-6 mt-18 w-full text-sm text-gray-400">
        {t("common.loading")}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap mb-6">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold flex items-center gap-2">
            <FiFileText className="w-5 h-5" /> {t("otCase.title")}{" "}
            <bdi>{otCase.caseNumber}</bdi>
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {otCase.patientName} — {otCase.procedureName}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/otCases")}
        >
          <GiExitDoor className="w-5 h-5" /> {t("otCase.exit")}
        </Button>
      </div>

      <div className="md:flex md:items-start gap-6">
        <Navigator activeSection={activeSection} onSelect={setActiveSection} />
        <div className="flex-1 min-w-0 mt-4 md:mt-0">
          {activeSection === "summary" && (
            <CaseSummarySection otCase={otCase} />
          )}
          {activeSection === "preop" && (
            <PreOpDiagnosisSection otCase={otCase} />
          )}
          {activeSection === "consent" && <ConsentSection caseId={otCase.id} />}
          {activeSection === "checklist" && (
            <SafetyChecklistSection
              caseId={otCase.id}
              tenantId={otCase.tenantId}
              entityId={otCase.entityId}
            />
          )}
          {activeSection === "timing" && <TimingSection otCase={otCase} />}
          {activeSection === "anesthesia" && (
            <AnesthesiaRecordSection caseId={otCase.id} />
          )}
          {activeSection === "operative" && (
            <OperativeNoteSection caseId={otCase.id} />
          )}
          {activeSection === "intraopvitals" && (
            <IntraOpVitalsSection caseId={otCase.id} />
          )}
          {activeSection === "implants" && (
            <ImplantsConsumablesSection caseId={otCase.id} />
          )}
          {activeSection === "bloodfluid" && (
            <BloodFluidSection caseId={otCase.id} />
          )}
          {activeSection === "complications" && (
            <ComplicationsSection caseId={otCase.id} />
          )}
          {activeSection === "pacu" && <PACUSection caseId={otCase.id} />}
          {activeSection === "admission" && (
            <RequestAdmissionSection otCase={otCase} />
          )}
          {activeSection === "billing" && <BillingSection otCase={otCase} />}
        </div>
      </div>
    </div>
  );
}
