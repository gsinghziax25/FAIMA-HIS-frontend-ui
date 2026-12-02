"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import {
  useCompletedAppointmentMutation,
  useGetOPDListDiagnosisQuery,
  useGetOPDListFollowupQuery,
  useGetOPDListPrescriptionQuery,
  useGetProceduresByVisitQuery,
} from "@/features/api/opdMasterApi";
import { useRouter, useSearchParams } from "next/navigation";
import { Fragment, useMemo, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";
import { GoArrowLeft } from "react-icons/go";
import { Eye } from "lucide-react";
import {
  useDischargePostMutation,
  useGetVisitSummaryQuery,
  useGetReferralsByVisitQuery,
  useGetPatientEducationByVisitQuery,
  useGetChiefComplaintsByVisitQuery,
  useGetVitalSessionByOPVisitIdQuery,
  useGetPatientAllergiesQuery,
} from "@/features/api/opdWorkflowApi";
import { useGetOrdersByVisitQuery } from "@/features/api/labWorkflowApi";
import { useGetAdmissionRequestsByVisitQuery } from "@/features/api/ipdApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { openOpdPdf } from "@/utils/opdPdf";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";
import {
  getMissingConsultationSections,
  type ConsultationDispatch,
} from "../utils/consultationCompletion";

// A visit-closing document has one job: read top to bottom like the printed
// handout the patient actually walks out with (Epic's After Visit Summary /
// Oracle Health's Patient Discharge Handout). Both compile the same fixed
// clinical order from the chart — reason for visit, diagnoses, vitals,
// procedures, results, medications, allergies, referrals/orders,
// instructions, follow-up, sign-off — as one continuous sectioned document,
// not a grid of dashboard cards. This mirrors that order exactly, and the
// backend PDF (the literal "final print") follows the same section order so
// what the doctor reviews here matches what prints.
const OPEN_STATUSES = new Set([
  "Pending",
  "Ordered",
  "Planned",
  "Active",
  "Scheduled",
  "SampleCollected",
  "InProgress",
  "Received",
  "Processing",
  "ResultEntered",
]);

type DocRowData = {
  id: string;
  primary: string;
  secondary?: string | null;
  status?: string | null;
};

// Enum-like values that come from the API (statuses, severities, priorities,
// diagnosis types) are shown through discharge.enum.* with the raw value as fallback.
// `OPEN_STATUSES` above is compared against the raw English value, never the label.
function DocSection({
  label,
  rows,
  emptyText,
}: {
  label: string;
  rows: DocRowData[];
  emptyText?: string;
}) {
  const t = useT("opd");
  if (rows.length === 0 && !emptyText) return null;

  return (
    <section className="border-b border-gray-100 py-4 first:pt-0 last:border-0 last:pb-0">
      <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-gray-500 rtl:tracking-normal">
        {label}
      </h3>
      {rows.length === 0 ? (
        <p className="text-sm text-gray-400">{emptyText}</p>
      ) : (
        <div className="space-y-1.5">
          {rows.map((row) => (
            <div
              key={row.id}
              className="flex items-baseline justify-between gap-3 text-sm"
            >
              <p className="text-gray-800">
                <bdi>{row.primary}</bdi>
                {row.secondary && (
                  <span className="text-gray-500">
                    {" "}
                    — <bdi>{row.secondary}</bdi>
                  </span>
                )}
              </p>
              {row.status && (
                <span
                  className={`shrink-0 text-xs font-medium ${
                    OPEN_STATUSES.has(row.status)
                      ? "text-amber-700"
                      : "text-gray-400"
                  }`}
                >
                  {t(`discharge.enum.${keySlug(row.status)}`, {
                    defaultValue: row.status,
                  })}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Discharge() {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  // Translate an API enum value (status, severity, priority...) — falls back to the raw value.
  const enumLabel = (value: any) =>
    value
      ? t(`discharge.enum.${keySlug(value)}`, { defaultValue: String(value) })
      : value;
  const fmtDate = (value: any) =>
    new Date(value).toLocaleDateString(dateLocale(lang), {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  const [dischargePost, { isLoading: isUpdating }] = useDischargePostMutation();
  const [completeAppointment] = useCompletedAppointmentMutation();
  const { user } = useAuth();
  const userData = user?.userData?.user?.userName;
  const router = useRouter();
  const dispatch = useDispatch<ConsultationDispatch>();
  const checkingDischarge = useRef(false);
  const [validatingDischarge, setValidatingDischarge] = useState(false);
  const [dischargeError, setDischargeError] = useState("");
  const [dischargedVisitId, setDischargedVisitId] = useState<string | null>(
    null
  );

  const searchParams = useSearchParams();

  const opVisitId = searchParams.get("opVisitId");
  const appointmentId =
    searchParams.get("opdAppId") || searchParams.get("opdAppointmentId");
  const dischargeSaved = Boolean(opVisitId && dischargedVisitId === opVisitId);

  const [generalInstructions, setGeneralInstructions] = useState("");
  const [dietRecommendations, setDietRecommendations] = useState("");
  const [activityRestrictions, setActivityRestrictions] = useState("");
  const [warningSignsText, setWarningSignsText] = useState("");
  const [whenToSeekHelpText, setWhenToSeekHelpText] = useState("");
  const [dischargeDisposition, setDischargeDisposition] = useState("Routine");
  const [patientAcknowledged, setPatientAcknowledged] = useState(false);
  const [providerSignature, setProviderSignature] = useState<File | null>(null);

  // Visit summary (patient, visit number, token) from the workflow API
  const { currentData: visitSummaryResponse } = useGetVisitSummaryQuery(
    opVisitId,
    {
      skip: !opVisitId,
    }
  );
  const summary = visitSummaryResponse?.data ?? visitSummaryResponse ?? {};
  const patientId = summary?.patient?.patientId;

  const handleConfirmDischarge = async () => {
    if (checkingDischarge.current || isUpdating) return;
    const dischargedBy =
      user?.userData?.user?.id || user?.userData?.user?.userId;

    if (!dischargedBy) {
      handleApiError(t("discharge.errors.noDoctor"));
      return;
    }

    if (!opVisitId || !patientId) {
      setDischargeError(t("consultAdd.completion.verifyFailed"));
      return;
    }

    checkingDischarge.current = true;
    setValidatingDischarge(true);
    setDischargeError("");
    try {
      if (!dischargeSaved) {
        let missing;
        try {
          missing = await getMissingConsultationSections(
            dispatch,
            opVisitId,
            patientId,
            true
          );
        } catch {
          setDischargeError(t("consultAdd.completion.verifyFailed"));
          return;
        }
        if (missing.length) {
          setDischargeError(
            t("consultAdd.completion.missing", {
              sections: missing.map((key) => t(key)).join(", "),
            })
          );
          return;
        }

        const formData = new FormData();
        formData.append("OPVisitId", opVisitId ?? "");
        formData.append("DischargedBy", dischargedBy);
        formData.append("GeneralInstructions", generalInstructions);
        formData.append("DietInstructions", dietRecommendations);
        formData.append("ActivityRestrictions", activityRestrictions);
        formData.append("WarningSigns", warningSignsText);
        formData.append("WhenToSeekHelp", whenToSeekHelpText);
        formData.append("DischargeDisposition", dischargeDisposition);
        formData.append("PatientAcknowledged", String(patientAcknowledged));
        if (providerSignature) {
          formData.append("ProviderSignature", providerSignature);
        }

        const discharge = await dischargePost(formData).unwrap();
        if (discharge?.success === false) throw discharge;
        setDischargedVisitId(opVisitId);
      }

      if (
        appointmentId &&
        appointmentId !== "null" &&
        appointmentId !== "undefined"
      ) {
        try {
          const completion = await completeAppointment(appointmentId).unwrap();
          if (completion?.success === false) throw completion;
        } catch (error) {
          setDischargeError(t("discharge.errors.appointmentCompletion"));
          handleApiError(error);
          return;
        }
      }
      handleApiSuccess(t("discharge.confirmed"));
      router.push("/dashboard/opdDoctor");
    } catch (error) {
      handleApiError(error);
    } finally {
      checkingDischarge.current = false;
      setValidatingDischarge(false);
    }
  };

  const handlePrint = async () => {
    if (!opVisitId) return;
    try {
      Swal.fire({
        title: t("discharge.generatingPdf"),
        didOpen: () => Swal.showLoading(),
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      await openOpdPdf(`/api/opd/visit/${opVisitId}/discharge-pdf`);
      Swal.close();
    } catch (error) {
      Swal.close();
      handleApiError(
        error,
        t("discharge.errors.pdfFailed"),
        t("discharge.errors.pdfFailed")
      );
    }
  };

  // Preview the After Visit Summary with the instruction fields as currently typed
  // (not yet saved): the backend renders the same PDF as the final print, stamped
  // "PREVIEW - NOT FINAL". Nothing is finalized — Confirm Discharge stays the release step.
  const [previewing, setPreviewing] = useState(false);
  const handlePreviewAvs = async () => {
    if (!opVisitId) return;
    try {
      setPreviewing(true);
      Swal.fire({
        title: t("avsPreview.generating"),
        didOpen: () => Swal.showLoading(),
        allowOutsideClick: false,
        showConfirmButton: false,
      });
      await openOpdPdf(`/api/opd/visit/${opVisitId}/avs-preview`, {
        method: "POST",
        body: {
          generalInstructions,
          dietInstructions: dietRecommendations,
          activityRestrictions,
          warningSigns: warningSignsText,
          whenToSeekHelp: whenToSeekHelpText,
          dischargeDisposition,
        },
      });
      Swal.close();
    } catch (error) {
      Swal.close();
      handleApiError(error, t("avsPreview.failed"), t("avsPreview.failed"));
    } finally {
      setPreviewing(false);
    }
  };

  const handleCancel = () => {
    router.push("/dashboard/opdDoctor");
  };

  // 1. Reason for Visit
  const { data: chiefComplaintsResponse } = useGetChiefComplaintsByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const reasonRows: DocRowData[] = useMemo(() => {
    const source = Array.isArray(chiefComplaintsResponse)
      ? chiefComplaintsResponse
      : chiefComplaintsResponse?.data ?? [];
    return source
      .filter(
        (c: any) => c?.complaintInfo?.complaintText || c?.complaintInfo?.name
      )
      .map((c: any) => ({
        id: c.id,
        primary: c.complaintInfo?.complaintText || c.complaintInfo?.name,
        secondary: [c.duration, c.onsetType].filter(Boolean).join(", ") || null,
      }));
  }, [chiefComplaintsResponse]);

  // 2. Diagnoses — the real name/ICD code live under `diagnosisMaster`, not
  // `diagnosisType` (which is only "Primary"/"Secondary"/etc).
  const { data: diagnosisSavedList } = useGetOPDListDiagnosisQuery(
    { opVisitId },
    { skip: !opVisitId }
  );
  const diagnosisRows: DocRowData[] = useMemo(
    () =>
      (diagnosisSavedList || [])
        .filter((item: any) => item?.diagnosisMaster?.name)
        .map((item: any) => ({
          id: item.id,
          primary: [item.diagnosisMaster?.name, item.diagnosisMaster?.icdCode]
            .filter(Boolean)
            .join(" — "),
          secondary: item.isPrimary
            ? t("discharge.enum.primary")
            : enumLabel(item.diagnosisType),
          status: item.clinicalStatus,
        })),
    [diagnosisSavedList, t]
  );

  // 3. Vital Signs
  const { data: vitalSessionResponse } = useGetVitalSessionByOPVisitIdQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const vitalRows: DocRowData[] = useMemo(() => {
    const session = vitalSessionResponse?.[0];
    return (session?.vitalValues || []).map((v: any) => ({
      id: v.id,
      primary: v.vitalType?.name || t("discharge.fallback.vital"),
      secondary: `${v.value}${v.unit ? ` ${v.unit}` : ""}`,
      status: v.isAbnormal ? "Abnormal" : null,
    }));
  }, [vitalSessionResponse, t]);

  // 4. Procedures Performed
  const { data: proceduresList } = useGetProceduresByVisitQuery(opVisitId, {
    skip: !opVisitId,
  });
  const procedureRows: DocRowData[] = (
    (Array.isArray(proceduresList) ? proceduresList : proceduresList?.data) ||
    []
  ).map((p: any) => ({
    id: p.id,
    primary: p.procedureName,
    secondary: p.diagnosisName || null,
    status: p.status || "Ordered",
  }));

  // 5. Results / Investigations
  const { data: labOrdersResponse } = useGetOrdersByVisitQuery(opVisitId, {
    skip: !opVisitId,
  });
  const investigationRows: DocRowData[] = useMemo(() => {
    const items =
      labOrdersResponse?.data?.items ?? labOrdersResponse?.items ?? [];
    return items
      .filter((item: any) => item?.testName)
      .map((item: any) => ({
        id: item.orderItemId,
        primary: item.testName,
        secondary: item.priority
          ? t("discharge.priority", { value: enumLabel(item.priority) })
          : null,
        status: item.status || "Ordered",
      }));
  }, [labOrdersResponse, t]);

  // 6. Medications
  const { data: prescriptionSavedList } = useGetOPDListPrescriptionQuery(
    { opVisitId },
    { skip: !opVisitId }
  );
  const medicineRows: DocRowData[] = useMemo(() => {
    const source = Array.isArray(prescriptionSavedList)
      ? prescriptionSavedList
      : prescriptionSavedList?.data ?? [];
    const seen = new Set<string>();
    const rows: DocRowData[] = [];
    source
      .flatMap((item: any) => item?.prescriptionItems ?? [])
      .forEach((item: any) => {
        const key = `${item?.medicineName}-${item?.dosage}`;
        if (!item?.medicineName || seen.has(key)) return;
        seen.add(key);
        rows.push({
          id: item.id || key,
          primary: item.medicineName,
          secondary: item.dosage || null,
        });
      });
    return rows;
  }, [prescriptionSavedList]);

  // 7. Allergies
  const { data: allergiesResponse } = useGetPatientAllergiesQuery(patientId, {
    skip: !patientId,
  });
  const allergyRows: DocRowData[] = useMemo(
    () =>
      (allergiesResponse?.data?.allergies || []).map((a: any) => ({
        id: a.id,
        primary: a.allergen,
        secondary: a.reaction,
        status: a.severity,
      })),
    [allergiesResponse]
  );

  // 8. Referrals (order)
  const { data: referralsList } = useGetReferralsByVisitQuery(opVisitId, {
    skip: !opVisitId,
  });
  const referralRows: DocRowData[] = (
    (Array.isArray(referralsList) ? referralsList : referralsList?.data) || []
  ).map((r: any) => ({
    id: r.id,
    primary: r.referralType || t("discharge.fallback.referral"),
    secondary: r.reason,
    status: r.status || "Pending",
  }));

  // 8b. Admission Requests (order)
  const { data: admissionRequestsList } = useGetAdmissionRequestsByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const admissionRequestRows: DocRowData[] = (
    (Array.isArray(admissionRequestsList)
      ? admissionRequestsList
      : admissionRequestsList?.data) || []
  ).map((a: any) => ({
    id: a.id,
    primary: a.admittingDiagnosis || t("discharge.fallback.admissionRequested"),
    secondary: a.priority
      ? t("discharge.priority", { value: enumLabel(a.priority) })
      : null,
    status: a.status || "Pending",
  }));

  // 9. Patient Education (folds into "Your Instructions")
  const { data: patientEducationList } = useGetPatientEducationByVisitQuery(
    opVisitId,
    { skip: !opVisitId }
  );
  const patientEducationRows: DocRowData[] = (
    (Array.isArray(patientEducationList)
      ? patientEducationList
      : patientEducationList?.data) || []
  )
    .filter((e: any) => e?.topic)
    .map((e: any) => ({
      id: e.id,
      primary: e.materialTitle || e.topic,
      secondary: e.notes || null,
    }));

  // 10. Follow-Up
  const { data: followUpSavedList } = useGetOPDListFollowupQuery(
    { opVisitId },
    { skip: !opVisitId }
  );
  const followUpRows: DocRowData[] = useMemo(
    () =>
      (followUpSavedList || []).map((item: any) => {
        const date = item.followUpDate ? new Date(item.followUpDate) : null;
        return {
          id: item.id,
          primary: date
            ? fmtDate(date) +
              " | " +
              date.toLocaleTimeString(timeLocale(lang), {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
              })
            : t("discharge.fallback.followUp"),
          secondary: item.method,
          status: item.status || "Scheduled",
        };
      }),
    [followUpSavedList, t, lang]
  );

  return (
    <div className="bg-(--main-bg) mt-18 min-h-[calc(100vh-72px)] w-full p-4 pt-4 md:min-h-[calc(100vh-73px)] md:p-6">
      <button
        onClick={() => router.back()}
        className="group flex items-center gap-2 text-sm text-gray-600 hover:text-[#ED1B24] font-medium transition-all"
      >
        <GoArrowLeft className="transition-transform group-hover:-translate-x-1 w-5 h-5 rtl:rotate-180 rtl:group-hover:translate-x-1" />
        {t("common.back")}
      </button>
      <div className="w-full">
        <div className="mb-4 mt-5">
          <h1 className="text-3xl font-bold leading-tight text-[#162B40]">
            {t("discharge.title")}
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            {[
              summary?.patient?.name,
              summary?.visit?.visitNumber,
              summary?.queue?.tokenNumber
                ? t("discharge.token", { value: summary.queue.tokenNumber })
                : null,
              userData ? t("discharge.doctorName", { name: userData }) : null,
            ]
              .filter(Boolean)
              .map((part, i) => (
                <Fragment key={i}>
                  {i > 0 && " | "}
                  <bdi>{part}</bdi>
                </Fragment>
              ))}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[420px_1fr]">
          <aside className="rounded-lg bg-white shadow-sm">
            <div className="border-b border-gray-200 px-6 py-5">
              <h2 className="text-xl font-bold text-black">
                {t("discharge.afterVisitSummary")}
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                {[
                  summary?.patient?.name &&
                    `${summary.patient.name}${
                      summary.patient.age ? `, ${summary.patient.age}` : ""
                    }${
                      summary.patient.gender ? ` ${summary.patient.gender}` : ""
                    }`,
                  summary?.visit?.visitNumber,
                  summary?.visit?.visitDate
                    ? fmtDate(summary.visit.visitDate)
                    : null,
                ]
                  .filter(Boolean)
                  .map((part, i) => (
                    <Fragment key={i}>
                      {i > 0 && " · "}
                      <bdi>{part}</bdi>
                    </Fragment>
                  ))}
              </p>
            </div>

            <div className="px-6 py-2">
              <DocSection
                label={t("discharge.sections.reason")}
                rows={reasonRows}
                emptyText={t("discharge.empty.notDocumented")}
              />
              <DocSection
                label={t("discharge.sections.diagnoses")}
                rows={diagnosisRows}
                emptyText={t("discharge.empty.noneRecorded")}
              />
              <DocSection
                label={t("discharge.sections.vitals")}
                rows={vitalRows}
                emptyText={t("discharge.empty.notRecorded")}
              />
              <DocSection
                label={t("discharge.sections.procedures")}
                rows={procedureRows}
              />
              <DocSection
                label={t("discharge.sections.results")}
                rows={investigationRows}
              />
              <DocSection
                label={t("discharge.sections.medications")}
                rows={medicineRows}
                emptyText={t("discharge.empty.nonePrescribed")}
              />
              <DocSection
                label={t("discharge.sections.allergies")}
                rows={allergyRows}
                emptyText={t("discharge.empty.noAllergies")}
              />
              <DocSection
                label={t("discharge.sections.referrals")}
                rows={referralRows}
              />
              <DocSection
                label={t("discharge.sections.admissionRequests")}
                rows={admissionRequestRows}
              />
              <DocSection
                label={t("discharge.sections.patientEducation")}
                rows={patientEducationRows}
              />
              <DocSection
                label={t("discharge.sections.followUp")}
                rows={followUpRows}
                emptyText={t("discharge.empty.noFollowUp")}
              />

              <section className="py-4">
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-gray-500 rtl:tracking-normal">
                  {t("discharge.sections.careTeam")}
                </h3>
                <p className="text-sm text-gray-800">
                  {t("discharge.doctorName", { name: userData })}
                </p>
                <p className="text-xs text-gray-500">
                  {t("discharge.attendingPhysician")}
                </p>
              </section>
            </div>
          </aside>

          <section className="overflow-hidden rounded-lg bg-white shadow-sm">
            <div className="border-b border-gray-200 px-5 py-5">
              <h2 className="text-xl font-bold text-[#162B40]">
                {t("discharge.instructions.title")}
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                {t("discharge.instructions.subtitle")}
              </p>
            </div>

            <div className="space-y-5 px-5 py-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-[#162B40]">
                  {t("discharge.instructions.general")}
                </label>
                <textarea
                  value={generalInstructions}
                  onChange={(e) => setGeneralInstructions(e.target.value)}
                  className="w-full min-h-24 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm text-gray-700 outline-none transition-all duration-200 hover:border-gray-300 focus:border-[#446986] focus:bg-white focus:ring-4 focus:ring-[#446986]/10 resize-y"
                  placeholder={t("discharge.instructions.generalPlaceholder")}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#162B40]">
                  {t("discharge.instructions.diet")}
                </label>
                <textarea
                  value={dietRecommendations}
                  onChange={(e) => setDietRecommendations(e.target.value)}
                  className="w-full min-h-24 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm text-gray-700 outline-none transition-all duration-200 hover:border-gray-300 focus:border-[#446986] focus:bg-white focus:ring-4 focus:ring-[#446986]/10 resize-y"
                  placeholder={t("discharge.instructions.dietPlaceholder")}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#162B40]">
                  {t("discharge.instructions.activity")}
                </label>
                <textarea
                  value={activityRestrictions}
                  onChange={(e) => setActivityRestrictions(e.target.value)}
                  className="w-full min-h-24 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm text-gray-700 outline-none transition-all duration-200 hover:border-gray-300 focus:border-[#446986] focus:bg-white focus:ring-4 focus:ring-[#446986]/10 resize-y"
                  placeholder={t("discharge.instructions.activityPlaceholder")}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#162B40]">
                  {t("discharge.instructions.warningSigns")}
                </label>
                <textarea
                  value={warningSignsText}
                  onChange={(e) => setWarningSignsText(e.target.value)}
                  className="w-full min-h-32 rounded-lg border border-red-200 bg-[#fff5f5]/60 px-4 py-3 text-sm text-red-950 outline-none transition-all duration-200 hover:border-red-300 focus:border-red-500 focus:bg-white focus:ring-4 focus:ring-red-500/10 resize-y"
                  placeholder={t(
                    "discharge.instructions.warningSignsPlaceholder"
                  )}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#162B40]">
                  {t("discharge.instructions.whenToSeekHelp")}
                </label>
                <textarea
                  value={whenToSeekHelpText}
                  onChange={(e) => setWhenToSeekHelpText(e.target.value)}
                  className="w-full min-h-24 rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm text-gray-700 outline-none transition-all duration-200 hover:border-gray-300 focus:border-[#446986] focus:bg-white focus:ring-4 focus:ring-[#446986]/10 resize-y"
                  placeholder={t(
                    "discharge.instructions.whenToSeekHelpPlaceholder"
                  )}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#162B40]">
                  {t("discharge.instructions.disposition")}
                </label>
                <select
                  value={dischargeDisposition}
                  onChange={(e) => setDischargeDisposition(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm text-gray-700 outline-none transition-all duration-200 hover:border-gray-300 focus:border-[#446986] focus:bg-white focus:ring-4 focus:ring-[#446986]/10"
                >
                  <option value="Routine">
                    {t("discharge.disposition.routine")}
                  </option>
                  <option value="Referred">
                    {t("discharge.disposition.referred")}
                  </option>
                  <option value="FollowUpScheduled">
                    {t("discharge.disposition.followUpScheduled")}
                  </option>
                  <option value="LeftAgainstMedicalAdvice">
                    {t("discharge.disposition.leftAgainstMedicalAdvice")}
                  </option>
                </select>
              </div>

              <label className="flex items-start gap-2 text-xs leading-5 text-gray-500">
                <input
                  type="checkbox"
                  checked={patientAcknowledged}
                  onChange={(e) => setPatientAcknowledged(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-gray-300 accent-red-500"
                />
                <span>{t("discharge.instructions.acknowledge")}</span>
              </label>

              <div>
                <label className="mb-2 block text-xs font-semibold text-[#162B40]">
                  {t("discharge.instructions.providerSignature", {
                    defaultValue: "Provider Signature",
                  })}
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) =>
                    setProviderSignature(e.target.files?.[0] ?? null)
                  }
                  className="w-full rounded-lg border border-gray-200 bg-gray-50/50 px-4 py-2.5 text-sm text-gray-700 outline-none transition-all duration-200 hover:border-gray-300 focus:border-[#446986] focus:bg-white focus:ring-4 focus:ring-[#446986]/10 file:mr-3 file:rounded file:border-0 file:bg-[#446986]/10 file:px-3 file:py-1 file:text-xs file:font-medium file:text-[#446986] hover:file:bg-[#446986]/20"
                />
                {providerSignature && (
                  <p className="mt-1 text-xs text-gray-400">
                    {providerSignature.name}
                  </p>
                )}
              </div>
            </div>

            {dischargeError && (
              <p
                role="alert"
                className="mx-5 my-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {dischargeError}
              </p>
            )}
            <div className="flex flex-wrap items-center justify-center gap-4 border-t border-gray-200 px-5 py-4">
              <Button
                variant="outline"
                className="min-w-[95px]"
                onClick={handleCancel}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="outline"
                className="flex min-w-[95px] items-center gap-2"
                onClick={handlePreviewAvs}
                disabled={previewing}
                title={t("avsPreview.buttonTitle")}
              >
                <Eye size={16} />
                {t("avsPreview.button")}
              </Button>
              <Button
                variant="outline"
                className="min-w-[95px]"
                onClick={handlePrint}
              >
                {t("common.print")}
              </Button>
              <Button
                variant="danger"
                className="min-w-[150px]"
                onClick={handleConfirmDischarge}
                disabled={validatingDischarge || isUpdating}
              >
                {t(
                  dischargeSaved
                    ? "discharge.retryAppointmentCompletion"
                    : "discharge.confirmDischarge"
                )}
              </Button>
            </div>
            <p className="px-5 pb-4 text-center text-xs text-gray-500">
              {t("avsPreview.hint")}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
