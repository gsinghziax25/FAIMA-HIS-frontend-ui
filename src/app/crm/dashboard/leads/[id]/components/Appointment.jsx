"use client";

import React, { useMemo, useState } from "react";
import {
  useLeadAppointmentsQuery,
  useScheduleAppointmentMutation,
} from "@/features/api/leadApi";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/Dialog";
import AppointmentCard from "./AppointmentCard";
import { FiPlus } from "react-icons/fi";
import { usePatientsQuery } from "@/features/api/patientApi";
import { useAuth } from "@/hooks/useAuth";
import {
  useServiceMasterQuery,
  useSpecialityMasterQuery,
  useSubServiceMasterQuery,
} from "@/features/api/serviceMaster";
import {
  useDoctorAvailabilityMasterGetQuery,
  useDoctorsQuery,
} from "@/features/api/doctorApi";
import { useLocationsQuery } from "@/features/api/locationApi";
import { useClinicTypesQuery } from "@/features/api/clinicTypeApi";
import { useAppointmentsQuery } from "@/features/api/appointmentApi";
import AppointmentCalendar from "@/components/reuseableComponents/calander";
import { Button } from "@/components/ui/button";
import { FaCalendarAlt, FaUser } from "react-icons/fa";
import { showValidationError } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";

/* ─────────────────────────────────────────
   Helpers
───────────────────────────────────────── */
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
      hour12: false,
    });
  } catch {
    return null;
  }
};

const slotToHHMMSS = (slotLabel) => {
  if (!slotLabel) return null;
  const [time, period] = slotLabel.split(" ");
  const [rawH, rawM] = time.split(":").map(Number);
  let h = rawH;
  if (period === "PM" && rawH !== 12) h = rawH + 12;
  if (period === "AM" && rawH === 12) h = 0;
  return `${String(h).padStart(2, "0")}:${String(rawM).padStart(2, "0")}:00`;
};

const addMinutes = (hhmmss, mins) => {
  if (!hhmmss) return null;
  const [h, m] = hhmmss.split(":").map(Number);
  const totalMins = h * 60 + m + mins;
  const nh = Math.floor(totalMins / 60) % 24;
  const nm = totalMins % 60;
  return `${String(nh).padStart(2, "0")}:${String(nm).padStart(2, "0")}:00`;
};

// Slot values stay "08:30 AM" (they are matched against the shared calendar's booked slots);
// only the text shown on screen follows the UI language ("08:30 AM" / "08:30 ص").
const displaySlot = (slotLabel, lang) => {
  const hhmmss = slotToHHMMSS(slotLabel);
  if (!hhmmss) return slotLabel;
  const [h, m] = hhmmss.split(":").map(Number);
  return new Date(2000, 0, 1, h, m).toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const getLocalDow = (dateStr) => {
  const [y, mo, d] = dateStr.split("-").map(Number);
  return new Date(y, mo - 1, d).getDay();
};

/* ─────────────────────────────────────────
   SELECT FIELD helper
───────────────────────────────────────── */
const SelectField = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  required,
}) => {
  const t = useT("crm");
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-[#446986] rounded-lg px-3 py-2 text-sm bg-gray-100 text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#446986]"
      >
        <option value="">{placeholder || `${t("common.select")} ${label}`}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
};

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
const Appointment = ({ leadId, convertedAccountId }) => {
  const t = useT("crm");
  const { lang } = useLocaleFormat();
  const { user } = useAuth();
  const userId = user?.userData?.user?.id;

  // ── Lead appointments list ──
  const { data, isLoading } = useLeadAppointmentsQuery({ leadId });
  const appointments = data?.data || [];

  // ── Patient match ──
  const { data: patients } = usePatientsQuery();
  const patientData = patients?.data || [];
  const filteredPatients = patientData.filter(
    (p) => p.crmAccountId === convertedAccountId
  );
  const patientId = filteredPatients.length > 0 ? filteredPatients[0].id : null;

  // ── Schedule mutation ──
  const [scheduleAppointment, { isLoading: isScheduling }] =
    useScheduleAppointmentMutation();

  // ── HIS lookup data ──
  const { data: specialitiesData } = useSpecialityMasterQuery();
  const { data: doctorsData } = useDoctorsQuery();
  const { data: availabilityData } = useDoctorAvailabilityMasterGetQuery();
  const { data: locationsData } = useLocationsQuery();
  const { data: clinicTypesData } = useClinicTypesQuery();
  const { data: servicesData } = useServiceMasterQuery();
  const { data: subServicesData } = useSubServiceMasterQuery();
  const { data: appointmentsData } = useAppointmentsQuery();

  // ── Modal state ──
  const [open, setOpen] = useState(false);

  // ── Appointment form ──
  const [apptDate, setApptDate] = useState(null);
  const [apptTimeSlot, setApptTimeSlot] = useState(null);
  const [apptForm, setApptForm] = useState({
    specialityId: "",
    serviceId: "",
    subServiceId: "",
    providerId: "",
    locationId: "",
    clinicTypeId: "",
    reasonForVisit: "",
    notes: "",
    duration: "30",
  });

  /* ── Derived option lists ── */
  const specialityOptions = useMemo(
    () =>
      (specialitiesData?.data || []).map((s) => ({
        label: s.specialityName,
        value: s.id,
      })),
    [specialitiesData]
  );

  const doctorOptions = useMemo(
    () =>
      (doctorsData?.data || []).map((d) => ({
        label:
          d.providerName || `${d.firstName || ""} ${d.lastName || ""}`.trim(),
        value: d.id,
      })),
    [doctorsData]
  );

  const serviceOptions = useMemo(() => {
    if (!servicesData?.data) return [];
    const filtered = apptForm.specialityId
      ? servicesData.data.filter(
          (s) =>
            s.specialityId === apptForm.specialityId &&
            s.isActive &&
            !s.isDelete
        )
      : servicesData.data.filter((s) => s.isActive && !s.isDelete);
    return filtered.map((s) => ({
      label: s.serviceName || s.name,
      value: s.id,
    }));
  }, [servicesData, apptForm.specialityId]);

  const subServiceOptions = useMemo(() => {
    if (!subServicesData?.data || !apptForm.serviceId) return [];
    return subServicesData.data
      .filter(
        (ss) =>
          ss.serviceId === apptForm.serviceId && ss.isActive && !ss.isDelete
      )
      .map((ss) => ({ label: ss.subServiceName || ss.name, value: ss.id }));
  }, [subServicesData, apptForm.serviceId]);

  const locationOptions = useMemo(
    () =>
      (locationsData?.data || []).map((l) => ({
        label: l.locationName,
        value: l.id,
      })),
    [locationsData]
  );

  const clinicTypeOptions = useMemo(
    () =>
      (clinicTypesData?.data || []).map((ct) => ({
        label: ct.clinicTypeName,
        value: ct.id,
      })),
    [clinicTypesData]
  );

  // ── Doctor availability for calendar ──
  const selectedDoctorAvailability = useMemo(() => {
    if (!availabilityData?.data || !apptForm.providerId) return [];
    const map = {};
    availabilityData.data
      .filter((a) => a.providerId === apptForm.providerId)
      .forEach((a) => {
        const day = DAY_NUM_TO_NAME[a.dayOfWeek];
        if (day)
          map[day] = {
            isAvailable: a.isActive,
            startTime: fmtTime(a.startTime),
            endTime: fmtTime(a.endTime),
            duration: a.duration,
            dayOfWeek: a.dayOfWeek,
          };
      });
    return DISPLAY_DAYS.map((day) => ({
      day,
      isAvailable: map[day]?.isAvailable || false,
      startTime: map[day]?.startTime,
      endTime: map[day]?.endTime,
      duration: map[day]?.duration,
      dayOfWeek: map[day]?.dayOfWeek,
    }));
  }, [availabilityData, apptForm.providerId]);

  const availableDayNumbers = useMemo(
    () =>
      selectedDoctorAvailability
        .filter((d) => d.isAvailable)
        .map((d) => {
          const nameToNum = {
            Sun: 0,
            Mon: 1,
            Tue: 2,
            Wed: 3,
            Thu: 4,
            Fri: 5,
            Sat: 6,
          };
          return nameToNum[d.day];
        }),
    [selectedDoctorAvailability]
  );

  const bookedDates = useMemo(() => {
    const list = Array.isArray(appointmentsData)
      ? appointmentsData
      : (appointmentsData?.data ?? []);
    return list
      .filter(
        (apt) =>
          apt.providerId === apptForm.providerId && apt.status !== "cancelled"
      )
      .map((apt) => ({ date: apt.appointmentDate, timeSlot: apt.startTime }));
  }, [appointmentsData, apptForm.providerId]);

  // ── Time slot generation ──
  const timeSlotOptions = useMemo(() => {
    if (!apptDate || !apptForm.providerId) return [];
    const dow = getLocalDow(apptDate);
    const dayName = DAY_NUM_TO_NAME[dow];
    const dayInfo = selectedDoctorAvailability.find((d) => d.day === dayName);
    if (!dayInfo?.isAvailable || !dayInfo.startTime || !dayInfo.endTime)
      return [];
    if (dayInfo.startTime === dayInfo.endTime) return [];

    const duration =
      parseInt(apptForm.duration) || parseInt(dayInfo.duration) || 30;
    const parseHHMM = (t) => {
      const p = t.split(":");
      return { h: parseInt(p[0], 10), m: parseInt(p[1], 10) };
    };
    const { h: sh, m: sm } = parseHHMM(dayInfo.startTime);
    const { h: eh, m: em } = parseHHMM(dayInfo.endTime);

    const ref = new Date();
    const cur = new Date(ref);
    cur.setHours(sh, sm, 0, 0);
    const endT = new Date(ref);
    endT.setHours(eh, em, 0, 0);
    if (cur >= endT) return [];

    const slots = [];
    while (cur < endT) {
      const label = cur.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      const isBooked = bookedDates.some((b) => {
        const bd = new Date(b.date).toISOString().split("T")[0];
        return bd === apptDate && b.timeSlot === label;
      });
      if (!isBooked) slots.push({ label, value: label });
      cur.setMinutes(cur.getMinutes() + duration);
    }
    return slots;
  }, [
    apptDate,
    apptForm.providerId,
    apptForm.duration,
    selectedDoctorAvailability,
    bookedDates,
  ]);

  /* ── Handlers ── */
  const handleApptFormChange = (key, value) => {
    setApptForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "specialityId") {
        next.serviceId = "";
        next.subServiceId = "";
      }
      if (key === "serviceId") next.subServiceId = "";
      if (key === "providerId") {
        setApptDate(null);
        setApptTimeSlot(null);
      }
      return next;
    });
  };

  const resetForm = () => {
    setApptForm({
      specialityId: "",
      serviceId: "",
      subServiceId: "",
      providerId: "",
      locationId: "",
      clinicTypeId: "",
      reasonForVisit: "",
      notes: "",
      duration: "30",
    });
    setApptDate(null);
    setApptTimeSlot(null);
  };

  const handleSubmit = async () => {
    if (!apptDate || !apptTimeSlot) {
      showValidationError(t("leadsB.appointment.validation.dateSlot"));
      return;
    }
    if (!apptForm.specialityId) {
      showValidationError(t("leadsB.appointment.validation.speciality"));
      return;
    }
    if (!apptForm.providerId) {
      showValidationError(t("leadsB.appointment.validation.provider"));
      return;
    }

    const startHHMMSS = slotToHHMMSS(apptTimeSlot);
    const endHHMMSS = addMinutes(
      startHHMMSS,
      parseInt(apptForm.duration) || 30
    );

    const getUserId = () => {
      try {
        const raw = localStorage.getItem("hisuser");
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return (
          parsed?.userData?.user?.id || parsed?.userData?.user?.nameid || null
        );
      } catch {
        return null;
      }
    };

    const payload = {
      patientId: patientId || null,
      providerId: apptForm.providerId || null,
      specialityId: apptForm.specialityId || null,
      locationId: apptForm.locationId || null,
      clinicTypeId: apptForm.clinicTypeId || null,
      serviceId: apptForm.serviceId || null,
      subServiceId: apptForm.subServiceId || null,
      appointmentDate: new Date(apptDate).toISOString(),
      startTime: startHHMMSS,
      endTime: endHHMMSS,
      reasonForVisit: apptForm.reasonForVisit || "",
      notes: apptForm.notes || "",
      bookedBy: userId || getUserId() || null,
    };

    try {
      await scheduleAppointment({ leadId, payload }).unwrap();
      setOpen(false);
      resetForm();
    } catch (err) {
      console.error("Schedule appointment error:", err);
    }
  };

  if (isLoading) {
    return <div className="p-6">{t("leadsB.appointment.loading")}</div>;
  }

  return (
    <div className="p-2 min-h-100 rounded-xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">{t("leadsB.appointment.title")}</h2>
        <button
          onClick={() => setOpen(true)}
          className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg flex items-center gap-2 shadow transition-colors"
        >
          <FiPlus />
          {t("leadsB.appointment.newAppointment")}
        </button>
      </div>

      {/* Appointment cards */}
      {appointments.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-gray-400 text-sm border border-dashed rounded-xl">
          <FaCalendarAlt className="text-4xl mb-3 opacity-20" />
          <p className="font-medium">{t("leadsB.appointment.empty.title")}</p>
          <p className="text-xs mt-1">{t("leadsB.appointment.empty.hint")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2 flex-wrap">
          {appointments.map((item) => (
            <AppointmentCard key={item.appointmentId} item={item} />
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════
                APPOINTMENT MODAL
            ════════════════════════════════════== */}
      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (!v) resetForm();
        }}
      >
        <DialogContent
          className="max-w-5xl w-full max-h-[90vh] overflow-y-auto p-0"
          showCloseButton={true}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          {/* Modal Header */}
          <DialogHeader className="bg-[#152B40] text-white px-6 py-4 rounded-t-lg">
            <DialogTitle className="text-white text-lg flex items-center gap-2">
              <FaCalendarAlt />
              {t("leadsB.appointment.schedule")}
            </DialogTitle>
          </DialogHeader>

          <div className="p-6 space-y-6">
            {/* ── Clinical Information ── */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
                {t("leadsB.appointment.sections.clinical")}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SelectField
                  label={t("leadsB.appointment.fields.speciality")}
                  required
                  value={apptForm.specialityId}
                  onChange={(v) => handleApptFormChange("specialityId", v)}
                  options={specialityOptions}
                  placeholder={t("leadsB.appointment.placeholders.speciality")}
                />
                <SelectField
                  label={t("leadsB.appointment.fields.service")}
                  value={apptForm.serviceId}
                  onChange={(v) => handleApptFormChange("serviceId", v)}
                  options={serviceOptions}
                  placeholder={t("leadsB.appointment.placeholders.service")}
                />
                <SelectField
                  label={t("leadsB.appointment.fields.subService")}
                  value={apptForm.subServiceId}
                  onChange={(v) => handleApptFormChange("subServiceId", v)}
                  options={subServiceOptions}
                  placeholder={t("leadsB.appointment.placeholders.subService")}
                />
              </div>
            </div>

            {/* ── Provider & Location ── */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
                {t("leadsB.appointment.sections.providerLocation")}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SelectField
                  label={t("leadsB.appointment.fields.provider")}
                  required
                  value={apptForm.providerId}
                  onChange={(v) => handleApptFormChange("providerId", v)}
                  options={doctorOptions}
                  placeholder={t("leadsB.appointment.placeholders.provider")}
                />
                <SelectField
                  label={t("leadsB.appointment.fields.location")}
                  required
                  value={apptForm.locationId}
                  onChange={(v) => handleApptFormChange("locationId", v)}
                  options={locationOptions}
                  placeholder={t("leadsB.appointment.placeholders.location")}
                />
                <SelectField
                  label={t("leadsB.appointment.fields.clinicType")}
                  required
                  value={apptForm.clinicTypeId}
                  onChange={(v) => handleApptFormChange("clinicTypeId", v)}
                  options={clinicTypeOptions}
                  placeholder={t("leadsB.appointment.placeholders.clinicType")}
                />
              </div>
            </div>

            {/* ── Duration ── */}
            <div className="flex items-center gap-6">
              <p className="text-sm font-semibold text-gray-700">
                {t("leadsB.appointment.duration")}
              </p>
              <div className="flex gap-3">
                {["15", "30", "45", "60"].map((d) => (
                  <label
                    key={d}
                    className="flex items-center gap-2 cursor-pointer text-sm"
                  >
                    <input
                      type="radio"
                      name="appt-duration"
                      value={d}
                      checked={apptForm.duration === d}
                      onChange={() => handleApptFormChange("duration", d)}
                      className="accent-red-500 w-4 h-4"
                    />
                    <bdi>{d}</bdi> {t("leadsB.appointment.min")}
                  </label>
                ))}
              </div>
            </div>

            {/* ── Calendar + Time Slots ── */}
            {apptForm.providerId ? (
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3 border-b pb-2">
                  {t("leadsB.appointment.sections.dateTime")}
                </p>

                {/* Doctor availability strip */}
                {selectedDoctorAvailability.length > 0 && (
                  <div className="flex items-center gap-1 mb-4 flex-wrap">
                    <span className="px-3 py-1.5 text-xs rounded-s-md bg-red-500 text-white font-medium">
                      {t("leadsB.appointment.available")}
                    </span>
                    {selectedDoctorAvailability.map((day, idx) => (
                      <span
                        key={day.day}
                        className={`px-3 py-1.5 text-xs border-t border-b ${idx === selectedDoctorAvailability.length - 1 ? "rounded-e-md border-e" : ""} border-red-300 ${!day.isAvailable ? "bg-gray-200 text-gray-400" : "bg-white text-red-500 font-medium"}`}
                        title={
                          day.isAvailable
                            ? `${day.startTime} – ${day.endTime}`
                            : t("leadsB.appointment.notAvailable")
                        }
                      >
                        {t(`leadsB.appointment.days.${keySlug(day.day)}`, {
                          defaultValue: day.day,
                        })}
                      </span>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Calendar */}
                  <AppointmentCalendar
                    availableDays={availableDayNumbers}
                    onDateSelect={(d) => {
                      setApptDate(d);
                      setApptTimeSlot(null);
                    }}
                    selectedDate={apptDate}
                    bookedDates={bookedDates}
                  />

                  {/* Time Slots */}
                  <div>
                    {apptDate ? (
                      <>
                        <p className="text-sm font-medium text-gray-700 mb-3">
                          {t("leadsB.appointment.slotsFor")}{" "}
                          <span className="text-red-500 font-semibold">
                            {new Date(
                              apptDate + "T00:00:00"
                            ).toLocaleDateString(dateLocale(lang), {
                              weekday: "long",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                        </p>
                        {timeSlotOptions.length === 0 ? (
                          <p className="text-gray-400 text-sm py-8 text-center border border-dashed rounded-lg">
                            {t("leadsB.appointment.noSlots")}
                          </p>
                        ) : (
                          <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                            {timeSlotOptions.map((slot) => (
                              <button
                                key={slot.value}
                                type="button"
                                onClick={() => setApptTimeSlot(slot.value)}
                                className={`py-2 px-2 text-xs rounded-md border transition-all cursor-pointer font-medium ${
                                  apptTimeSlot === slot.value
                                    ? "bg-red-500 text-white border-red-500 shadow-md"
                                    : "bg-white text-gray-700 border-gray-200 hover:border-red-300 hover:text-red-500"
                                }`}
                              >
                                <bdi>{displaySlot(slot.label, lang)}</bdi>
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full min-h-40 text-gray-400 text-sm border border-dashed rounded-lg">
                        <FaCalendarAlt className="text-3xl mb-2 opacity-30" />
                        <p>{t("leadsB.appointment.selectDateHint")}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Selected summary */}
                {apptDate && apptTimeSlot && (
                  <div className="mt-4 bg-blue-50 border border-blue-200 rounded-lg px-4 py-3 text-sm text-blue-700">
                    <span className="font-semibold">{t("leadsB.appointment.selected")}: </span>
                    {new Date(apptDate + "T00:00:00").toLocaleDateString(
                      dateLocale(lang),
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                    {" "}{t("leadsB.appointment.at")}{" "}
                    <span className="font-semibold">
                      <bdi>{displaySlot(apptTimeSlot, lang)}</bdi>
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-gray-400 text-sm border border-dashed rounded-lg">
                <FaUser className="text-4xl mb-2 opacity-20" />
                <p>{t("leadsB.appointment.selectProviderHint")}</p>
              </div>
            )}

            {/* ── Reason for Visit ── */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                {t("leadsB.appointment.reasonForVisit")}
              </label>
              <input
                type="text"
                placeholder={t("leadsB.appointment.reasonPlaceholder")}
                value={apptForm.reasonForVisit}
                onChange={(e) =>
                  handleApptFormChange("reasonForVisit", e.target.value)
                }
                className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300"
              />
            </div>

            {/* ── Notes ── */}
            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">
                {t("leadsB.appointment.notes")}
              </label>
              <textarea
                rows={3}
                placeholder={t("leadsB.appointment.notesPlaceholder")}
                value={apptForm.notes}
                onChange={(e) => handleApptFormChange("notes", e.target.value)}
                className="w-full border border-gray-200 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-300 resize-none"
              />
            </div>

            {/* ── Patient context note ── */}
            {!patientId && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg px-4 py-3 text-sm text-yellow-700">
                <span className="font-semibold">{t("leadsB.appointment.noPatient.label")}</span>{" "}
                {t("leadsB.appointment.noPatient.text")}
              </div>
            )}

            {/* ── Modal Footer ── */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => {
                  setOpen(false);
                  resetForm();
                }}
              >
                {t("common.cancel")}
              </Button>
              <Button
                variant="danger"
                onClick={handleSubmit}
                disabled={isScheduling}
              >
                {isScheduling ? t("leadsB.appointment.scheduling") : t("leadsB.appointment.schedule")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Appointment;
