"use client";

import React from "react";
import { User, FileText, Mars, BedDouble, Stethoscope } from "lucide-react";
import BackButton from "@/components/layout/BackButton";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { optionLabel } from "../optionLabels";

const STATUS_TONE = {
  Admitted: "border-green-300 bg-green-50 text-green-600",
  Discharged: "border-slate-300 bg-slate-50 text-slate-600",
};

const getGenderText = (gender, t) => {
  if (gender === 0 || gender === "male" || gender === "Male") return t("admShared.banner.gender.male");
  if (gender === 1 || gender === "female" || gender === "Female") return t("admShared.banner.gender.female");
  return t("admShared.banner.gender.other");
};

const calculateAge = (dob) => {
  if (!dob) return null;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
};

// Shared across the IPD Admission Detail page and every clinical sub-screen
// (Vitals, Medication Orders, Nursing Notes, I&O, Doctor Notes, Patient
// Safety, Referral) that previously hand-rolled its own "admission# —
// patientName, Ward: X · Room: Y · Bed: Z" header line. `admission` is the
// enriched IPD_AdmissionDTO shape (patientName/patientMRN/wardName/etc. from
// the joined display fields) that every one of those screens already fetches
// — no extra API calls needed. `patient` (full Patient record, with DOB/
// mobile/photo) is optional and only used by the `compact={false}` variant on
// the Admission Detail page itself, since fetching it isn't worth the round
// trip on every clinical sub-screen.
const InpatientPatientBanner = ({ admission, patient, compact = true, onBack, actions }) => {
  const t = useT("ipd");
  if (!admission) return null;

  const patientName = patient?.patientName
    ? [patient?.title, patient?.patientName, patient?.patientMiddleName, patient?.patientLastName]
        .filter(Boolean)
        .join(" ")
    : admission.patientName || "-";
  const patientMRN = patient?.mrnNumber || admission.patientMRN || "-";
  const age = patient ? (patient?.age ?? calculateAge(patient?.dob)) : null;
  const gender = patient ? getGenderText(patient?.gender, t) : null;
  const statusValue = admission.status || "Admitted";
  const statusLabel = t(`admission.status.${keySlug(statusValue)}`, { defaultValue: statusValue });
  const isolationLabel = admission.isolationPrecaution
    ? optionLabel(t, "isolationPrecaution", admission.isolationPrecaution)
    : "";
  const priorityLabel = admission.priority ? optionLabel(t, "priority", admission.priority) : "";

  const location = [admission.wardName, admission.roomName, admission.bedCode].filter(Boolean).join(" / ") || "-";

  if (compact) {
    return (
      <div className="flex items-center justify-between gap-3 flex-wrap bg-white border border-gray-200 rounded-md px-4 py-3 mb-4">
        <div className="flex items-center gap-x-4 gap-y-1 flex-wrap text-sm text-gray-600">
          <span className="font-semibold text-primary"><bdi>{admission.admissionNumber || "-"}</bdi></span>
          <span className="h-4 w-px bg-gray-300" />
          <span className="flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-red-500" />
            {patientName}
          </span>
          <span className="h-4 w-px bg-gray-300" />
          <span className="flex items-center gap-1.5">
            <FileText className="h-3.5 w-3.5 text-red-500" />
            <bdi>{patientMRN}</bdi>
          </span>
          <span className="h-4 w-px bg-gray-300" />
          <span className="flex items-center gap-1.5">
            <BedDouble className="h-3.5 w-3.5 text-red-500" />
            {location}
          </span>
          {admission.attendingPhysicianName && (
            <>
              <span className="h-4 w-px bg-gray-300" />
              <span className="flex items-center gap-1.5">
                <Stethoscope className="h-3.5 w-3.5 text-red-500" />
                {admission.attendingPhysicianName}
              </span>
            </>
          )}
          {admission.isVIP && (
            <span className="inline-block rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
              VIP
            </span>
          )}
          {admission.isolationPrecaution && admission.isolationPrecaution !== "None" && (
            <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              {isolationLabel}
            </span>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    );
  }

  return (
    <div className="mb-5">
      <div className="flex items-start gap-4">
        {onBack !== false && (
          <div className="pt-1">
            <BackButton />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-3xl font-bold tracking-tight text-slate-800"><bdi>{admission.admissionNumber || "-"}</bdi></h2>
            <span
              className={`rounded-md border px-2 py-1 text-xs font-medium ${
                STATUS_TONE[admission.status] || "border-blue-300 bg-blue-50 text-blue-600"
              }`}
            >
              {statusLabel}
            </span>
            {admission.priority && (
              <span className="rounded-md border border-blue-300 bg-blue-50 px-2 py-1 text-xs font-medium text-blue-600">
                {priorityLabel}
              </span>
            )}
            {admission.isVIP && (
              <span className="rounded-md border border-purple-300 bg-purple-50 px-2 py-1 text-xs font-medium text-purple-600">
                VIP
              </span>
            )}
            {admission.isolationPrecaution && admission.isolationPrecaution !== "None" && (
              <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-600">
                {isolationLabel}
              </span>
            )}
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500">
            <div className="flex items-center gap-1.5">
              <User className="h-4 w-4 text-red-500" />
              <span>{patientName}</span>
            </div>
            <span className="h-4 w-px bg-gray-300" />
            <div className="flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-red-500" />
              <span><bdi>{patientMRN}</bdi></span>
            </div>
            {patient && (
              <>
                <span className="h-4 w-px bg-gray-300" />
                <div className="flex items-center gap-1.5">
                  <Mars className="h-4 w-4 text-red-500" />
                  <span>
                    {age == null
                      ? "-"
                      : <bdi>{t("admShared.banner.ageYears", { age })}</bdi>}
                  </span>
                  <span>/</span>
                  <span>{gender}</span>
                </div>
              </>
            )}
            <span className="h-4 w-px bg-gray-300" />
            <div className="flex items-center gap-1.5">
              <BedDouble className="h-4 w-4 text-red-500" />
              <span>{location}</span>
            </div>
            {admission.attendingPhysicianName && (
              <>
                <span className="h-4 w-px bg-gray-300" />
                <div className="flex items-center gap-1.5">
                  <Stethoscope className="h-4 w-4 text-red-500" />
                  <span>{admission.attendingPhysicianName}</span>
                </div>
              </>
            )}
          </div>
        </div>

        {actions && <div className="flex items-center gap-2 pt-1">{actions}</div>}
      </div>
    </div>
  );
};

export default InpatientPatientBanner;
