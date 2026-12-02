"use client";

import React from "react";
import {
  User,
  Calendar,
  Clock3,
  Stethoscope,
  Building2,
  Hash,
} from "lucide-react";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const statusStyles = {
  Scheduled: "bg-slate-100 text-slate-700",
  Confirmed: "bg-emerald-100 text-emerald-700",
  "Checked In": "bg-cyan-100 text-cyan-700",
  "In Progress": "bg-violet-100 text-violet-700",
  Completed: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
  Rescheduled: "bg-amber-100 text-amber-700",
  "No Show": "bg-gray-200 text-gray-700",
};

const DetailItem = ({ icon: Icon, label, value, ltr = false }) => (
  <div className="flex items-start gap-3">
    <Icon size={16} className="mt-0.5 text-gray-400" />

    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-sm font-medium text-gray-900">
        {value ? ltr ? <bdi>{value}</bdi> : value : "—"}
      </p>
    </div>
  </div>
);

export default function AppointmentInfoCard({ row }) {
  const t = useT("appointment");

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 capitalize">
            {row?.name}
          </h3>

          <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
            <Hash size={14} />
            <bdi>{row?.appointmentNumber}</bdi>
          </div>
        </div>

        <span
          className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-medium ${
            statusStyles[row?.status] ||
            "bg-gray-100 text-gray-700"
          }`}
        >
          {row?.status
            ? t(`status.${keySlug(row.status)}`, { defaultValue: row.status })
            : row?.status}
        </span>
      </div>

      {/* Appointment Time */}
      <div className="grid gap-4 border-b border-gray-100 p-5 md:grid-cols-3">
        <div>
          <div className="mb-1 flex items-center gap-2 text-gray-500">
            <Calendar size={15} />
            <span className="text-xs uppercase tracking-wide">
              {t("info.date")}
            </span>
          </div>

          <p className="font-medium text-gray-900">
            <bdi>{row?.appointmentDate}</bdi>
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center gap-2 text-gray-500">
            <Clock3 size={15} />
            <span className="text-xs uppercase tracking-wide">
              {t("info.startTime")}
            </span>
          </div>

          <p className="font-medium text-gray-900">
            <bdi>{row?.startTime}</bdi>
          </p>
        </div>

        <div>
          <div className="mb-1 flex items-center gap-2 text-gray-500">
            <Clock3 size={15} />
            <span className="text-xs uppercase tracking-wide">
              {t("info.endTime")}
            </span>
          </div>

          <p className="font-medium text-gray-900">
            <bdi>{row?.endTime}</bdi>
          </p>
        </div>
      </div>

      {/* Details */}
      <div className="grid gap-5 p-5 md:grid-cols-2 lg:grid-cols-4">
        <DetailItem
          icon={User}
          label={t("info.patientPhone")}
          value={row?.phone}
          ltr
        />

        <DetailItem
          icon={Stethoscope}
          label={t("info.doctor")}
          value={row?.doctor}
        />

        <DetailItem
          icon={Building2}
          label={t("info.department")}
          value={row?.department}
        />

        <DetailItem
          icon={Hash}
          label={t("info.appointmentId")}
          value={row?.appointmentNumber}
          ltr
        />
      </div>
    </div>
  );
}
