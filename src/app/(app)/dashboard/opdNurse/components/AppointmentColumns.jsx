"use client";

import React from "react";
import StatusBadge from "../../appointmentCreation/components/StatusBadge";
import AppointmentActionDropdown from "./AppointmentActionDropdown";
import { Phone } from "lucide-react";

const AppointmentColumns = ({
  currentData,
  selectedPatients,
  setSelectedPatients,
  router,
  handleCheckIn,
  handleNoShow,
  checkingIn,
  handleAssignRoom,
  handleHold,
  handleResume,
  handleMarkLwbs,
  handleMarkLeftBeforeCompletion,
  handleCancelVisit,
  t,
}) => {
  return [
    // {
    //   header: (
    //     <input
    //       type="checkbox"
    //       checked={
    //         selectedPatients.length === currentData.length &&
    //         currentData.length > 0
    //       }
    //       onChange={(e) =>
    //         setSelectedPatients(
    //           e.target.checked ? currentData.map((p) => p.id) : []
    //         )
    //       }
    //     />
    //   ),
    //   accessor: "select",
    //   render: (row) => (
    //     <input
    //       type="checkbox"
    //       checked={selectedPatients.includes(row.id)}
    //       onChange={(e) =>
    //         setSelectedPatients((prev) =>
    //           e.target.checked
    //             ? [...prev, row.id]
    //             : prev.filter((id) => id !== row.id)
    //         )
    //       }
    //     />
    //   ),
    // },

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
          {/* <div className="flex">
            <span className="text-md font-semibold text-primary">{row?.visitNumber || ""}</span>
          </div> */}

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
      //   <div className="flex min-w-0 flex-col gap-1">
      //     {/* Name + badges */}
      //     <div className="flex min-w-0 items-center gap-2">
      //       <span className="truncate text-sm font-semibold text-primary">
      //         {row.name || "-"}
      //       </span>
      //     </div>

      //     {/* Contact Number */}
      //     {row?.patient?.contactNumber && (
      //       <div className="flex items-center gap-1.5 text-[14px] text-gray-500">
      //         <Phone className="h-3.5 w-3.5 shrink-0 text-gray-400" />
      //         <span>{row.patient.contactNumber}</span>
      //       </div>
      //     )}
      //     <div className="flex shrink-0 items-center gap-1">
      //       {row.isVIP && (
      //         <span className="inline-flex items-center rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-purple-700 ring-1 ring-inset ring-purple-200">
      //           VIP
      //         </span>
      //       )}
      //       {row.isConfidential && (
      //         <span className="inline-flex items-center rounded-full bg-yellow-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-yellow-600 ring-1 ring-inset ring-yellow-300">
      //           Confidential
      //         </span>
      //       )}
      //     </div>
      //   </div>
      // ),
      render: (row) => {
        const phoneNumber = row?.patient?.contactNumber
          ? String(row.patient.contactNumber)
          : "";

        const displayPhone = row?.isConfidential
          ? `xxxxxx${phoneNumber.slice(-4)}`
          : phoneNumber;

        return (
          <div className="flex min-w-0 flex-col gap-1">
            {/* Name */}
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
            <div className="">
              <span className="text-sm text-gray-500">
                <bdi>{row?.patient?.mrnNumber || "-"}</bdi>
              </span>
            </div>

            {/* Contact Number */}
            {phoneNumber && (
              <div className="flex items-center gap-1.5 text-[14px] text-gray-500">
                <Phone className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                <span>
                  <bdi>{displayPhone}</bdi>
                </span>
              </div>
            )}

            {/* Badges */}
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
        // Prefer the visit's own status once one exists (Roomed/On Hold/etc.) —
        // otherwise fall back to the appointment status (Scheduled/Confirmed/...).
        <StatusBadge status={row.visitStatus || row.statusCode} />
      ),
    },

    {
      header: t("common.actions"),
      accessor: "action",
      render: (row) => (
        <AppointmentActionDropdown
          row={row}
          router={router}
          handleCheckIn={handleCheckIn}
          handleNoShow={handleNoShow}
          checkingIn={checkingIn}
          handleAssignRoom={handleAssignRoom}
          handleHold={handleHold}
          handleResume={handleResume}
          handleMarkLwbs={handleMarkLwbs}
          handleMarkLeftBeforeCompletion={handleMarkLeftBeforeCompletion}
          handleCancelVisit={handleCancelVisit}
        />
      ),
    },
  ];
};

export default AppointmentColumns;
