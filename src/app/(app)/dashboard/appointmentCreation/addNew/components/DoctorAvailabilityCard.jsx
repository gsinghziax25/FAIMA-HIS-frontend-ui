"use client";

import React from "react";
import ProfileImage from "@/components/reuseableComponents/ProfileImage";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { Stethoscope } from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

// `label` is the English code the doc-details route expects in its ?day= param;
// `key` is the dictionary key used for display only.
const DAYS = [
  { label: "Mon", key: "mon", value: 1 },
  { label: "Tue", key: "tue", value: 2 },
  { label: "Wed", key: "wed", value: 3 },
  { label: "Thu", key: "thu", value: 4 },
  { label: "Fri", key: "fri", value: 5 },
  { label: "Sat", key: "sat", value: 6 },
  { label: "Sun", key: "sun", value: 0 },
];

const DoctorAvailabilityCards = ({ data = [], loading }) => {
  const t = useT("appointment");
  const { date: formatDate } = useLocaleFormat();
  const router = useRouter();
  console.log("data ---", data);

  const handleDayClick = (doctor, day) => {
    if (!doctor.availableDays.includes(day.value)) {
      Swal.fire({
        icon: "info",
        title: t("booking.availability.unavailableTitle"),
        text: t("booking.availability.unavailableText", {
          name: doctor.name,
          day: t(`booking.availability.days.${day.key}`),
        }),
        timer: 1800,
        showConfirmButton: false,
      });

      return;
    }

    router.push(
      `/dashboard/appointmentCreation/addNew/docDetails?docId=${doctor.providerId}&day=${day.label}`
    );
  };

  if (loading) {
    return (
      <div className="text-center py-10">
        {t("booking.availability.loading")}
      </div>
    );
  }

  if (!data.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-6">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <Stethoscope className="h-10 w-10 text-red-600" />
        </div>

        <h3 className="mt-6 text-xl font-semibold text-slate-800">
          {t("booking.availability.emptyTitle")}
        </h3>

        <p className="mt-2 max-w-md text-center text-sm text-slate-500">
          {t("booking.availability.emptyText")}
        </p>
      </div>
    );
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 mt-4">
      {data.map((doctor) => (
        <div
          key={doctor.providerId}
          className="bg-white border rounded-xl p-4 shadow-sm hover:shadow-md transition"
        >
          {/* Header */}
          <div className="flex gap-3">
            <ProfileImage
              src={doctor.profileImageUrl}
              alt={doctor.name || ""}
            />

            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-semibold truncate">{doctor.name}</h2>

              <p className="text-sm text-gray-500">
                <bdi>#{doctor.code}</bdi>
              </p>

              <p className="text-sm font-medium text-(--primary) truncate">
                {doctor.specializationName}
              </p>

              <p className="text-xs text-gray-500 truncate">
                {doctor.designation}
              </p>
            </div>
          </div>

          {/* Date */}
          <div className="mt-3 text-xs text-gray-600">
            <p>
              <span className="font-medium">
                {t("booking.availability.from")}
              </span>{" "}
              {formatDate(doctor.startDate)}
            </p>

            <p>
              <span className="font-medium">
                {t("booking.availability.to")}
              </span>{" "}
              {formatDate(doctor.endDate)}
            </p>
          </div>

          {/* Availability */}
          <div className="mt-4">
            <div className="flex items-center gap-4">
              <p className="text-sm font-semibold">
                {t("booking.availability.available")}
              </p>

              <div className="flex flex-wrap gap-1">
                {DAYS.map((day) => {
                  const available = doctor.availableDays.includes(day.value);

                  return (
                    <button
                      key={day.label}
                      onClick={() => handleDayClick(doctor, day)}
                      className={`px-3 py-2 rounded text-xs font-medium transition
                    ${
                      available
                        ? "bg-green-700 text-white hover:bg-green-800 cursor-pointer"
                        : "bg-gray-200 text-gray-500 cursor-not-allowed"
                    }`}
                    >
                      {t(`booking.availability.days.${day.key}`)}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DoctorAvailabilityCards;
