"use client";

import { useSearchParams, useRouter } from "next/navigation";
import DoctorAvailabilityCard from "@/components/reuseableComponents/DoctorAvailabilityCard";
import React, { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";

import { useDoctorWithAvailabilityQuery } from "@/features/api/doctorApi";

import BackButton from "@/components/layout/BackButton";
import PageWrapper from "@/components/layout/PageWrapper";
import { CardSkeleton } from "../../components/CardSkeleton";
import { useT } from "@/lib/i18n/useT";

/* ── helpers ── */
const DAY_NUM_TO_NAME = {
  0: "Sun",
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
};
const DISPLAY_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const fmtTime = (t) => {
  if (!t) return null;
  if (/^\d{2}:\d{2}/.test(t)) return t.slice(0, 5);
  try {
    return new Date(t).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return null;
  }
};

// const buildAvailability = (rawAvail, doctorId, selectedDays) => {
//   const map = {};
//   rawAvail.forEach((a) => {
//     const day = DAY_NUM_TO_NAME[a.dayOfWeek];
//     if (day)
//       map[day] = {
//         isAvailable: a.isActive,
//         startTime: fmtTime(a.startTime),
//         endTime: fmtTime(a.endTime),
//         duration: a.duration,
//       };
//   });
//   return DISPLAY_DAYS.map((day) => {
//     const info = map[day];
//     if (!info?.isAvailable) return { day, status: "booked" };
//     return {
//       day,
//       status: selectedDays[`${doctorId}-${day}`] ? "selected" : "available",
//       startTime: info.startTime,
//       endTime: info.endTime,
//       duration: info.duration,
//     };
//   });
// };
const buildAvailability = (doctor, selectedDays) => {
  const availableDays = doctor.availableDays || [];

  return DISPLAY_DAYS.map((day) => {
    const dayNumber = Object.keys(DAY_NUM_TO_NAME).find(
      (key) => DAY_NUM_TO_NAME[key] === day
    );

    const isAvailable = availableDays.includes(Number(dayNumber));

    if (!isAvailable) {
      return {
        day,
        status: "booked",
      };
    }

    return {
      day,
      status: selectedDays[`${doctor.providerId}-${day}`]
        ? "selected"
        : "available",
      startTime: null,
      endTime: null,
      duration: null,
    };
  });
};

/* ══════════════════════════════════════════ */
const CreatePage = () => {
  const t = useT("appointment");
  const searchParams = useSearchParams();
  const router = useRouter();

  const specialityId = searchParams.get("specialityId");
  const specialityName = searchParams.get("specialityName") || "";
  const serviceId = searchParams.get("serviceId");
  const serviceName = searchParams.get("serviceName") || "";
  const subServiceId = searchParams.get("subServiceId") || "";
  const subServiceName = searchParams.get("subServiceName") || "";

  const [search, setSearch] = useState("");
  const [type, setType] = useState("all");
  const [selectedDays, setSelectedDays] = useState({});

  const {
    data: doctorwithAvailability,
    isLoading: isDoctorsLoading,
    error,
  } = useDoctorWithAvailabilityQuery(
    {
      subServiceId: subServiceId,
    },
    { skip: !subServiceId }
  );

  const apiMessage =
    error?.data?.message || (typeof error?.data === "string" ? error.data : "");
  const hasNoMappedProviders =
    /sub\s*services?\s+not\s+found|no\s+(providers?|doctors?)|providers?\s+not\s+found|availability.*not\s+found/i.test(
      apiMessage
    );

  const doctors = useMemo(() => {
    return (
      Array.isArray(doctorwithAvailability) ? doctorwithAvailability : []
    ).map((doc) => ({
      ...doc,
      id: doc.providerId,
      name: doc.name,
      doctorId: doc.code,
      specialty:
        doc.specializationName ||
        doc.designation ||
        decodeURIComponent(specialityName),

      consultType: "all",

      availability: buildAvailability(doc, selectedDays),
    }));
  }, [doctorwithAvailability, selectedDays, specialityName]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return doctors
      .filter((d) => type === "all" || d.consultType === type)
      .filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q)
      );
  }, [doctors, search, type]);

  // console.log("filtered doctor:", filtered)

  /* Navigate to appointment form with all context pre-filled */
  const goToAppointment = (docId, day = "") => {
    const p = new URLSearchParams({ docId });
    if (day) p.set("day", day);
    if (specialityId) p.set("prefillSpecialityId", specialityId);
    if (serviceId) p.set("prefillServiceId", serviceId);
    if (specialityName) p.set("prefillSpecialityName", specialityName);
    if (serviceName) p.set("prefillServiceName", serviceName);
    if (subServiceId) p.set("prefillSubServiceId", subServiceId);
    if (subServiceName) p.set("prefillSubServiceName", subServiceName);
    router.push(
      `/dashboard/appointmentCreation/addNew/docDetails?${p.toString()}`
    );
  };

  const handleDaySelect = (docId, dayItem) => {
    setSelectedDays((prev) => ({ ...prev, [`${docId}-${dayItem.day}`]: true }));
    goToAppointment(docId, dayItem.day);
  };

  const handleBook = (docId) => goToAppointment(docId);

  const isLoading = isDoctorsLoading;

  return (
    <PageWrapper>
      <div className="flex justify-between items-center pb-4 border-b">
        <div className="flex items-center gap-3">
          <BackButton />
          <div className="">
            <h1 className="text-3xl font-semibold capitalize text-neutral-700">
              {t("booking.create.title", {
                name: decodeURIComponent(specialityName),
              })}
            </h1>
            {serviceName && (
              <p className="text-sm text-gray-500 ">
                {t("booking.create.service")}{" "}
                <span className="font-medium text-primary capitalize">
                  {decodeURIComponent(serviceName)}
                </span>
              </p>
            )}
          </div>
        </div>

        <div className="min-w-90">
          <Input
            placeholder={t("booking.create.searchPlaceholder")}
            className="w-full"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      <div className="p-2">
        {/* Consult type filter */}
        <div className="mt-6 flex items-center gap-6">
          <p className="text-lg font-semibold">
            {t("booking.create.consultType")}
          </p>
          {[
            { val: "all", key: "all" },
            { val: "virtual", key: "virtual" },
            { val: "in-person", key: "inPerson" },
          ].map(({ val, key }) => (
            <label key={val} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="consultType"
                value={val}
                checked={type === val}
                onChange={() => setType(val)}
                className="accent-(--primary-red) cursor-pointer w-4 h-4"
              />
              <span className="capitalize text-sm">
                {t(`booking.create.consultTypes.${key}`)}
              </span>
            </label>
          ))}
        </div>

        {/* Legend */}
        <div className="p-2 mt-4 mb-6 flex flex-wrap items-center gap-6">
          {[
            {
              cls: "bg-green-700",
              label: t("booking.create.legend.available"),
            },
            {
              cls: "bg-gray-300",
              label: t("booking.create.legend.booked"),
            },
            {
              cls: "bg-(--primary-red)/20 border border-(--primary-red)",
              label: t("booking.create.legend.selected"),
            },
          ].map(({ cls, label }) => (
            <div key={label} className="flex items-center gap-2">
              <span className={`w-4 h-4 rounded ${cls}`} />
              <span className="text-sm text-gray-600">{label}</span>
            </div>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">
            {Array.from({ length: 6 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <p
            role="status"
            className="text-gray-500 py-20 px-4 text-center text-sm"
          >
            {hasNoMappedProviders
              ? t("booking.error.noMappedProviders")
              : apiMessage || t("booking.error.fallback")}
          </p>
        ) : filtered.length === 0 ? (
          <p className="text-gray-500 mt-16 text-center text-xl">
            {doctors.length === 0
              ? t("booking.error.noMappedProviders")
              : t("booking.create.emptyVirtual")}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-2">
            {filtered?.map((doctor) => (
              <DoctorAvailabilityCard
                key={doctor.id}
                name={doctor.name}
                doctorId={doctor.doctorId}
                specialty={doctor.specialty}
                profileImageUrl={doctor.profileImageUrl}
                availability={doctor.availability}
                onDaySelect={(day) => handleDaySelect(doctor.id, day)}
                onBack={() => handleBook(doctor.id)}
              />
            ))}
          </div>
        )}
      </div>
    </PageWrapper>
  );
};

export default CreatePage;
