"use client";

import { useEffect, useMemo } from "react";
import AppointmentCalendar from "@/components/reuseableComponents/calander";
import { useLazyGetAvailableSlotsQuery } from "@/features/api/opdWorkflowApi";
import { useDoctorWithAvailabilityQuery } from "@/features/api/doctorApi";
import { useT } from "@/lib/i18n/useT";

// Expands each availability window (startDate/endDate + weekday list) into concrete yyyy-mm-dd
// strings, from today (or the window start) through endDate.
const buildAvailableDates = (availability) => {
  const dates = new Set();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  (availability || []).forEach((entry) => {
    const days = entry?.availableDays || [];
    if (!days.length) return;

    const start = new Date(entry.startDate);
    const end = new Date(entry.endDate);
    if (isNaN(start) || isNaN(end)) return;

    const cursor = new Date(Math.max(start.getTime(), today.getTime()));
    cursor.setHours(0, 0, 0, 0);

    while (cursor <= end) {
      if (days.includes(cursor.getDay())) {
        const y = cursor.getFullYear();
        const m = String(cursor.getMonth() + 1).padStart(2, "0");
        const d = String(cursor.getDate()).padStart(2, "0");
        dates.add(`${y}-${m}-${d}`);
      }
      cursor.setDate(cursor.getDate() + 1);
    }
  });

  return Array.from(dates);
};

const toLocalDateStr = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const slotLabelOf = (date, slotTime) =>
  new Date(`${date}T${slotTime}`).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

// The referred doctor's REAL schedule: their available dates, and for a chosen date the free slots
// (the same availability + slot APIs the appointment booking uses). `value` is
// { date: "yyyy-mm-dd" | null, slotTime: "HH:mm:ss" | null }; onChange is called with the new value.
// Used when a referral is created (a slot is mandatory for an internal referral) and by the
// Referral Desk booking dialog, so both book the same way.
export default function ReferralSlotPicker({ providerId, value, onChange, active = true }) {
  const t = useT("opd");
  const date = value?.date || null;
  const slotTime = value?.slotTime || null;

  const { data: availabilityResponse, isFetching: availabilityLoading } = useDoctorWithAvailabilityQuery(
    { providerId },
    { skip: !active || !providerId }
  );
  const [fetchSlots, { data: slotsResponse, isFetching: slotsLoading }] = useLazyGetAvailableSlotsQuery();

  const availableDates = useMemo(
    () => buildAvailableDates(availabilityResponse?.data ?? availabilityResponse),
    [availabilityResponse]
  );

  const rawSlots = useMemo(() => {
    const data = slotsResponse?.data ?? slotsResponse;
    return data?.availableSlots ?? [];
  }, [slotsResponse]);

  // Shaped for AppointmentCalendar, which expects slotStart as a full ISO datetime.
  // const calendarSlots = useMemo(
  //   () => (date ? rawSlots.map((s) => ({ ...s, slotStart: `${date}T${s.slotTime}` })) : []),
  //   [rawSlots, date]
  // );

  const calendarSlots = useMemo(() => {
    if (!date) return [];
    const now = new Date();
    const isToday = date === toLocalDateStr(now);

    return rawSlots
      .map((s) => ({ ...s, slotStart: `${date}T${s.slotTime}` }))
      .filter((s) => !isToday || new Date(s.slotStart) > now);
  }, [rawSlots, date]);

  // A different doctor means a different schedule: forget the previous date / slot.
  useEffect(() => {
    onChange?.({ date: null, slotTime: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [providerId]);

  const handleDateSelect = (d) => {
    onChange?.({ date: d, slotTime: null });
    if (d && providerId) fetchSlots({ providerId, date: d });
  };

  // const handleSlotSelect = (label) => {
  //   const matched = rawSlots.find((s) => slotLabelOf(date, s.slotTime) === label);
  //   onChange?.({ date, slotTime: matched ? matched.slotTime : null });
  // };

  const handleSlotSelect = (label) => {
    const matched = calendarSlots.find((s) => slotLabelOf(date, s.slotTime) === label);
    onChange?.({ date, slotTime: matched ? matched.slotTime : null });
  };

  if (!providerId) return null;
  if (availabilityLoading) {
    return <p className="text-sm text-slate-500">{t("referralDesk.dialog.loadingAvailability")}</p>;
  }
  if (availableDates.length === 0) {
    return <p className="text-sm text-amber-700">{t("referralDesk.dialog.noAvailability")}</p>;
  }
  return (
    <div>
      <AppointmentCalendar
        availableDates={availableDates}
        selectedDate={date}
        onDateSelect={handleDateSelect}
        slotByDate={calendarSlots}
        selectedTimeSlot={slotTime ? slotLabelOf(date, slotTime) : null}
        onTimeSlotSelect={handleSlotSelect}
      />
      {date && slotsLoading && <p className="mt-2 text-sm text-slate-500">{t("referralDesk.dialog.loadingSlots")}</p>}
    </div>
  );
}
