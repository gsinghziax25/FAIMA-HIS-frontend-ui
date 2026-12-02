"use client";

import React from "react";
import { MdRemoveRedEye } from "react-icons/md";
import { FiDownload, FiEdit, FiFilePlus } from "react-icons/fi";
import { hasAppointmentInvoice } from "@/utils/appointmentInvoice";
import {
  BsCalendarCheck,
  BsCheckCircle,
  BsXCircle,
  BsPersonX,
  BsBoxArrowInRight,
} from "react-icons/bs";
import { ShieldPlus, Ellipsis } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import StatusBadge from "./StatusBadge";
import { isSelectable } from "../constants/appointmentFilters";

export const getAppointmentColumns = ({
  paginatedData,
  selectedPatients,
  handleSelectAll,
  handleSelectRow,
  router,
  //   openEditModal,
  openActionModal,
  //   handleDelete,
  handleDownloadInvoice,
  handleGenerateInvoice,
  setRescheduleModal,
  t,
  direction,
}) => [
  // {
  //   header: paginatedData.some((p) => p.status !== "Cancelled") ? (
  //     <input
  //       type="checkbox"
  //       className="cursor-pointer"
  //       checked={
  //         paginatedData.length > 0 &&
  //         paginatedData
  //           .filter((p) => p.status !== "Cancelled")
  //           .every((p) => selectedPatients.includes(p.id))
  //       }
  //       onChange={handleSelectAll}
  //     />
  //   ) : null,
  //   accessor: "select",
  //   render: (row) =>
  //     row.status === "Cancelled" ? null : (
  //       <input
  //         type="checkbox"
  //         className="cursor-pointer accent-primary"
  //         checked={selectedPatients.includes(row.id)}
  //         onChange={(e) => handleSelectRow(row.id, e.target.checked)}
  //       />
  //     ),
  // },
  {
    header: paginatedData.some(isSelectable) ? (
      <input
        type="checkbox"
        className="cursor-pointer"
        checked={paginatedData
          .filter(isSelectable)
          .every((p) => selectedPatients.includes(p.id))}
        onChange={handleSelectAll}
      />
    ) : null,
    accessor: "select",
    render: (row) =>
      isSelectable(row) ? (
        <input
          type="checkbox"
          className="cursor-pointer accent-primary"
          checked={selectedPatients.includes(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
        />
      ) : null,
  },
  {
    header: t("columns.appointmentId"),
    accessor: "appointmentNumber",
    sortable: true,
    render: (row) => (
      <div className="flex items-center gap-2">
        <bdi>{row.appointmentNumber}</bdi>
        {row.leadId && (
          <span
            title={t("columns.leadTitle")}
            className="inline-flex items-center rounded-full bg-red-50 border border-red-300 px-2 py-0.5 text-[10px] font-medium text-red-600"
          >
            {t("columns.lead")}
          </span>
        )}
      </div>
    ),
  },
  {
    header: t("columns.patientName"),
    accessor: "name",
    sortable: true,
    render: (row) => (
      <div className="py-1.5 flex flex-col gap-1">
        <p className="text-sm font-semibold text-gray-700">
          {row?.name || t("columns.na")}
        </p>

        {row?.nameArabic && (
          <p dir="rtl" className="text-xs text-gray-500 text-start">
            {row.nameArabic}
          </p>
        )}

        <span className="w-fit text-xs font-medium text-gray-500">
          <bdi>{row?.__raw?.patient?.mrnNumber || t("columns.na")}</bdi>
        </span>
      </div>
    ),
  },
  {
    header: t("columns.dateTime"),
    accessor: "appointmentDate",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div>
        {/* <div>{row.appointmentDateTime}</div> */}
        <div>
          <bdi>{row.appointmentDate}</bdi>
        </div>
        {row.endTime && (
          <div className="text-sm text-gray-500">
            {t("columns.time")} <bdi>{row.startTime}</bdi> {t("columns.to")}{" "}
            <bdi>{row.endTime}</bdi>
          </div>
        )}
      </div>
    ),
  },
  {
    header: t("columns.department"),
    accessor: "department",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("columns.service"),
    accessor: "subServiceName",
    sortable: true,
    columnSearchable: true,
    render: (row) => (
      <div className="text-sm text-gray-800 max-w-50 truncate">
        <span title={row.subServiceName}>{row.subServiceName}</span>
      </div>
    ),
  },
  {
    header: t("columns.doctor"),
    accessor: "doctor",
    sortable: true,
    columnSearchable: true,
  },
  {
    header: t("columns.status"),
    accessor: "status",
    sortable: true,
    columnSearchable: true,
    // render: (row) => (!row.opdAppointment ? <StatusBadge status={row.status} /> : "OPD Booked"),
    render: (row) => {
      if (row.opdAppointment && row.status === "Completed") {
        return <StatusBadge status={row.status} />;
      }

      // if (row.opdAppointment) {
      //   return (
      //     <span className="inline-flex items-center gap-1 rounded-full bg-green-50 border border-green-400 px-3 py-1 text-xs font-medium text-green-600">
      //       <CheckCircle size={14} />
      //       OPD Booked
      //     </span>
      //   );
      // }

      return <StatusBadge status={row.status} />;
    },
  },
  {
    header: t("columns.action"),
    accessor: "action",
    render: (row) => {
      return (
        <DropdownMenu dir={direction}>
          <DropdownMenuTrigger asChild>
            <Ellipsis className="cursor-pointer rotate-90" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem
              onClick={() =>
                router.push(`/dashboard/appointmentCreation/${row.id}`)
              }
              className="cursor-pointer gap-2 text-sm"
            >
              <MdRemoveRedEye className="w-4 h-4" />
              {t("columns.actions.viewDetails")}
            </DropdownMenuItem>

            {row.status !== "Cancelled" &&
              row.status !== "Completed" &&
              row.status !== "Checked In" &&
              row.status !== "Confirmed" &&
              row.status !== "No Show" &&
              row.status !== "In Progress" && (
                <DropdownMenuItem
                  // onClick={() => openEditModal(row)}
                  onClick={() =>
                    router.push(
                      `/dashboard/appointmentCreation/addNew/docDetails?appointmentId=${row.id}`
                    )
                  }
                  className="cursor-pointer gap-2 text-sm"
                >
                  <FiEdit className="w-4 h-4" />
                  {t("common.edit")}
                </DropdownMenuItem>
              )}

            <DropdownMenuSeparator />

            {row.status !== "Confirmed" &&
              row.status !== "Cancelled" &&
              row.status !== "Completed" &&
              row.status !== "Rescheduled" &&
              row.status !== "In Progress" &&
              row.status !== "Checked In" &&
              row.status !== "No Show" && (
                <DropdownMenuItem
                  onClick={() => openActionModal("confirm", row)}
                  className="cursor-pointer gap-2 text-sm"
                >
                  <BsCheckCircle className="w-4 h-4" />
                  {t("common.confirm")}
                </DropdownMenuItem>
              )}

            {row.status !== "Checked In" &&
              row.status !== "Cancelled" &&
              row.status !== "Completed" &&
              row.status !== "Scheduled" &&
              row.status !== "In Progress" &&
              row.status !== "Rescheduled" &&
              row.status !== "No Show" && (
                <DropdownMenuItem
                  onClick={() => openActionModal("checkIn", row)}
                  className="cursor-pointer gap-2 text-sm"
                >
                  <BsBoxArrowInRight className="w-4 h-4" />
                  {t("columns.actions.checkIn")}
                </DropdownMenuItem>
              )}

            {hasAppointmentInvoice(row) && (
              <DropdownMenuItem
                onClick={() => handleDownloadInvoice(row)}
                className="cursor-pointer gap-2 text-sm"
              >
                <FiDownload className="w-4 h-4" />
                {t("columns.actions.downloadInvoice")}
              </DropdownMenuItem>
            )}

            {row.status === "Checked In" && !hasAppointmentInvoice(row) && (
              <DropdownMenuItem
                onClick={() => handleGenerateInvoice(row)}
                className="cursor-pointer gap-2 text-sm"
              >
                <FiFilePlus className="w-4 h-4" />
                {t("columns.actions.generateInvoice")}
              </DropdownMenuItem>
            )}

            {row.status !== "Rescheduled" &&
              row.status !== "Cancelled" &&
              row.status !== "Completed" &&
              row.status !== "Checked In" &&
              row.status !== "In Progress" &&
              row.status !== "No Show" && (
                <DropdownMenuItem
                  // onClick={() => openActionModal("reschedule", row)}
                  onClick={() =>
                    setRescheduleModal({
                      open: true,
                      row,
                    })
                  }
                  className="cursor-pointer gap-2 text-sm"
                >
                  <BsCalendarCheck className="w-4 h-4" />
                  {t("columns.actions.reschedule")}
                </DropdownMenuItem>
              )}

            {row.status === "Checked In" && (
              <DropdownMenuItem
                onClick={() => openActionModal("opdAppointment", row)}
                className="cursor-pointer gap-2 text-sm"
              >
                <ShieldPlus className="w-4 h-4" />
                {t("columns.actions.opdAppointment")}
              </DropdownMenuItem>
            )}

            {row.status !== "No Show" &&
              row.status !== "Cancelled" &&
              row.status !== "Checked In" &&
              row.status !== "Confirm" &&
              row.status !== "In Progress" &&
              row.status !== "Completed" && (
                <DropdownMenuItem
                  onClick={() => openActionModal("noShow", row)}
                  className="cursor-pointer gap-2 text-sm"
                >
                  <BsPersonX className="w-4 h-4" />
                  {t("columns.actions.markNoShow")}
                </DropdownMenuItem>
              )}

            {row.status !== "Cancelled" &&
              row.status !== "Completed" &&
              row.status !== "In Progress" &&
              row.status !== "No Show" && (
                <DropdownMenuItem
                  onClick={() => openActionModal("cancel", row)}
                  className="cursor-pointer gap-2 text-sm"
                >
                  <BsXCircle className="w-4 h-4" />
                  {t("common.cancel")}
                </DropdownMenuItem>
              )}

            {/* <DropdownMenuSeparator /> */}

            {/* <DropdownMenuItem
                onClick={() => handleDelete(row)}
                className="cursor-pointer gap-2 text-sm"
              >
                <FiTrash2 className="w-4 h-4" />
                Delete
              </DropdownMenuItem> */}
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];
