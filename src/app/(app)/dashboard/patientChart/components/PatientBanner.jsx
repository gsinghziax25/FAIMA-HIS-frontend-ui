"use client";

import React, { useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { Badge, inputSectionClass, formatDate } from "../encounter/components/EncounterDetailShared";

// Confirm this mapping against your backend enum
const GENDER_KEY = { 0: "male", 1: "female", 2: "other" };

const isEmpty = (v) => v === null || v === undefined || v === "";

const Avatar = ({ src, name }) => {
  const [failed, setFailed] = useState(false);
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        onError={() => setFailed(true)} // SAS URLs expire
        className="w-16 h-16 rounded-full object-cover border border-gray-200"
      />
    );
  }
  return (
    <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center text-lg font-semibold">
      {initials || "?"}
    </div>
  );
};

const PatientBanner = ({ patient, fallback, isLoading }) => {
  const t = useT("chart");

  if (isLoading && !fallback) {
    return <div className={`${inputSectionClass} h-24 animate-pulse`} />;
  }

  const p = patient ?? {};
  const name =
    [p.title, p.patientName, p.patientMiddleName, p.patientLastName]
      .filter(Boolean)
      .join(" ") ||
    fallback?.name ||
    "-";

  const gender = !isEmpty(p.gender)
    ? t(`opdEnc.patient.gender.${GENDER_KEY[p.gender] ?? "other"}`)
    : fallback?.gender;
  const age = p.age ?? fallback?.age;

  const fields = [
    [t("opdEnc.patient.mrn"), p.mrnNumber ?? fallback?.mrn],
    [t("opdEnc.patient.ageGender"), [age, gender].filter((v) => !isEmpty(v)).join(" / ")],
    [t("opdEnc.patient.dob"), p.dob && formatDate(p.dob)],
    [t("opdEnc.patient.bloodGroup"), p.bloodGroup],
    [t("opdEnc.patient.contact"), p.contactNumber],
    [t("opdEnc.patient.email"), p.emailId],
    [t("opdEnc.patient.nationality"), p.nationalityName],
    [t("opdEnc.patient.nationalId"), p.nationalIdOrPassport],
  ].filter(([, v]) => !isEmpty(v));

  return (
    <div className={inputSectionClass}>
      <div className="flex items-start gap-4 flex-wrap">
        <Avatar src={p.patientImageUrl} name={name} />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-lg font-semibold text-gray-800">
              <bdi>{name}</bdi>
            </h2>
            {p.patientNameArabic && (
              <span className="text-gray-500" dir="rtl">{p.patientNameArabic}</span>
            )}
            {p.isVIP && (
              <Badge styles="bg-amber-50 text-amber-700 border-amber-200">VIP</Badge>
            )}
            {p.isConfidential && (
              <Badge styles="bg-red-50 text-red-700 border-red-200">
                {t("opdEnc.patient.confidential")}
              </Badge>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 mt-2 text-sm">
            {fields.map(([label, value]) => (
              <div key={label} className="min-w-0">
                <div className="text-xs text-gray-500">{label}</div>
                <div className="truncate"><bdi>{value}</bdi></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientBanner;