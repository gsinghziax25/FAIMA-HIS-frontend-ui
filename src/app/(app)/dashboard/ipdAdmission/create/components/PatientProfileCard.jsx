"use client";
import {
  FiUser,
  FiPhone,
  FiDroplet,
  FiMail,
  FiGlobe,
  FiCreditCard,
  FiMapPin,
  FiUserCheck,
} from "react-icons/fi";

// Assumed enum mapping — align with the backend Gender enum.
const GENDER = { 0: "Male", 1: "Female", 2: "Other" };

const fullName = (p) =>
  [p.title, p.patientName, p.patientMiddleName, p.patientLastName]
    .map((s) => s?.trim())
    .filter(Boolean)
    .join(" ");

// Date-only string: slice instead of new Date() to avoid timezone shifting.
const formatDob = (dob) => {
  if (!dob) return null;
  const [y, m, d] = String(dob).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
};

const initials = (p) =>
  [p.patientName, p.patientLastName]
    .map((s) => s?.trim()?.[0])
    .filter(Boolean)
    .join("")
    .toUpperCase();

const Chip = ({ icon: Icon, children, className = "" }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-700 ${className}`}
  >
    <Icon className="h-4 w-4 shrink-0" />
    <bdi>{children}</bdi>
  </span>
);

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="grid grid-cols-[20px_120px_1fr] items-center gap-3 text-sm">
    <Icon className="h-4 w-4 text-gray-500" />
    <span className="text-gray-600">{label}</span>
    <span className="truncate text-gray-900" title={value || ""}>
      {value || "—"}
    </span>
  </div>
);

export default function PatientProfileCard({
  patient,
  isLoading,
  isError,
  onChangePatient,
}) {
  if (isLoading) {
    return (
      <div className="mb-5 animate-pulse rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-center gap-5">
          <div className="h-24 w-24 rounded-full bg-gray-200" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-48 rounded bg-gray-200" />
            <div className="h-3 w-64 rounded bg-gray-200" />
            <div className="h-7 w-80 rounded bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  if (isError || !patient) {
    return (
      <div
        role="alert"
        className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
      >
        Unable to load the selected patient&apos;s profile.
      </div>
    );
  }

  const dob = formatDob(patient.dob);
  const gender = GENDER[patient.gender];

  return (
    <section
      aria-label="Selected patient"
      className="mb-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm md:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-gray-900">
          Selected Patient
        </h2>
        {onChangePatient && (
          <button
            type="button"
            onClick={onChangePatient}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <FiUserCheck className="h-4 w-4" /> Change Patient
          </button>
        )}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="flex flex-1 items-start gap-5">
          {patient.patientImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={patient.patientImageUrl}
              alt={fullName(patient)}
              className="h-24 w-24 shrink-0 rounded-full border border-gray-200 object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-slate-100 text-2xl font-semibold text-slate-600">
              {initials(patient) || <FiUser />}
            </div>
          )}

          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-xl font-semibold capitalize text-gray-900">
                {fullName(patient)}
              </h3>
              {patient.isVIP && (
                <span className="rounded-md bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
                  VIP
                </span>
              )}
              {patient.isConfidential && (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
                  Confidential
                </span>
              )}
            </div>

            <p className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
              <FiUser className="h-4 w-4 text-sky-600" />
              {gender && <span>{gender}</span>}
              {gender && patient.age != null && (
                <span className="text-gray-300">|</span>
              )}
              {patient.age != null && (
                <span>
                  {patient.age} Years{dob && ` (DOB: ${dob})`}
                </span>
              )}
            </p>

            <div className="flex flex-wrap gap-2">
              {patient.mrnNumber && (
                <div className="inline-flex items-center gap-1.5 rounded-md border border-yellow-200 bg-yellow-50 px-2.5 py-1 text-sm font-medium text-yellow-800">
                  <span>{patient.mrnNumber}</span>
                </div>
              )}
              {patient.contactNumber && (
                <Chip icon={FiPhone}>{patient.contactNumber}</Chip>
              )}
              {patient.bloodGroup && (
                <Chip icon={FiDroplet} className="[&>svg]:text-red-500">
                  {patient.bloodGroup}
                </Chip>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-3 border-gray-200 lg:w-[45%] lg:border-s lg:ps-6">
          <InfoRow icon={FiMail} label="Email" value={patient.emailId} />
          <InfoRow
            icon={FiGlobe}
            label="Nationality"
            value={patient.nationalityName}
          />
          <InfoRow
            icon={FiMapPin}
            label="Residency"
            value={patient.residencyName}
          />
          <InfoRow
            icon={FiCreditCard}
            label="National ID"
            value={patient.nationalIdOrPassport}
          />
        </div>
      </div>
    </section>
  );
}
