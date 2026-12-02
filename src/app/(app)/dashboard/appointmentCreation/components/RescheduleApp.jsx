"use client";
import AppointmentCalendar from "@/components/reuseableComponents/calander";
import {
  useProviderBySpecialityQuery,
  useRescheduleAppointmentMutation,
} from "@/features/api/appointmentApi";
import {
  useDoctorBySubServiceIdQuery,
  useGetProviderAvailabilityByDateQuery,
  useGetProviderAvailabilityQuery,
  useLazyProviderAvailabilityBySubServiceQuery,
} from "@/features/api/doctorApi";
import {
  useLocationMappingQuery,
  useLocationsQuery,
} from "@/features/api/locationApi";
import { showAlert } from "@/utils/sweetalert";
import React from "react";
import { useEffect } from "react";
import { useMemo } from "react";
import { useState } from "react";
import { FaTimes } from "react-icons/fa";
import AppointmentInfoCard from "./AppointmentInfoCard";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, dateLocale } from "@/lib/i18n/format";

const toLocalDateStr = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate()
  ).padStart(2, "0")}`;

const RescheduleApp = ({ isOpen, row, onClose }) => {
  const t = useT("appointment");
  const { lang } = useLocaleFormat();
  const [form, setForm] = useState({
    providerId: "",
    locationId: "",

    selectedDate: "",
    selectedSlot: null,

    startTime: "",
    endTime: "",

    rescheduleReason: "",
  });
  const [selectedStripDay, setSelectedStripDay] = useState(null);

  const [rescheduleAppointment, { isLoading }] =
    useRescheduleAppointmentMutation();

  const { data: providersData } = useDoctorBySubServiceIdQuery(
    { subServiceId: row?.subServiceId },
    {
      skip: !row?.subServiceId,
    }
  );
  const { data: availabilityDay, isLoading: loadingAvailableDay } =
    useGetProviderAvailabilityQuery(
      {
        providerId: form.providerId,
        day: selectedStripDay,
        subServiceId: row?.subServiceId,
      },
      {
        skip:
          !form.providerId || !row?.subServiceId || selectedStripDay === null,
      }
    );

  const { data: locationsData } = useLocationsQuery();
  const { data: locationMappingData } = useLocationMappingQuery();
  const [getProviderAvailability, { data: availableDayOfWeek }] =
    useLazyProviderAvailabilityBySubServiceQuery();

  const { data: availabilityByDateData } =
    useGetProviderAvailabilityByDateQuery(
      {
        providerId: form.providerId,
        subServiceId: row?.subServiceId,
        date: form.selectedDate,
      },
      {
        skip: !form.providerId || !form.selectedDate || !row?.subServiceId,
      }
    );

  const providers = providersData?.data || [];
  const locations = locationsData?.data || [];
  const slotByDate = availabilityByDateData?.[0]?.slots || [];

  // console.log("slotByDate", slotByDate);
  // const transformedSlots = useMemo(() => {
  //   if (!slotByDate.length) return [];

  //   const now = new Date();

  //   // Selected appointment date
  //   const selectedDate = new Date(form.selectedDate);

  //   // Check whether selected date is today
  //   const isToday =
  //     now.getFullYear() === selectedDate.getFullYear() &&
  //     now.getMonth() === selectedDate.getMonth() &&
  //     now.getDate() === selectedDate.getDate();

  //   return slotByDate.map((slot) => {
  //     if (!isToday) return slot;

  //     const slotStart = new Date(slot.slotStart);

  //     return {
  //       ...slot,
  //       isAvailable: slot.isAvailable && slotStart >= now,
  //     };
  //   });
  // }, [slotByDate, form.selectedDate]);


  const transformedSlots = useMemo(() => {
    if (!slotByDate.length) return [];

    const now = new Date();
    const isToday = form.selectedDate === toLocalDateStr(now);

    // Future dates: unchanged. Today: hide slots that have already started.
    if (!isToday) return slotByDate;
    return slotByDate.filter((slot) => new Date(slot.slotStart) >= now);
  }, [slotByDate, form.selectedDate]);

  useEffect(() => {
    if (!row) return;

    setForm({
      providerId: row.providerId,
      locationId: row.locationId,

      selectedDate: row.__raw.appointmentDate.split("T")[0],

      selectedSlot: null,
      startTime: row.__raw.startTime,
      endTime: row.__raw.endTime,

      rescheduleReason: "",
    });
  }, [row]);

  useEffect(() => {
    if (form.providerId && row?.subServiceId) {
      getProviderAvailability({
        providerId: form.providerId,
        subServiceId: row.subServiceId,
      });
    }
  }, [form.providerId, row]);

  const stripAvailability = useMemo(() => {
    const availableDays = availableDayOfWeek?.[0]?.availableDays || [];

    // 4 Jan 2026 is a Sunday, so day 0..6 maps onto Sun..Sat in the UI language.
    const weekdayFmt = new Intl.DateTimeFormat(dateLocale(lang), {
      weekday: "short",
    });

    return [0, 1, 2, 3, 4, 5, 6].map((dayNumber) => ({
      day: weekdayFmt.format(new Date(2026, 0, 4 + dayNumber)),
      dayNumber,
      isAvailable: availableDays.includes(dayNumber),
    }));
  }, [availableDayOfWeek, lang]);

  const availableDate =
    availabilityDay?.map((item) => item.startTime.split("T")[0]) || [];

  const locationOptions = useMemo(() => {
    if (
      !locationsData?.data ||
      !locationMappingData?.data ||
      !form.providerId ||
      !row?.specialityId
    ) {
      return [];
    }

    const validLocationIds = new Set(
      locationMappingData.data
        .filter(
          (m) =>
            m.providerId === form.providerId &&
            m.specialityId === row.specialityId &&
            m.isActive &&
            !m.isDelete
        )
        .map((m) => m.locationId)
    );

    return locationsData.data.filter((loc) => validLocationIds.has(loc.id));
  }, [locationsData, locationMappingData, form.providerId, row?.specialityId]);

  const handleSubmit = async () => {
    const matchedSlot = slotByDate.find((slot) => {
      // NOTE: must stay "en-US" -- AppointmentCalendar (shared component) builds the
      // selected-slot label with the same en-US format, so the two must match exactly.
      const label = new Date(slot.slotStart).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });

      return label === form.selectedSlot;
    });
    // console.log("selectedSlot", form.selectedSlot);
    // console.log("matchedSlot", matchedSlot);
    if (!matchedSlot) {
      showAlert("error", t("reschedule.invalidSlot"));
      return;
    }
    const payload = {
      appointmentId: row.id,
      newAppointmentDate: new Date(form.selectedDate).toISOString(),
      newStartTime: matchedSlot.slotStart,
      newEndTime: matchedSlot.slotEnd,
      newProviderId: form.providerId,
      newLocationId: form.locationId,
      rescheduleReason: form.rescheduleReason,
    };

    try {
      await rescheduleAppointment(payload).unwrap();
      showAlert("success", t("reschedule.success"));

      onClose();
    } catch (error) {
      showAlert(
        "error",
        error?.data?.message || t("reschedule.failed")
      );
    }
  };
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-100 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-[.2rem]"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-4xl lg:max-w-5xl border-0 bg-white rounded-t-3xl sm:rounded-xl overflow-hidden shadow-md max-h-[95vh] flex flex-col"
      >
        {/* Header */}
        <div className="flex justify-between items-center px-4 py-5 border-b bg-(--primary-hover) text-white">
          <h2 className="font-semibold text-lg">{t("reschedule.title")}</h2>

          <button
            type="button"
            aria-label={t("common.close")}
            onClick={onClose}
          >
            <FaTimes />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6 overflow-y-auto">
          {/* Appointment Info */}
          <AppointmentInfoCard row={row} />

          {/* Reschedule Form */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">
                {t("reschedule.doctor")} <span className="text-red-500">*</span>
              </label>

              <select
                className="w-full border rounded-lg px-3 py-2"
                value={form.providerId}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    providerId: e.target.value,
                    selectedDate: "",
                    selectedSlot: null,
                  }))
                }
              >
                <option value="">{t("reschedule.doctorPlaceholder")}</option>

                {providers.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.providerName}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-1">
              <label className="text-sm font-medium">
                {t("reschedule.location")} <span className="text-red-500">*</span>
              </label>
              <select
                disabled={!locationOptions.length}
                className={`w-full border rounded-lg px-3 py-2 ${!locationOptions.length
                    ? "bg-gray-100 text-gray-500 cursor-not-allowed"
                    : ""
                  }`}
                value={form.locationId}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    locationId: e.target.value,
                  }))
                }
              >
                <option value="">
                  {locationOptions.length
                    ? t("reschedule.locationPlaceholder")
                    : t("reschedule.noLocation")}
                </option>

                {locationOptions.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.locationName}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-4 col-span-2">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h4 className="text-sm font-semibold text-gray-800">
                    {t("reschedule.selectDay")}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {t("reschedule.selectDayHint")}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {stripAvailability.map((d) => (
                  <button
                    key={d.dayNumber}
                    type="button"
                    disabled={!d.isAvailable}
                    onClick={() => setSelectedStripDay(d.dayNumber)}
                    className={`
                    px-4 py-3
                    rounded-xl
                    border
                    text-sm
                    font-medium
                    transition-all duration-200

          ${!d.isAvailable
                        ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                        : selectedStripDay === d.dayNumber
                          ? "bg-(--primary-red) text-white border-(--primary-red) shadow-md scale-105"
                          : "bg-white text-gray-700 border-gray-300 hover:border-(--primary-red) hover:text-(--primary-red) hover:bg-red-50"
                      }
        `}
                  >
                    <div>{d.day}</div>

                    <div className="text-[11px] opacity-80">
                      {d.isAvailable
                        ? t("reschedule.available")
                        : t("reschedule.unavailable")}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2">
              <AppointmentCalendar
                availableDates={availableDate}
                selectedDate={form.selectedDate}
                // slotByDate={slotByDate}
                slotByDate={transformedSlots}
                selectedTimeSlot={form.selectedSlot}
                onDateSelect={(date) =>
                  setForm((p) => ({
                    ...p,
                    selectedDate: date,
                    selectedSlot: null,
                  }))
                }
                onTimeSlotSelect={(slot) =>
                  setForm((p) => ({
                    ...p,
                    selectedSlot: slot,
                  }))
                }
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-sm font-medium mb-1">
                {t("reschedule.reason")}
              </label>

              <textarea
                rows={4}
                className="w-full border rounded-lg px-3 py-2"
                value={form.rescheduleReason}
                placeholder={t("reschedule.reasonPlaceholder")}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    rescheduleReason: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          {/* Footer */}

          <div className="flex justify-end gap-3">
            <button onClick={onClose} className="px-4 py-2 border rounded-lg">
              {t("common.cancel")}
            </button>

            <button
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-4 py-2 bg-[#446986] text-white rounded-lg"
            >
              {isLoading ? t("reschedule.submitting") : t("reschedule.submit")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RescheduleApp;
