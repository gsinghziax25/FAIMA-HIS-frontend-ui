"use client";

import Link from "next/link";
import { FaUser } from "react-icons/fa";
import { FiMapPin, FiExternalLink, FiMoreVertical } from "react-icons/fi";
import {
  usePatientByIdQuery,
  usePatientAddressByPatientIdQuery,
  useUpdatePatientFlagsMutation,
} from "@/features/api/patientApi";
import { useState } from "react";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import ProfileImage from "@/components/reuseableComponents/ProfileImage";

const PatientStatusBadge = ({ status = "Active" }) => (
  <span className="inline-flex rounded-md border border-green-200 bg-green-50 px-2.5 py-1 text-xs font-medium text-green-700">
    {status}
  </span>
);

// `ltr` wraps the value in <bdi> so LTR-only values (MRN, phone, email) stay
// intact inside Arabic text.
const PatientInfoRow = ({ label, value, ltr = false }) => (
  <div className="flex items-center justify-between border-b border-gray-100 py-3 last:border-0">
    <span className="text-sm text-gray-500">{label}</span>
    <span className="text-sm font-medium text-gray-800">
      {ltr ? <bdi>{value || "-"}</bdi> : value || "-"}
    </span>
  </div>
);

const AddressCard = ({ title, address }) => {
  if (!address) return null;

  return (
    <div className="rounded-lg border border-gray-100 bg-gray-50 p-3">
      <div className="mb-2 flex items-center gap-2">
        <FiMapPin className="text-red-500" size={14} />
        <p className="text-sm font-semibold">{title}</p>
      </div>

      <div className="space-y-1 text-sm text-gray-600">
        {[
          address.address1,
          address.address2,
          address.address3,
          address.cityName,
          address.stateName,
          address.countryName,
        ]
          .filter(Boolean)
          .map((line, i) => (
            <p key={i}>{line}</p>
          ))}

        {address.postCode && <p>{address.postCode}</p>}
      </div>
    </div>
  );
};

export default function PatientProfileCard({ patientId }) {
  const t = useT("opd");
  const fmt = useLocaleFormat();
  const [showAddress, setShowAddress] = useState(false);
  const [flagsMenuOpen, setFlagsMenuOpen] = useState(false);
  const { data: patientData, isLoading } = usePatientByIdQuery(patientId, {
    skip: !patientId,
  });
  const patient = patientData?.data;

  const { data: addressRes } = usePatientAddressByPatientIdQuery(patientId, {
    skip: !patientId,
  });

  const [updateFlags, { isLoading: updatingFlags }] =
    useUpdatePatientFlagsMutation();

  const handleToggleFlag = async (flag) => {
    try {
      await updateFlags({
        patientId,
        isVIP: flag === "isVIP" ? !patient?.isVIP : !!patient?.isVIP,
        isConfidential:
          flag === "isConfidential"
            ? !patient?.isConfidential
            : !!patient?.isConfidential,
      }).unwrap();
    } catch (error) {
      // Non-critical display flag — fail silently rather than blocking the visit.
    }
  };

  if (!patientId) return null;

  if (isLoading) {
    return (
      <div className="rounded-xl border bg-white p-5">
        {t("doctorCards.profile.loading")}
      </div>
    );
  }

  const correspondence = addressRes?.data?.find((x) => x.addressType === 0);
  const permanent = addressRes?.data?.find((x) => x.addressType === 1);

  const fullName = [
    patient?.patientName,
    patient?.patientMiddleName,
    patient?.patientLastName,
  ]
    .filter(Boolean)
    .join(" ");

  const gender =
    patient?.gender === 0
      ? t("doctorCards.profile.male")
      : patient?.gender === 1
      ? t("doctorCards.profile.female")
      : "-";

  const dob = patient?.dob ? fmt.date(patient.dob) : "-";

  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        {patient?.patientImageUrl ? (
          <ProfileImage
            className="h-16 w-16 rounded-lg object-cover"
            src={patient.patientImageUrl}
            alt={name || ""}
          />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-lg border bg-gray-50">
            <FaUser className="text-3xl text-gray-400" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate text-lg font-semibold text-gray-800">
              {fullName || "-"}
            </h3>
            <Link
              href={`/dashboard/patientChart?patientId=${patientId}`}
              target="_blank"
              title={t("doctorCards.profile.openChartTitle")}
              className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
              <FiExternalLink size={12} />
              {t("doctorCards.profile.fullChart")}
            </Link>
          </div>

          <p className="text-sm text-gray-500">
            <bdi>{patient?.mrnNumber}</bdi>
          </p>

          {/* VIP/Confidential are display flags a doctor should see at a
              glance, but changing them is a privacy/admin action — it
              shouldn't sit as two always-clickable buttons in the primary
              clinical flow. Shown as plain badges when set; toggled from the
              overflow menu instead. */}
          {(patient?.isVIP || patient?.isConfidential) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {patient?.isVIP && (
                <span className="inline-flex rounded-md border border-purple-200 bg-purple-50 px-2 py-0.5 text-xs font-semibold text-purple-700">
                  {t("doctorCards.profile.vip")}
                </span>
              )}
              {patient?.isConfidential && (
                <span className="inline-flex rounded-md border border-gray-300 bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-700">
                  {t("doctorCards.profile.confidential")}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setFlagsMenuOpen((v) => !v)}
            title={t("doctorCards.profile.flagsTitle")}
            className="rounded-lg p-1.5 text-gray-400 transition hover:bg-gray-50 hover:text-gray-600"
          >
            <FiMoreVertical size={16} />
          </button>
          {flagsMenuOpen && (
            <>
              <div
                className="fixed inset-0 z-10"
                onClick={() => setFlagsMenuOpen(false)}
              />
              <div className="absolute end-0 z-20 mt-1 w-52 overflow-hidden rounded-lg border border-gray-100 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  disabled={updatingFlags}
                  onClick={() => {
                    handleToggleFlag("isVIP");
                    setFlagsMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 text-start text-sm text-gray-700 hover:bg-gray-50"
                >
                  {patient?.isVIP
                    ? t("doctorCards.profile.unmarkVip")
                    : t("doctorCards.profile.markVip")}
                </button>
                <button
                  type="button"
                  disabled={updatingFlags}
                  onClick={() => {
                    handleToggleFlag("isConfidential");
                    setFlagsMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 text-start text-sm text-gray-700 hover:bg-gray-50"
                >
                  {patient?.isConfidential
                    ? t("doctorCards.profile.unmarkConfidential")
                    : t("doctorCards.profile.markConfidential")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      <hr className="my-4 text-gray-50" />

      {/* Basic Info */}
      <h4 className="mb-3 font-semibold text-gray-800">
        {t("doctorCards.profile.basicInfo")}
      </h4>

      <PatientInfoRow
        label={t("doctorCards.profile.mrn")}
        value={patient?.mrnNumber}
        ltr
      />
      <PatientInfoRow label={t("doctorCards.profile.dob")} value={dob} />
      <PatientInfoRow label={t("doctorCards.profile.gender")} value={gender} />
      <PatientInfoRow
        label={t("doctorCards.profile.bloodGroup")}
        value={patient?.bloodGroup}
        ltr
      />
      <PatientInfoRow
        label={t("doctorCards.profile.phone")}
        value={patient?.contactNumber}
        ltr
      />
      <PatientInfoRow
        label={t("doctorCards.profile.email")}
        value={patient?.emailId}
        ltr
      />

      {/* Address Toggle */}
      {(correspondence || permanent) && (
        <>
          <div className="mt-4 flex items-center justify-between pt-4">
            <h4 className="font-semibold text-gray-800">
              {t("doctorCards.profile.addressInfo")}
            </h4>

            <button
              type="button"
              onClick={() => setShowAddress(!showAddress)}
              className="text-sm font-medium text-blue-600 hover:text-blue-700 hover:underline cursor-pointer"
            >
              {showAddress
                ? t("doctorCards.profile.hideAddress")
                : t("doctorCards.profile.showAddress")}
            </button>
          </div>

          {showAddress && (
            <div className="mt-3 space-y-3">
              <AddressCard
                title={t("doctorCards.profile.correspondenceAddress")}
                address={correspondence}
              />
              <AddressCard
                title={t("doctorCards.profile.permanentAddress")}
                address={permanent}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
}
