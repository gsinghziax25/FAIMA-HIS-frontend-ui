import { UserRound } from "lucide-react";
import Image from "next/image";
import { useT } from "@/lib/i18n/useT";

const PatientSummaryCard = ({ card, className = "" }) => {
  const t = useT("ipd");
  const patient = card.patient;

  return (
    <div
      className={`overflow-hidden rounded-xl border border-gray-200 bg-white ${className}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3">
        <span className="text-blue-600">
          <UserRound className="h-4 w-4 text-[#3d6d91]" />
        </span>

        <h3 className="text-sm font-semibold text-gray-900">{card.title}</h3>
      </div>

      {/* Patient */}
      <div className="p-5">
        <div className="flex gap-3">
          {/* Image */}
          {patient.image ? (
            <Image
              src={patient.image}
              alt={patient.name}
              width={64}
              height={64}
              className="h-16 w-16 rounded-xl object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gray-100 text-xl font-semibold text-gray-400">
              {patient.name?.charAt(0)}
            </div>
          )}

          {/* Name / MRN / Gender */}
          <div className="min-w-0 flex-1">
            <div className="truncate text-base font-semibold text-gray-900">
              {patient.name}
            </div>

            <div className="mt-1 text-sm text-gray-500">
              <bdi>{patient.mrn}</bdi>
            </div>

            <div className="mt-2 flex items-center gap-2 text-sm text-gray-500">
              <span className="text-red-500">♂</span>

              <span>
                <bdi>{t("admDetail.patient.ageYears", { age: patient.age })}</bdi>
              </span>

              <span>/</span>

              <span>{patient.gender}</span>
            </div>
          </div>
        </div>

        {/* DOB */}
        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            {t("admDetail.patient.dob")}
          </span>

          <span className="text-sm font-medium text-gray-900">
            {patient.dob}
          </span>
        </div>

        {/* Mobile */}
        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm text-gray-500">
            {t("admDetail.patient.mobile")}
          </span>

          <span className="text-sm font-medium text-gray-900">
            <bdi>{patient.mobile}</bdi>
          </span>
        </div>

        {/* Profile */}
        <div className="mt-6">
          <a
            href={patient.profileUrl || "#"}
            className="text-sm font-medium text-red-500 hover:text-red-600"
          >
            {t("admDetail.patient.viewProfile")}
            <span className="ms-1 inline-block rtl:rotate-180">›</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default PatientSummaryCard;
