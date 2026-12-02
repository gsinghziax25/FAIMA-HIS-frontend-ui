"use client";

import React from "react";
import { MdRemoveRedEye } from "react-icons/md";
import { Ellipsis, Phone } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatAppointmentDateTime } from "@/components/helper/formatAppointmentDateTime";
import StatusBadge from "./StatusBadge";

/* Walk-in tab: columns & row mapping based on the OPD Nurse list (opdNurse/components/AppointmentColumns) */

const STATUS_MAP = {
  1: "Scheduled",
  2: "Confirmed",
  3: "Checked In",
  4: "In Progress",
  5: "Completed",
  6: "Cancelled",
  7: "Rescheduled",
  8: "No Show",
};

/* OPD appointment list item -> walk-in table row */
export const mapWalkInRow = (appt, t, lang) => ({
  ...appt,
  id: appt.id,
  patientId: appt.patientId,
  generalAppointmentId: appt?.appointmentId,
  appointmentNo: appt.appointmentNo ?? "-",
  name: appt.patient?.patientName ?? t("nurseList.unknownPatient"),
  nameArabic: appt.patient?.patientNameArabic,
  contactNumber: appt.patient?.contactNumber ?? "-",
  providerName: appt.provider?.providerName ?? "-",
  departmentId: appt?.departmentId ?? null,
  departmentName: appt.department?.specialityName ?? "-",
  ...formatAppointmentDateTime(appt.appointmentDate, appt.appointmentTime, lang),
  reason: appt.reason ?? "-",
  statusCode: STATUS_MAP[appt.status] ?? "-",
  visitStatus:
    appt.opVisit?.visitStatus === "Completed"
      ? "Consultation Completed"
      : appt.opVisit?.visitStatus ?? null,
  isVIP: appt.patient?.isVIP ?? false,
  isConfidential: appt.patient?.isConfidential ?? false,
  isWalkIn: appt.isWalkIn,
  providerId: appt.providerId,
  opVisitId: appt?.opVisit?.id ?? null,
  visitNumber: appt?.opVisit?.visitNumber ?? null,
  appointmentType: appt.appointmentType?.name ?? "_",
});

/* `t` is the "opd" dictionary (reuses nurseList.* keys) */
export const getWalkInColumns = ({ router, t, direction }) => [
  {
    header: t("nurseList.columns.aptNo"),
    accessor: "appointmentNo",
    sortable: true,
    render: (row) => (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-md font-semibold text-primary">
            <bdi>{row.appointmentNo || "-"}</bdi>
          </span>

          {row.isWalkIn && (
            <span className="inline-flex items-center rounded-full bg-orange-50 px-2 py-0.5 text-[10px] font-semibold text-orange-700 ring-1 ring-inset ring-orange-200">
              {t("nurseList.columns.walkIn")}
            </span>
          )}
        </div>

        <span className="text-xs text-gray-500">
          {row.appointmentType || "-"}
        </span>

        <div className="flex">
          <span className="text-md font-semibold text-primary">
            <bdi>{row?.visitNumber || ""}</bdi>
          </span>
        </div>
      </div>
    ),
  },
  {
    header: t("nurseList.columns.patientName"),
    accessor: "name",
    sortable: true,
    render: (row) => {
      const phoneNumber = row?.patient?.contactNumber
        ? String(row.patient.contactNumber)
        : "";

      const displayPhone = row?.isConfidential
        ? `xxxxxx${phoneNumber.slice(-4)}`
        : phoneNumber;

      return (
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <span className="truncate text-sm font-semibold text-primary">
              {row.name || "-"}
            </span>
          </div>
          {row?.nameArabic && (
            <div dir="rtl" className="text-sm text-gray-500 text-start">
              {row.nameArabic}
            </div>
          )}
          <div>
            <span className="text-sm text-gray-500">
              <bdi>{row?.patient?.mrnNumber || "-"}</bdi>
            </span>
          </div>

          {phoneNumber && (
            <div className="flex items-center gap-1.5 text-[14px] text-gray-500">
              <Phone className="h-3.5 w-3.5 shrink-0 text-gray-400" />
              <span>
                <bdi>{displayPhone}</bdi>
              </span>
            </div>
          )}

          <div className="flex shrink-0 items-center gap-1">
            {row.isVIP && (
              <span className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-purple-700 ring-1 ring-inset ring-purple-200">
                {t("nurseList.columns.vip")}
              </span>
            )}

            {row.isConfidential && (
              <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-yellow-600 ring-1 ring-inset ring-yellow-300">
                {t("nurseList.columns.confidential")}
              </span>
            )}
          </div>
        </div>
      );
    },
  },
  {
    header: t("nurseList.columns.provider"),
    accessor: "providerName",
    sortable: true,
  },
  {
    header: t("nurseList.columns.department"),
    accessor: "departmentName",
  },
  {
    header: t("nurseList.columns.dateTime"),
    accessor: "date",
    sortable: true,
    render: (row) => (
      <div className="flex flex-col">
        <span className="font-medium">
          <bdi>{row.date}</bdi>
        </span>
        <span className="text-sm text-gray-500">
          {t("nurseList.columns.time")} <bdi>{row.time}</bdi>
        </span>
      </div>
    ),
  },
  {
    header: t("nurseList.columns.status"),
    accessor: "statusCode",
    render: (row) => (
      // Prefer the visit's own status once one exists, else the appointment status
      <StatusBadge status={row.visitStatus || row.statusCode} />
    ),
  },
  // {
  //   header: t("common.actions"),
  //   accessor: "action",
  //   render: (row) =>
  //     row.generalAppointmentId ? (
  //       <DropdownMenu dir={direction}>
  //         <DropdownMenuTrigger asChild>
  //           <Ellipsis className="cursor-pointer rotate-90" />
  //         </DropdownMenuTrigger>
  //         <DropdownMenuContent align="end" className="w-44">
  //           <DropdownMenuItem
  //             onClick={() =>
  //               router.push(
  //                 `/dashboard/appointmentCreation/${row.generalAppointmentId}`
  //               )
  //             }
  //             className="cursor-pointer gap-2 text-sm"
  //           >
  //             <MdRemoveRedEye className="w-4 h-4" />
  //             {t("nurseList.actions.viewDetails")}
  //           </DropdownMenuItem>
  //         </DropdownMenuContent>
  //       </DropdownMenu>
  //     ) : null,
  // },
];
