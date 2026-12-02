"use client";

import React from "react";
import ProfileImage from "@/components/reuseableComponents/ProfileImage";
import { Button } from "@/components/ui/button";
import Swal from "sweetalert2";
import { useT } from "@/lib/i18n/useT";

const STATUS_STYLES = {
  available: "bg-green-700 text-white",
  booked: "bg-gray-300 text-gray-600 cursor-not-allowed",
  selected: "bg-(--primary-red)/20 text-(--primary-red)",
};



const DoctorAvailabilityCard = ({
  name,
  doctorId,
  specialty,
  profileImageUrl,
  availability = [],
  onBack,
  onDaySelect,
  specialtyList,
}) => {
  const t = useT("appointment");
  // `item.day` is the English code (Mon…Sun) used by callers for URLs; only the label is translated.
  const dayLabel = (day) =>
    t(`booking.availability.days.${String(day).toLowerCase().slice(0, 3)}`, {
      defaultValue: day,
    });
  const handleDayClick = (item) => {
    if (item.status === "booked") {
      Swal.fire({
        icon: "info",
        title: t("cards.doctor.bookedTitle"),
        text: t("cards.doctor.bookedText", { day: dayLabel(item.day) }),
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    onDaySelect?.(item);
  };
  const getSpecialityNameById = (specialityId) =>
    specialtyList?.find((item) => item.id === specialityId)?.title || "";

  return (
    <div className="bg-white p-5 rounded-xl hover:shadow-lg transition-all duration-300 hover:translate-y-1">
      {/* HEADER */}
      <div className="flex items-center gap-2">
        <ProfileImage
          className="h-25 w-25 rounded bg-gray-100 shadow"
          sizes="100px"
          src={profileImageUrl}
          alt={name || ""}
        />

        <div>
          <p className="text-lg font-semibold">{name}</p>
          <p className="text-sm text-primary mb-2">#{doctorId}</p>
          <p className="text-sm text-gray-500">
            {getSpecialityNameById(specialty)}
          </p>
        </div>
      </div>

      {/* AVAILABILITY */}
      <div className="flex items-center flex-col md:flex-row justify-between gap-2 mt-8 overflow-scroll scrollbarstyle">
        <div className="rounded-lg flex overflow-scroll scrollbarstyle">
          <span className="lg:text-base text-xs font-semibold bg-gray-100 px-3 py-1">
            {t("cards.doctor.available")}
          </span>

          {availability.map((item, index) => (
            <span
              key={index}
              onClick={() => handleDayClick(item)}
              className={`
                px-2 lg:py-2 py-1 lg:text-xs text-[10px] border-e border-white
                transition-all duration-200
                ${STATUS_STYLES[item.status]}
                ${item.status !== "booked" ? "cursor-pointer hover:opacity-80" : ""}
              `}
              title={
                item.status === "booked"
                  ? t("cards.doctor.bookedHint")
                  : t("cards.doctor.selectHint")
              }
            >
              {dayLabel(item.day)}
            </span>
          ))}
        </div>

        {/* <Button variant="danger" size="sm" onClick={onBack}>
          Book
        </Button> */}
      </div>
    </div>
  );
};

export default DoctorAvailabilityCard;
