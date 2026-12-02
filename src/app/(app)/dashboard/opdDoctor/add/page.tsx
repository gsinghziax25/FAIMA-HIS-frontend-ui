"use client";
import React, { useState, useMemo, useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import { Trans } from "react-i18next";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { List, Eye } from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
// Icons
import { FaRegCalendarAlt, FaStethoscope, FaBed } from "react-icons/fa";
import { FiArrowRight } from "react-icons/fi";
import { MdOutlineBloodtype } from "react-icons/md";
import { LuScrollText, LuPill } from "react-icons/lu";

// Redux/RTK Query Hooks
import { usePatientByIdQuery } from "@/features/api/patientApi";
import { useGetVisitTimelineByVisitQuery } from "@/features/api/opdMasterApi";
import {
  useCompleteConsultationMutation,
  useGetConsultationTemplatesQuery,
  useSaveConsultationTemplateMutation,
  useGetConsultationsByVisitQuery,
  useCreateConsultationAmendmentMutation,
} from "@/features/api/opdWorkflowApi";
import { useAuth } from "@/hooks/useAuth";
import { openOpdPdf } from "@/utils/opdPdf";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { Button } from "@/components/ui/button";
import DiagnosisTab from "./diagnosisTab";
import PrescriptionsTab from "./prescriptionsTab";
import Investigations from "./investigations";
import FollowUpstab from "./followUpstab";
import { History } from "lucide-react";
import TreatmentPlanTab from "./treatmentPlan";
import ProceduresTab from "./proceduresTab";
import HandoffButton from "./components/HandoffButton";
import RefferalTab from "./refferalTab";
import RequestAdmissionTab from "./requestAdmissionTab";
import PatientEducationTab from "./patientEducationTab";
import PatientProfileCard from "./components/PatientProfileCard";
import VitalSessionCard from "./components/VitalSessionCard";
import AllergyCard from "./components/AllergyCard";
import PageWrapper from "@/components/layout/PageWrapper";
import HistoryTab from "./tabs/History";
import ExaminationTab from "./tabs/ExaminationTabs";
import SafetyAlertDialog, {
  useSafetyAlerts,
} from "@/components/patient/SafetyAlertDialog";
import { AlertButton } from "@/components/patient/components/AlertButton";
import BackButton from "@/components/layout/BackButton";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";
import { useDirection } from "@/context/DirectionContext";
import {
  getMissingConsultationSections,
  type ConsultationDispatch,
} from "./utils/consultationCompletion";

// `value` is the tab id (kept in English: used as the Tabs value and state);
// `labelKey` is the dictionary key (consultAdd.tabs.*) for the displayed label.
const tabs = [
  { value: "History", labelKey: "history", icon: History },
  { value: "Examination", labelKey: "examination", icon: FaStethoscope },
  { value: "Diagnosis", labelKey: "diagnosis", icon: LuScrollText },
  { value: "TreatmentPlan", labelKey: "treatmentPlan", icon: LuScrollText },
  { value: "Procedures", labelKey: "procedures", icon: FaStethoscope },
  {
    value: "Investigations",
    labelKey: "investigations",
    icon: MdOutlineBloodtype,
  },
  { value: "Prescription", labelKey: "prescription", icon: LuPill },
  { value: "Refferal", labelKey: "referral", icon: FaRegCalendarAlt },
  { value: "Admission", labelKey: "admission", icon: FaBed },
  {
    value: "Patient-Education",
    labelKey: "patientEducation",
    icon: LuScrollText,
  },
  { value: "Follow-Up", labelKey: "followUp", icon: FaRegCalendarAlt },
] as const;

// Ambient encounter status — this visit's own status-change history
// (Checked In → ... → Completed). Lives in the header, not in the History
// tab: it's workflow/admin data about this one visit, not the patient's
// clinical history, so it should be glanceable without navigating tabs.
const ENCOUNTER_STAGE_LABELS: Record<string, string> = {
  CHECKED_IN: "Checked In",
  VITALS_RECORDED: "Vitals Recorded",
  TRIAGED: "Triaged",
  ROOMED: "Roomed",
  IN_CONSULTATION: "In Consultation",
  ON_HOLD: "On Hold",
  CONSULTATION_COMPLETED: "Consultation Completed",
  COMPLETED: "Completed",
  LWBS: "Left Without Being Seen",
  LEFT_BEFORE_COMPLETION: "Left Before Completion",
  CANCELLED: "Cancelled",
  ARRIVED: "Arrived",
};

// Date + 12-hour clock in the UI language (Gregorian, Western digits). Keeps the
// original `new Date(x)` local-time semantics.
const formatDateTime = (value: any, lang: string) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })} ${d.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })}`;
};

// SOAP sections: `name` is the local draft key / textarea name, `valueKey` the field
// on the saved consultation row (the plan column is `opdPlan`), `labelKey` and
// `placeholderKey` the dictionary keys under consultAdd.soap.*.
const SOAP_FIELDS = [
  {
    name: "subjective",
    valueKey: "subjective",
    labelKey: "subjective",
    placeholderKey: "subjectivePlaceholder",
  },
  {
    name: "objective",
    valueKey: "objective",
    labelKey: "objective",
    placeholderKey: "objectivePlaceholder",
  },
  {
    name: "assessment",
    valueKey: "assessment",
    labelKey: "assessment",
    placeholderKey: "assessmentPlaceholder",
  },
  {
    name: "plan",
    valueKey: "opdPlan",
    labelKey: "plan",
    placeholderKey: "planPlaceholder",
  },
] as const;

const EMPTY_SOAP = { subjective: "", objective: "", assessment: "", plan: "" };

const isBlankSoap = (n: any) =>
  !n || SOAP_FIELDS.every((f) => !String(n[f.name] ?? "").trim());

// Escape a translated string for use inside an HTML attribute / text node (Swal html).
const escapeHtml = (value: string) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Amendments created before the dedicated amendmentText column stored the correction
// appended to a copy of the plan as "[Amendment <date>]: text" — show only that part.
const amendmentBody = (a: any) => {
  if (a?.amendmentText) return a.amendmentText;
  const legacy: string = a?.opdPlan ?? "";
  const idx = legacy.lastIndexOf("[Amendment ");
  if (idx >= 0) {
    const m = legacy.slice(idx).match(/^\[Amendment [^\]]*\]:\s*([\s\S]*)$/);
    if (m) return m[1];
  }
  return legacy;
};

const consultationTime = (c: any) =>
  new Date(c?.consultationDate ?? c?.signedAt ?? c?.createdOn).getTime() || 0;

const OpdDoctorAdd = () => {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { direction } = useDirection();
  const router = useRouter();
  const dispatch = useDispatch<ConsultationDispatch>();
  const searchParams = useSearchParams();
  const opdAppId = searchParams.get("opdAppId");
  const OpdAppointmentNumber = searchParams.get("AppointmentNumber");
  const opVisitId = searchParams.get("opVisitId");
  const OpdAppointmentId = searchParams.get("OpdAppointmentId");
  const patientId = searchParams.get("patientId");

  const [open, setOpen] = useState(false);
  const { alertCount } = useSafetyAlerts({
    patientId: patientId,
    visitId: opVisitId,
  });
  const hasCriticalAlerts = alertCount > 0;

  const [completeConsultation] = useCompleteConsultationMutation();

  // Consultation (SOAP) templates for the logged-in doctor
  const { user: authUser } = useAuth();
  const doctorUserId =
    authUser?.userData?.user?.id || authUser?.userData?.user?.userId;
  const { data: templatesResponse } = useGetConsultationTemplatesQuery(
    doctorUserId,
    { skip: !doctorUserId }
  );
  const soapTemplates =
    templatesResponse?.data?.templates ?? templatesResponse?.templates ?? [];
  const [saveConsultationTemplate] = useSaveConsultationTemplateMutation();
  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const { data: patientDetails } = usePatientByIdQuery(patientId, {
    skip: !patientId,
  });

  const patient = patientDetails?.data;

  // Ambient encounter status for the header badge — see ENCOUNTER_STAGE_LABELS above.
  const { data: visitTimelineResponse } = useGetVisitTimelineByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const visitTimelineEvents = Array.isArray(visitTimelineResponse)
    ? visitTimelineResponse
    : visitTimelineResponse?.data ?? [];
  const currentStage = visitTimelineEvents[visitTimelineEvents.length - 1];

  // --- LOCAL INTERACTIVE STATE ---
  // Default selected tab is the first tab "Diagnosis"
  const [activeTab, setActiveTab] = useState<
    | "History"
    | "Examination"
    | "Diagnosis"
    | "TreatmentPlan"
    | "Refferal"
    | "Admission"
    | "Prescription"
    | "Investigations"
    | "Follow-Up"
    | "Procedures"
    | "Patient-Education"
  >("History");

  const [quickLinksOpen, setQuickLinksOpen] = useState(false);

  // SOAP State
  const [soapNotes, setSoapNotes] = useState({ ...EMPTY_SOAP });
  // Inline validation message shown above the textareas when signing a blank note.
  const [signError, setSignError] = useState("");

  // The unsigned draft survives navigating away (tabs, AVS preview, back button) for
  // the lifetime of the browser tab: kept per visit in sessionStorage, restored on mount.
  const draftKey = opVisitId ? `opd.soapDraft.${opVisitId}` : null;
  const [loadedDraftKey, setLoadedDraftKey] = useState<string | null>(null);
  const draftReady = Boolean(draftKey && draftKey === loadedDraftKey);

  // ── Note locking: once a consultation for this visit is signed (which
  // happens immediately on completion — see handleSaveConsultation), it's
  // read-only here. Corrections go through Add Amendment instead of editing.
  const {
    currentData: consultationsResponse,
    isFetching: loadingConsultations,
    isError: consultationsFailed,
  } = useGetConsultationsByVisitQuery(opVisitId, { skip: !opVisitId });

  const consultations = Array.isArray(consultationsResponse)
    ? consultationsResponse
    : consultationsResponse?.data ?? [];
  // Latest signed original (non-addendum) note — picked deterministically, not by
  // whatever order the list happens to arrive in.
  const signedConsultation = [...consultations]
    .filter((c: any) => c.isSigned && !c.isAddendum)
    .sort((a: any, b: any) => consultationTime(b) - consultationTime(a))[0];
  const amendments = consultations
    .filter(
      (c: any) =>
        c.isAddendum &&
        (!signedConsultation ||
          c.amendedConsultationId === signedConsultation.id)
    )
    .sort(
      (a: any, b: any) =>
        new Date(a.signedAt ?? a.createdOn).getTime() -
        new Date(b.signedAt ?? b.createdOn).getTime()
    );

  const [createAmendment, { isLoading: savingAmendment }] =
    useCreateConsultationAmendmentMutation();

  // Restore the unsigned draft for this visit (once, after mount: sessionStorage is
  // not available during SSR so reading it in the initial state would mismatch).
  useEffect(() => {
    if (!draftKey) return;
    setSoapNotes({ ...EMPTY_SOAP });
    setSignError("");
    try {
      const stored = sessionStorage.getItem(draftKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSoapNotes({
          subjective: String(parsed?.subjective ?? ""),
          objective: String(parsed?.objective ?? ""),
          assessment: String(parsed?.assessment ?? ""),
          plan: String(parsed?.plan ?? ""),
        });
      }
    } catch {
      // storage unavailable / corrupt draft — start blank
    }
    setLoadedDraftKey(draftKey);
  }, [draftKey]);

  // Persist the draft as it changes; drop it once blank or once the note is signed.
  useEffect(() => {
    if (!draftKey || !draftReady) return;
    try {
      if (signedConsultation || isBlankSoap(soapNotes)) {
        sessionStorage.removeItem(draftKey);
      } else {
        sessionStorage.setItem(draftKey, JSON.stringify(soapNotes));
      }
    } catch {
      // storage unavailable — draft just won't persist
    }
  }, [draftKey, draftReady, soapNotes, signedConsultation]);

  const handleAddAmendment = async () => {
    if (!signedConsultation) return;
    const { value: formValues } = await Swal.fire({
      title: t("consultAdd.amendment.title"),
      html:
        `<p style="margin:0 0 8px;font-size:13px;color:#6b7280;">${escapeHtml(
          t("consultAdd.amendment.explain")
        )}</p>` +
        `<textarea id="amend-text" class="swal2-textarea" placeholder="${escapeHtml(
          t("consultAdd.amendment.placeholder")
        )}" style="height: 140px;"></textarea>` +
        `<input id="amend-reason" class="swal2-input" maxlength="500" placeholder="${escapeHtml(
          t("consultAdd.amendment.reasonPlaceholder")
        )}" />`,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: t("consultAdd.amendment.save"),
      cancelButtonText: t("common.cancel"),
      confirmButtonColor: "#446986",
      preConfirm: () => {
        const text = (
          document.getElementById("amend-text") as HTMLTextAreaElement
        )?.value;
        if (!text?.trim()) {
          Swal.showValidationMessage(t("consultAdd.amendment.required"));
          return false;
        }
        const reason = (
          document.getElementById("amend-reason") as HTMLInputElement
        )?.value;
        return { text: text.trim(), reason: reason?.trim() || undefined };
      },
    });
    if (!formValues) return;

    try {
      // The original signed note is never rewritten: the correction travels in its own
      // fields and the server stamps the signer from the authenticated user.
      await createAmendment({
        id: signedConsultation.id,
        opVisitId,
        amendmentText: formValues.text,
        amendmentReason: formValues.reason,
      }).unwrap();
      handleApiSuccess(t("consultAdd.amendment.recorded"));
    } catch (error) {
      handleApiError(
        error,
        t("consultAdd.amendment.failed"),
        t("consultAdd.amendment.failed")
      );
    }
  };

  // Save Loading State
  const [isSaving, setIsSaving] = useState(false);
  const savingConsultation = useRef(false);

  // --- Dynamic Mappings / Fallbacks matching the user's project file data ---
  const patientName = useMemo(() => {
    if (patient) {
      return `${patient.title ?? ""} ${patient.patientName ?? ""} ${
        patient.patientMiddleName ?? ""
      } ${patient.patientLastName ?? ""}`
        .trim()
        .replace(/\b\w/g, (c) => c.toUpperCase());
    }
    return "";
  }, [patient]);

  // --- HELPERS & HANDLERS ---
  const handleSoapChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setSoapNotes({ ...soapNotes, [e.target.name]: e.target.value });
    if (signError) setSignError("");
  };

  const dischargeParams = new URLSearchParams({ opVisitId: opVisitId ?? "" });
  if (opdAppId) dischargeParams.set("opdAppId", opdAppId);
  const avsUrl = `/dashboard/opdDoctor/add/discharge?${dischargeParams}`;

  // Preview the After Visit Summary without signing the note or discharging: the backend
  // renders the same PDF as the final one, stamped "PREVIEW - NOT FINAL".
  const [previewingAvs, setPreviewingAvs] = useState(false);
  const handlePreviewAvs = async () => {
    if (!opVisitId) return;
    try {
      setPreviewingAvs(true);
      Swal.fire({
        title: t("avsPreview.generating"),
        didOpen: () => Swal.showLoading(),
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      await openOpdPdf(`/api/opd/visit/${opVisitId}/avs-preview`, {
        method: "POST",
        body: {},
      });
      Swal.close();
    } catch (error) {
      Swal.close();
      handleApiError(error, t("avsPreview.failed"), t("avsPreview.failed"));
    } finally {
      setPreviewingAvs(false);
    }
  };

  // Apply a saved SOAP template into the note fields
  const handleApplyTemplate = (templateId: string) => {
    setSelectedTemplateId(templateId);
    if (!templateId) return;
    const template = soapTemplates.find(
      (tpl: any) => String(tpl.templateId) === templateId
    );
    if (!template) return;
    setSoapNotes({
      subjective: template.subjectiveTemplate || "",
      objective: template.objectiveTemplate || "",
      assessment: template.assessmentTemplate || "",
      plan: template.planTemplate || "",
    });
  };

  // Save the current SOAP fields as a reusable template
  const handleSaveAsTemplate = async () => {
    const { value: templateName, isConfirmed } = await Swal.fire({
      title: t("consultAdd.template.saveTitle"),
      input: "text",
      inputLabel: t("consultAdd.template.nameLabel"),
      inputPlaceholder: t("consultAdd.template.namePlaceholder"),
      showCancelButton: true,
      confirmButtonText: t("common.save"),
      cancelButtonText: t("common.cancel"),
      confirmButtonColor: "#446986",
      inputValidator: (value) =>
        !value?.trim() ? t("consultAdd.template.nameRequired") : null,
    });
    if (!isConfirmed || !templateName?.trim()) return;
    try {
      await saveConsultationTemplate({
        templateName: templateName.trim(),
        providerId: doctorUserId,
        subjectiveTemplate: soapNotes.subjective,
        objectiveTemplate: soapNotes.objective,
        assessmentTemplate: soapNotes.assessment,
        planTemplate: soapNotes.plan,
      }).unwrap();
      handleApiSuccess(t("consultAdd.template.saved"));
    } catch (error) {
      handleApiError(
        error,
        t("consultAdd.template.failed"),
        t("consultAdd.template.failed")
      );
    }
  };

  const handleSaveConsultation = async () => {
    if (savingConsultation.current || !draftReady || loadingConsultations)
      return;
    if (!opVisitId || !patientId || !doctorUserId || consultationsFailed) {
      setSignError(t("consultAdd.completion.verifyFailed"));
      return;
    }
    const hasSoap = signedConsultation
      ? SOAP_FIELDS.some(({ valueKey }) =>
          String(signedConsultation[valueKey] ?? "").trim()
        )
      : !isBlankSoap(soapNotes);
    if (!hasSoap) {
      setSignError(t("consultAdd.soap.blankError"));
      return;
    }

    savingConsultation.current = true;
    setIsSaving(true);
    setSignError("");
    try {
      let missing;
      try {
        missing = await getMissingConsultationSections(
          dispatch,
          opVisitId,
          patientId
        );
      } catch {
        setSignError(t("consultAdd.completion.verifyFailed"));
        return;
      }
      if (missing.length) {
        setSignError(
          t("consultAdd.completion.missing", {
            sections: missing.map((key) => t(key)).join(", "),
          })
        );
        return;
      }
      if (signedConsultation) {
        router.push(avsUrl);
        return;
      }

      const result = await completeConsultation({
        opVisitId,
        subjective: soapNotes.subjective,
        objective: soapNotes.objective,
        assessment: soapNotes.assessment,
        plan: soapNotes.plan,
        prescribedBy: doctorUserId,
      }).unwrap();
      if (result?.success === false || Number(result?.status) >= 400)
        throw result;
      if (draftKey) {
        try {
          sessionStorage.removeItem(draftKey);
        } catch {
          // ignore
        }
      }
      router.push(avsUrl);
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: t("consultAdd.saveFailed.title"),
        text: t("consultAdd.saveFailed.text"),
        confirmButtonText: t("common.confirm"),
        confirmButtonColor: "#446986",
      });
    } finally {
      savingConsultation.current = false;
      setIsSaving(false);
    }
  };

  return (
    <PageWrapper>
      {/* Top Navigation & Breadcrumbs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
        <div className="flex items-center gap-3">
          <BackButton />

          <div className="flex flex-col">
            <span className="text-xs font-medium uppercase tracking-wide text-gray-500 rtl:tracking-normal">
              {t("consultAdd.header.opdAppointment")}
            </span>

            <div className="flex items-center gap-2">
              <span className="text-lg font-semibold text-primary">
                <bdi>{OpdAppointmentNumber}</bdi>
              </span>

              <span className="text-gray-300">•</span>

              <h1 className="text-xl font-semibold text-primary">
                {patientName}
              </h1>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <AlertButton
            alertCount={alertCount}
            hasCriticalAlerts={hasCriticalAlerts}
            onClick={() => setOpen(true)}
          />
          {currentStage && (
            <span
              className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 shadow-sm"
              title={
                currentStage.startTime
                  ? formatDateTime(currentStage.startTime, lang)
                  : undefined
              }
            >
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
              {t(`consultAdd.stage.${keySlug(currentStage.stage)}`, {
                defaultValue:
                  ENCOUNTER_STAGE_LABELS[currentStage.stage] ||
                  currentStage.stage,
              })}
            </span>
          )}

          <HandoffButton opVisitId={opVisitId} doctorUserId={doctorUserId} />

          <Button
            type="button"
            variant="outline"
            onClick={handlePreviewAvs}
            disabled={previewingAvs || !opVisitId}
            className="flex items-center gap-2"
            title={t("avsPreview.buttonTitle")}
          >
            <Eye size={16} />
            {t("avsPreview.button")}
          </Button>

          <Button
            type="button"
            variant="danger"
            onClick={handleSaveConsultation}
            disabled={isSaving || loadingConsultations || !draftReady}
            className="flex items-center gap-2"
            title={
              signedConsultation
                ? t("consultAdd.header.alreadySignedTitle")
                : undefined
            }
          >
            {isSaving ? (
              t("common.saving")
            ) : signedConsultation ? (
              <>
                {t("consultAdd.header.continueToAvs")}
                <FiArrowRight size={18} className="rtl:rotate-180" />
              </>
            ) : (
              <>
                {t("consultAdd.header.nextConsultation")}
                <FiArrowRight size={18} className="rtl:rotate-180" />
              </>
            )}
          </Button>
        </div>
      </div>

      {/* <SafetyAlertBanner
        patientId={patientidBydoctorStation}
        visitId={opVisitIdBydoctorStation}
        excludeTypes={["Allergy"]}
      /> */}

      <SafetyAlertDialog
        patientId={patientId}
        visitId={opVisitId}
        open={open}
        onOpenChange={setOpen}
      />

      <div className="grid grid-cols-12 gap-4 items-start h-[calc(100vh-180px)]">
        {/* LEFT SIDEBAR */}
        <div className="col-span-3 h-full overflow-y-auto self-start pb-5">
          <PatientProfileCard patientId={patientId} />
          <div className="mt-2">
            <VitalSessionCard
              opVisitId={opVisitId}
              patientId={patientId}
              editable
            />
          </div>

          <div className="mt-2">
            <AllergyCard patientId={patientId} opVisitId={opVisitId} editable />
          </div>
        </div>

        {/* RIGHT MAIN PANEL (SOAP & CLINICAL ACTIONS) */}
        <div className="space-y-2 col-span-9 h-full overflow-y-auto">
          {/* 1. SOAP Notes Panel */}
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white ">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 md:px-6">
              <h2 className="text-xl font-bold text-primary">
                {t("consultAdd.soap.title")}
              </h2>
              <div className="flex items-center gap-2">
                {soapTemplates.length > 0 && (
                  <select
                    value={selectedTemplateId}
                    onChange={(e) => handleApplyTemplate(e.target.value)}
                    disabled={!!signedConsultation}
                    className="h-8 rounded-lg border border-gray-200 bg-gray-50 px-2 text-xs text-gray-700 outline-none focus:border-gray-300 disabled:cursor-not-allowed disabled:opacity-50"
                    title={
                      signedConsultation
                        ? t("consultAdd.soap.lockedTitle")
                        : t("consultAdd.soap.applyTemplateTitle")
                    }
                  >
                    <option value="">
                      {t("consultAdd.soap.applyTemplate")}
                    </option>
                    {soapTemplates.map((tpl: any) => (
                      <option
                        key={tpl.templateId}
                        value={String(tpl.templateId)}
                      >
                        {tpl.templateName}
                      </option>
                    ))}
                  </select>
                )}
                <button
                  type="button"
                  onClick={handleSaveAsTemplate}
                  disabled={!!signedConsultation}
                  title={
                    signedConsultation
                      ? t("consultAdd.soap.lockedTitle")
                      : undefined
                  }
                  className="h-8 rounded-lg border border-[#446986] bg-[#edf3f7] px-3 text-xs font-semibold text-[#446986] transition hover:bg-[#dce8f0] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t("consultAdd.soap.saveAsTemplate")}
                </button>
              </div>
            </div>

            {signedConsultation && (
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-green-100 bg-green-50 px-5 py-3 md:px-6">
                <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-green-700">
                  {signedConsultation.signedByName?.trim() ? (
                    <Trans
                      t={t}
                      i18nKey={
                        signedConsultation.signedAt
                          ? "consultAdd.soap.signedByOn"
                          : "consultAdd.soap.signedBy"
                      }
                      values={{
                        name: signedConsultation.signedByName.trim(),
                        date: formatDateTime(signedConsultation.signedAt, lang),
                      }}
                      components={{ n: <bdi />, d: <bdi /> }}
                    />
                  ) : signedConsultation.signedAt ? (
                    <Trans
                      t={t}
                      i18nKey="consultAdd.soap.signedOn"
                      values={{
                        date: formatDateTime(signedConsultation.signedAt, lang),
                      }}
                      components={{ d: <bdi /> }}
                    />
                  ) : (
                    t("consultAdd.soap.signed")
                  )}
                  {amendments.length > 0 && (
                    <span className="rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      {t("consultAdd.soap.amendedBadge")}
                    </span>
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleAddAmendment}
                  disabled={savingAmendment}
                  className="h-8 rounded-lg border border-[#446986] bg-white px-3 text-xs font-semibold text-[#446986] transition hover:bg-[#edf3f7]"
                >
                  {savingAmendment
                    ? t("common.saving")
                    : t("consultAdd.soap.addAmendment")}
                </button>
              </div>
            )}

            {signError && (
              <p
                role="alert"
                className="mx-5 mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 md:mx-6"
              >
                {signError}
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 px-5 py-4 md:grid-cols-2 md:px-6">
              {SOAP_FIELDS.map((f) => {
                const savedValue = String(
                  signedConsultation?.[f.valueKey] ?? ""
                );
                return (
                  <label key={f.name} className="space-y-2">
                    <span className="block text-md font-medium text-gray-600">
                      {t(`consultAdd.soap.${f.labelKey}`)}
                    </span>
                    {!signedConsultation ? (
                      <textarea
                        name={f.name}
                        value={soapNotes[f.name]}
                        onChange={handleSoapChange}
                        rows={3}
                        placeholder={t(`consultAdd.soap.${f.placeholderKey}`)}
                        className="min-h-[84px] w-full rounded-lg border border-gray-200 bg-white p-3 text-[14px] text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10"
                      />
                    ) : savedValue.trim() ? (
                      // Signed: the saved clinical content, read-only, never a placeholder.
                      <textarea
                        name={f.name}
                        value={savedValue}
                        readOnly
                        disabled
                        rows={Math.min(
                          14,
                          Math.max(3, savedValue.split("\n").length + 1)
                        )}
                        className="min-h-[84px] w-full cursor-default rounded-lg border border-gray-200 bg-gray-50 p-3 text-[14px] text-gray-700 opacity-100 outline-none"
                      />
                    ) : (
                      <div className="min-h-[84px] w-full rounded-lg border border-dashed border-gray-200 bg-gray-50 p-3 text-[14px] italic text-gray-400">
                        {t("consultAdd.soap.notDocumented")}
                      </div>
                    )}
                  </label>
                );
              })}
            </div>

            {amendments.length > 0 && (
              <div className="space-y-3 border-t border-gray-100 px-5 py-4 md:px-6">
                <h3 className="text-sm font-semibold text-gray-700">
                  {t("consultAdd.soap.amendments")}
                </h3>
                {amendments.map((a: any) => (
                  <div
                    key={a.id}
                    className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-gray-700"
                  >
                    <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-medium text-amber-700">
                      <span className="rounded-full border border-amber-300 bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        {t("consultAdd.amendment.badge")}
                      </span>
                      {(a.signedByName || a.authoredByName)?.trim() && (
                        <bdi>{(a.signedByName || a.authoredByName).trim()}</bdi>
                      )}
                      {(a.signedAt ?? a.createdOn) && (
                        <bdi>
                          {formatDateTime(a.signedAt ?? a.createdOn, lang)}
                        </bdi>
                      )}
                    </div>
                    {a.amendmentReason && (
                      <p className="mb-1 text-xs text-gray-500">
                        {t("consultAdd.amendment.reason", {
                          reason: a.amendmentReason,
                        })}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap">{amendmentBody(a)}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 2. Clinical Tabs Card */}
          <div className="overflow-hidden rounded-xl border border-gray-100 bg-white p-2 md:p-2">
            <Tabs
              className=""
              dir={direction}
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as typeof activeTab)}
            >
              <TabsList className="">
                {tabs.map(({ value, labelKey, icon: Icon }) => (
                  <TabsTrigger
                    key={value}
                    value={value}
                    className="flex items-center gap-2"
                  >
                    <Icon className="w-4 h-4" />
                    {t(`consultAdd.tabs.${labelKey}`)}
                  </TabsTrigger>
                ))}
              </TabsList>

              <div className="pt-5">
                <TabsContent className="" value="History">
                  <HistoryTab opVisitId={opVisitId} patientId={patientId} />
                </TabsContent>
                <TabsContent className="" value="Examination">
                  <ExaminationTab opVisitId={opVisitId} />
                </TabsContent>
                <TabsContent className="" value="Investigations">
                  <Investigations opVisitId={opVisitId} patientId={patientId} />
                </TabsContent>
                <TabsContent className="" value="Diagnosis">
                  <DiagnosisTab opVisitId={opVisitId} patientId={patientId} />
                </TabsContent>
                <TabsContent className="" value="Procedures">
                  <ProceduresTab opVisitId={opVisitId} patientId={patientId} />
                </TabsContent>
                <TabsContent className="" value="TreatmentPlan">
                  <TreatmentPlanTab
                    opVisitId={opVisitId}
                    patientId={patientId}
                  />
                </TabsContent>
                <TabsContent className="" value="Prescription">
                  <PrescriptionsTab
                    opVisitId={opVisitId}
                    patientId={patientId}
                  />
                </TabsContent>
                <TabsContent className="" value="Follow-Up">
                  <FollowUpstab opVisitId={opVisitId} />
                </TabsContent>
                <TabsContent className="" value="Refferal">
                  <RefferalTab opVisitId={opVisitId} />
                </TabsContent>
                <TabsContent className="" value="Admission">
                  <RequestAdmissionTab
                    opVisitId={opVisitId}
                    doctorUserId={doctorUserId}
                  />
                </TabsContent>
                <TabsContent className="" value="Patient-Education">
                  <PatientEducationTab opVisitId={opVisitId} />
                </TabsContent>
              </div>
            </Tabs>
          </div>

          {/* quick actions */}
          <Popover open={quickLinksOpen} onOpenChange={setQuickLinksOpen}>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="fixed bottom-6 end-6 z-50 flex h-12 w-12 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition hover:bg-red-500 focus:outline-none cursor-pointer"
                title={t("consultAdd.quickLinks.title")}
              >
                <List className="w-5 h-5" />
              </button>
            </PopoverTrigger>
            <PopoverContent align="end" side="top" className="w-64 p-2">
              <div className="flex flex-col gap-1 overflow-y-auto">
                {tabs.map(({ value, labelKey, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => {
                      setActiveTab(value as typeof activeTab);
                      setQuickLinksOpen(false);
                    }}
                    className={`flex items-center gap-2 rounded-md px-3 py-2 text-start text-sm font-medium transition cursor-pointer ${
                      activeTab === value
                        ? "bg-[#edf3f7] text-[#446986]"
                        : "text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {t(`consultAdd.tabs.${labelKey}`)}
                  </button>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </PageWrapper>
  );
};

export default OpdDoctorAdd;
