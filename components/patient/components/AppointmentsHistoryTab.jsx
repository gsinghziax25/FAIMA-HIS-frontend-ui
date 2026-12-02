"use client";

import React from "react";
import { usePatientAppointmentHistoryQuery } from "@/features/api/appointmentApi";
import {
  Calendar,
  Clock3,
  UserRound,
  MapPin,
  Stethoscope,
  FileText,
  Video,
  Building2,
  ClipboardList,
} from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, formatTime12 } from "@/lib/i18n/format";

// Status badge: `label` is a key under patient.detail.appointments.status
const getStatus = (status) => {
  switch (status) {
    case 1:
      return {
        label: "1",
        className: "bg-blue-100 text-blue-700 border border-blue-700",
      };

    case 2:
      return {
        label: "2",
        className: "bg-green-100 text-green-700 border border-green-700",
      };

    case 3:
      return {
        label: "3",
        className: "bg-teal-100 text-teal-700 border border-teal-700",
      };

    case 4:
      return {
        label: "4",
        className: "bg-purple-100 text-purple-700 border border-purple-700",
      };

    case 5:
      return {
        label: "5",
        className: "bg-green-700 text-gray-100",
      };

    case 6:
      return {
        label: "6",
        className: "bg-red-100 text-red-700 border border-red-700",
      };

    case 7:
      return {
        label: "7",
        className: "bg-orange-100 text-orange-700 border border-orange-700",
      };

    case 8:
      return {
        label: "8",
        className: "bg-gray-400 text-gray-50",
      };

    default:
      return {
        label: "unknown",
        className: "bg-yellow-100 text-yellow-700 border border-yellow-700",
      };
  }
};
// Kept as a named export for existing importers; now language-aware.
export const formatTime = (date, lang = "en") => formatTime12(date, lang);

const InfoItem = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-600">
      <Icon size={16} />
    </div>
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="text-sm font-semibold text-slate-800">{value || "-"}</p>
    </div>
  </div>
);

const SkeletonCard = () => (
  <div className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5">
    <div className="mb-4 flex items-center justify-between">
      <div>
        <div className="mb-2 h-5 w-40 rounded bg-slate-200" />
        <div className="h-4 w-56 rounded bg-slate-100" />
      </div>
      <div className="h-7 w-24 rounded-full bg-slate-200" />
    </div>

    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-200" />
          <div className="flex-1">
            <div className="mb-2 h-3 w-16 rounded bg-slate-100" />
            <div className="h-4 w-28 rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const AppointmentsHistoryTab = ({ id }) => {
  const t = useT("patient");
  const fmt = useLocaleFormat();
  const { data: appointmentHistory = [], isLoading } =
    usePatientAppointmentHistoryQuery(id, { skip: !id });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!appointmentHistory.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-16">
        <div className="mb-4 rounded-full bg-white p-4 shadow-sm">
          <ClipboardList size={36} className="text-slate-400" />
        </div>

        <h3 className="text-lg font-semibold text-slate-700">
          {t("detail.appointments.noHistoryTitle")}
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          {t("detail.appointments.noHistoryText")}
        </p>
      </div>
    );
  }

  return (
    <div className="max-h-160 overflow-auto">
      <div className="space-y-4">
        {appointmentHistory.map((appt) => {
          const status = getStatus(appt.status);

          return (
            <div
              key={appt.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition-all duration-200 hover:border-gray-200 hover:shadow-md"
            >
              {/* Header */}
              <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">
                    {appt.appointmentNumber}
                  </h3>

                  <div className="mt-1 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-1.5">
                      <Calendar size={15} />
                      {fmt.date(appt.appointmentDate)}
                    </div>

                    <div className="flex items-center gap-1.5">
                      <Clock3 size={15} />
                      <bdi>{fmt.time(appt.startTime)}</bdi> - <bdi>{fmt.time(appt.endTime)}</bdi>
                    </div>
                  </div>
                </div>

                <span
                  className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${status.className}`}
                >
                  {t(`detail.appointments.status.${status.label}`)}
                </span>
              </div>

              {/* Body */}
              <div className="mt-5 grid gap-5 md:grid-cols-2">
                <InfoItem
                  icon={UserRound}
                  label={t("detail.appointments.provider")}
                  value={appt.providerName}
                />

                <InfoItem
                  icon={Stethoscope}
                  label={t("detail.appointments.speciality")}
                  value={appt.specialityName}
                />

                <InfoItem
                  icon={Building2}
                  label={t("detail.appointments.clinic")}
                  value={appt.clinicTypeName}
                />

                <InfoItem
                  icon={appt.appointmentType === "virtual" ? Video : MapPin}
                  label={t("detail.appointments.appointmentType")}
                  value={
                    appt.appointmentType
                      ? t(
                          `detail.appointments.type.${String(
                            appt.appointmentType
                          ).toLowerCase()}`,
                          { defaultValue: appt.appointmentType }
                        )
                      : ""
                  }
                />

                <InfoItem
                  icon={FileText}
                  label={t("detail.appointments.service")}
                  value={`${appt.serviceName} • ${appt.subServiceName}`}
                />

                <InfoItem
                  icon={MapPin}
                  label={t("detail.appointments.location")}
                  value={appt.locationName}
                />
              </div>

              {/* Notes */}
              {(appt.reasonForVisit || appt.notes) && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                        {t("detail.appointments.reasonForVisit")}
                      </p>
                      <p className="text-sm font-medium text-slate-700">
                        {appt.reasonForVisit || "-"}
                      </p>
                    </div>

                    <div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
                        {t("detail.appointments.clinicalNotes")}
                      </p>
                      <p className="text-sm text-slate-700">
                        {appt.notes || t("detail.appointments.noNotes")}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AppointmentsHistoryTab;
