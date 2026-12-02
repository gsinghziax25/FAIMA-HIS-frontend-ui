"use client";

import React from "react";
import { FaPhone, FaUser, FaRegCalendarAlt } from "react-icons/fa";
import { FiMail, FiDroplet } from "react-icons/fi";
import { BsGenderMale, BsGenderFemale } from "react-icons/bs";
import { HiOutlineQueueList } from "react-icons/hi2";
import AllergyAlertBanner from "./AllergyAlertBanner";
import { useT } from "@/lib/i18n/useT";
import { getGenderLabel } from "../constants";

// `ltr` keeps phone numbers / emails / dates from being reordered inside Arabic text.
const InfoItem = ({ icon, label, value, ltr = false }) => (
  <div className="flex items-center gap-3 min-w-45">
    <div className="h-11 w-11 rounded-full flex items-center justify-center shrink-0 bg-gray-200">
      {icon}
    </div>

    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium text-gray-800 break-all">
        {value ? (ltr ? <bdi>{value}</bdi> : value) : "--"}
      </p>
    </div>
  </div>
);

const calculateAge = (dob, t) => {
  if (!dob) return "--";

  const birth = new Date(dob);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();

  const month = today.getMonth() - birth.getMonth();

  if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return t("triage.header.years", { count: age });
};

export default function PatientHeader({
  patient,
  patientProfile,
  fullName,
  activeQueueEntry,
  formatDob,
  patientId,
}) {
  const t = useT("opd");

  return (
    <div className="bg-gray-100 border border-gray-200 rounded-t-xl shadow-sm p-5">
      <AllergyAlertBanner patientId={patientId} />
      <div className="grid grid-cols-1 xl:grid-cols-[360px_1fr] gap-8">
        <div className="flex gap-5 border-e">
          {/* Avatar */}

          {patientProfile ? (
            <img
              src={patientProfile}
              alt={fullName}
              className="w-28 h-28 rounded-2xl object-cover shadow"
            />
          ) : (
            <div className="w-28 h-28 rounded-2xl bg-gray-100 flex items-center justify-center border-2">
              <FaUser className="text-5xl text-gray-400" />
            </div>
          )}

          {/* Name */}

          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-bold text-[#3d5f82]">{fullName}</h2>
              {patient?.isVIP && (
                <span className="inline-flex rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700">
                  {t("triage.header.vip")}
                </span>
              )}
              {patient?.isConfidential && (
                <span className="inline-flex rounded-md border border-gray-300 bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                  {t("triage.header.confidential")}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 text-gray-500 mt-2">
              <span className="font-semibold text-[#3d5f82]">
                {t("triage.header.mrn")}:{" "}
                <bdi>{patient?.mrnNumber || t("triage.header.na")}</bdi>
              </span>
              <span>|</span>
              <span>
                <bdi>
                  #{patient?.patientCode || patient?.patientId || t("triage.header.na")}
                </bdi>
              </span>
              <span>|</span>
              <span>{calculateAge(patient?.dob, t)}</span>

              <span>|</span>

              <span className="flex items-center gap-1">
                <span className="flex items-center gap-1">
                  {getGenderLabel(patient?.gender, t)}
                </span>
              </span>
            </div>

            <div className="flex gap-3 mt-5 flex-wrap">
              {activeQueueEntry && (
                <div className="flex items-center gap-2 rounded-lg border border-[#3d5f82] bg-[#f5f5f5] text-[#3d5f82] px-4 py-2">
                  <HiOutlineQueueList className="text-lg" />

                  <span className="font-medium">
                    {t("triage.header.queue")}{" "}
                    <bdi>#{activeQueueEntry.tokenNumber}</bdi>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-y-8 gap-x-10">
          <InfoItem
            icon={<FaRegCalendarAlt className="text-red-500 text-lg" />}
            label={t("triage.header.dob")}
            value={formatDob(patient?.dob)}
            ltr
          />

          <InfoItem
            icon={<FiDroplet className="text-red-500 text-lg" />}
            label={t("triage.header.bloodGroup")}
            value={patient?.bloodGroup}
          />

          <InfoItem
            icon={<FaRegCalendarAlt className="text-red-500 text-lg" />}
            label={t("triage.header.lastVisit")}
            value={
              patient?.lastVisitDate ? formatDob(patient.lastVisitDate) : "--"
            }
            ltr
          />

          <InfoItem
            icon={<FiMail className="text-red-500 text-lg" />}
            label={t("triage.header.email")}
            value={patient?.emailId}
            ltr
          />

          <InfoItem
            icon={<FaPhone className="text-red-500 text-lg" />}
            label={t("triage.header.phone")}
            value={patient?.contactNumber}
            ltr
          />
        </div>
      </div>
    </div>
  );
}
