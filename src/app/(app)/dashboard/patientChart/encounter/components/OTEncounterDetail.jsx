"use client";

import React from "react";
import { FiActivity, FiFileText } from "react-icons/fi";

import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

import {
  SectionCard,
  StatusBadge,
  Badge,
  formatDateTime,
} from "./EncounterDetailShared";
import { useGetOTCaseByIdQuery } from "@/features/api/otApi";

const OTEncounterDetailSkeleton = () => {
  const t = useT("chart");
  const Skeleton = ({ className = "" }) => (
    <div
      className={`animate-pulse rounded bg-gray-200 ${className}`}
    />
  );

  const InfoItemSkeleton = ({ wide = false }) => (
    <div className={wide ? "col-span-2" : ""}>
      <Skeleton className="h-3 w-24 mb-2" />
      <Skeleton className="h-4 w-32" />
    </div>
  );

  return (
    <SectionCard
      icon={<FiActivity className="w-4 h-4" />}
      title={t("otEnc.title")}
    >
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 mb-5">
        <div>
          <Skeleton className="h-3 w-16 mb-2" />
          <Skeleton className="h-6 w-32" />
        </div>

        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="h-6 w-24 rounded-full" />
        </div>
      </div>

      {/* Patient Information */}
      <div className="mb-5">
        <Skeleton className="h-4 w-36 mb-4" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-5">
          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />

          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
        </div>
      </div>

      {/* Procedure Information */}
      <div className="border-t border-gray-100 pt-4 mb-5">
        <Skeleton className="h-4 w-40 mb-4" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-5">
          <InfoItemSkeleton wide />
          <InfoItemSkeleton wide />

          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
        </div>
      </div>

      {/* Surgical Team */}
      <div className="border-t border-gray-100 pt-4 mb-5">
        <Skeleton className="h-4 w-28 mb-4" />

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-5">
          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
          <InfoItemSkeleton />
        </div>
      </div>

      {/* Clinical Information */}
      <div className="border-t border-gray-100 pt-4">
        <Skeleton className="h-4 w-36 mb-4" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[1, 2, 3, 4, 5, 6, 7].map((item) => (
            <div key={item}>
              <Skeleton className="h-3 w-40 mb-2" />

              <Skeleton className="h-4 w-full mb-2" />

              <Skeleton className="h-4 w-4/5" />
            </div>
          ))}
        </div>
      </div>

      {/* OT Timeline */}
      <div className="border-t border-gray-100 pt-4 mt-5">
        <Skeleton className="h-4 w-28 mb-4" />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-5">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((item) => (
            <InfoItemSkeleton key={item} />
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="border-t border-gray-100 pt-4 mt-5">
        <Skeleton className="h-4 w-16 mb-3" />

        <Skeleton className="h-4 w-full mb-2" />

        <Skeleton className="h-4 w-5/6" />
      </div>
    </SectionCard>
  );
};


const OTEncounterDetail = ({ encounterId }) => {
  const t = useT("chart");
  const {
    data: caseResp,
    isLoading,
  } = useGetOTCaseByIdQuery(
    { id: encounterId },
    {
      skip: !encounterId,
    }
  );

  const otCase = caseResp?.data;

  // Priority / gender come from the API as English values; translate the label only.
  const priorityLabel = (value) =>
    value
      ? t(`otEnc.priority.${keySlug(value)}`, { defaultValue: value })
      : "-";
  const genderLabel = (value) =>
    value
      ? t(`otEnc.gender.${keySlug(value)}`, { defaultValue: value })
      : "-";

  if (isLoading) {
    return (
        <OTEncounterDetailSkeleton />
    );
  }

  // Query failed or the case no longer exists — nothing to render (avoids a crash below).
  if (!otCase) return null;

  return (
    <SectionCard
      icon={<FiActivity className="w-4 h-4" />}
      title={t("otEnc.title")}
    >
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
            {t("otEnc.caseLabel")}
          </p>

          <h2 className="text-lg font-semibold text-gray-800">
            <bdi>{otCase.caseNumber || "-"}</bdi>
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {otCase.priority && (
            <Badge styles="bg-orange-50 text-orange-700 border-orange-200">
              {priorityLabel(otCase.priority)}
            </Badge>
          )}

          <StatusBadge status={otCase.status} />
        </div>
      </div>

      {/* Patient Information */}
      <div className="mb-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          {t("otEnc.sections.patient")}
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-4 text-sm">
          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.patientName")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.patientName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.mrn")}
            </span>

            <div className="font-medium text-gray-800">
              <bdi>{otCase.patientMRN || "-"}</bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.age")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.patientAge != null
                ? t("otEnc.ageYears", { count: otCase.patientAge })
                : "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.gender")}
            </span>

            <div className="font-medium text-gray-800">
              {genderLabel(otCase.patientGender)}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.patientType")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.isInpatient
                ? t("otEnc.inpatient")
                : t("otEnc.outpatient")}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.admissionNumber")}
            </span>

            <div className="font-medium text-gray-800">
              <bdi>{otCase.admissionNumber || "-"}</bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.ward")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.wardName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.roomBed")}
            </span>

            <div className="font-medium text-gray-800">
              <bdi>
                {[
                  otCase.roomName,
                  otCase.bedCode,
                ]
                  .filter(Boolean)
                  .join(" / ") || "-"}
              </bdi>
            </div>
          </div>
        </div>
      </div>

      {/* Procedure Information */}
      <div className="border-t border-gray-100 pt-4 mb-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          {t("otEnc.sections.procedure")}
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-4 text-sm">
          <div className="col-span-2">
            <span className="text-gray-500">
              {t("otEnc.fields.procedure")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.procedureName || "-"}
            </div>
          </div>

          <div className="col-span-2">
            <span className="text-gray-500">
              {t("otEnc.fields.theatre")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.theatreName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.scheduledDate")}
            </span>

            <div className="font-medium text-gray-800">
              <bdi>{formatDateTime(otCase.scheduledDate)}</bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.estimatedDuration")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.estimatedDurationMinutes != null
                ? t("otEnc.durationMinutes", {
                    count: otCase.estimatedDurationMinutes,
                  })
                : "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.priority")}
            </span>

            <div className="font-medium text-gray-800">
              {priorityLabel(otCase.priority)}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.status")}
            </span>

            <div className="mt-1">
              <StatusBadge status={otCase.status} />
            </div>
          </div>
        </div>
      </div>

      {/* Surgical Team */}
      <div className="border-t border-gray-100 pt-4 mb-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          {t("otEnc.sections.team")}
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-5 gap-y-4 text-sm">
          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.surgeon")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.surgeonName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.assistantSurgeon")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.assistantSurgeonName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.anesthesiologist")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.anesthesiologistName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.scrubNurse")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.scrubNurseName || "-"}
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.circulatingNurse")}
            </span>

            <div className="font-medium text-gray-800">
              {otCase.circulatingNurseName || "-"}
            </div>
          </div>
        </div>
      </div>

      {/* Clinical Information */}
      <div className="border-t border-gray-100 pt-4">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          {t("otEnc.sections.clinical")}
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
              {t("otEnc.fields.preOpDiagnosis")}
            </span>

            <p className="text-gray-800 mt-1 whitespace-pre-wrap">
              {otCase.preOpDiagnosis || "-"}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
              {t("otEnc.fields.icdCode")}
            </span>

            <p className="text-gray-800 mt-1">
              <bdi>{otCase.preOpDiagnosisICDCode || "-"}</bdi>
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
              {t("otEnc.fields.indication")}
            </span>

            <p className="text-gray-800 mt-1 whitespace-pre-wrap">
              {otCase.indicationForSurgery || "-"}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
              {t("otEnc.fields.clinicalFindings")}
            </span>

            <p className="text-gray-800 mt-1 whitespace-pre-wrap">
              {otCase.relevantClinicalFindings || "-"}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
              {t("otEnc.fields.investigationFindings")}
            </span>

            <p className="text-gray-800 mt-1 whitespace-pre-wrap">
              {otCase.relevantInvestigationFindings || "-"}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
              {t("otEnc.fields.previousTreatment")}
            </span>

            <p className="text-gray-800 mt-1 whitespace-pre-wrap">
              {otCase.previousTreatment || "-"}
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide rtl:tracking-normal">
              {t("otEnc.fields.previousSurgery")}
            </span>

            <p className="text-gray-800 mt-1 whitespace-pre-wrap">
              {otCase.previousSurgery || "-"}
            </p>
          </div>
        </div>
      </div>

      {/* Timing */}
      <div className="border-t border-gray-100 pt-4 mt-5">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">
          {t("otEnc.sections.timeline")}
        </h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-5 gap-y-4 text-sm">
          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.patientEnteredOT")}
            </span>

            <div>
              <bdi>
                {formatDateTime(otCase.patientEnteredOTTime)}
                </bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.anesthesiaStart")}
            </span>

            <div>
              <bdi>
                {formatDateTime(otCase.anesthesiaStartTime)}
                </bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.anesthesiaEnd")}
            </span>

            <div>
              <bdi>
                {formatDateTime(otCase.anesthesiaEndTime)}
                </bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.actualStart")}
            </span>

            <div>
              <bdi>
                {formatDateTime(otCase.actualStartTime)}
                </bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.actualEnd")}
            </span>

            <div>
              <bdi>
                {formatDateTime(otCase.actualEndTime)}
                </bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.transferredToRecovery")}
            </span>

            <div>
              <bdi>
                {formatDateTime(otCase.patientTransferredToRecoveryTime)}
                </bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.otExit")}
            </span>

            <div>
              <bdi>{formatDateTime(otCase.otExitTime)}</bdi>
            </div>
          </div>

          <div>
            <span className="text-gray-500">
              {t("otEnc.fields.createdOn")}
            </span>

            <div>
              <bdi>{formatDateTime(otCase.createdOn)}</bdi>
            </div>
          </div>
        </div>
      </div>

      {/* Notes */}
      {otCase.notes && (
        <div className="border-t border-gray-100 pt-4 mt-5">
          <h3 className="text-sm font-semibold text-gray-800 mb-2">
            {t("common.notes")}
          </h3>

          <p className="text-sm text-gray-700 whitespace-pre-wrap">
            {otCase.notes}
          </p>
        </div>
      )}
    </SectionCard>
  );
};

export default OTEncounterDetail;