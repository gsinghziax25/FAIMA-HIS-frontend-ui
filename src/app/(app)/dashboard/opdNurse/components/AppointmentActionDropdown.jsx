"use client";

import { Ellipsis } from "lucide-react";
import { MdRemoveRedEye } from "react-icons/md";
import { BsBoxArrowInRight, BsPersonX, BsPlusSquare } from "react-icons/bs";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useT } from "@/lib/i18n/useT";
import { useDirection } from "@/context/DirectionContext";

const AppointmentActionDropdown = ({
  row,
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
}) => {
  const t = useT("opd");
  const { direction } = useDirection();
  const isActiveVisit =
    row.opVisitId &&
    (row.statusCode === "Checked In" || row.statusCode === "In Progress");

  return (
    <DropdownMenu dir={direction}>
      <DropdownMenuTrigger asChild>
        <button className="p-1 rounded hover:bg-white cursor-pointer bg-gray-50">
          <Ellipsis className="h-5 w-5 rotate-90" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem
          onClick={() =>
            router.push(
              `/dashboard/opdNurse/${row.id}${
                row.opVisitId != null ? `?opVisitId=${row.opVisitId}` : ""
              }`
            )
          }
          className="cursor-pointer gap-2 text-sm"
        >
          <MdRemoveRedEye className=" h-4 w-4" />
          {t("nurseList.actions.viewDetails")}
        </DropdownMenuItem>

        {(row.statusCode === "Scheduled" || row.statusCode === "Confirmed") && (
          <DropdownMenuItem
            onClick={() => handleCheckIn(row)}
            disabled={checkingIn}
            className="cursor-pointer gap-2 text-sm"
          >
            <BsBoxArrowInRight className="w-4 h-4" />
            {t("nurseList.actions.checkIn")}
          </DropdownMenuItem>
        )}

        {(row.statusCode === "Checked In" ||
          row.statusCode === "In Progress") && (
          <DropdownMenuItem
            onClick={() =>
              router.push(
                `/dashboard/opdNurse/add?patientId=${
                  row.patientId
                }&appointmentId=${row.appointmentId}&providerId=${
                  row.providerId
                }&reason=${encodeURIComponent(row.reason ?? "")}&opVisitId=${
                  row.opVisitId
                }`
              )
            }
          >
            <BsPlusSquare className="me-2 h-4 w-4" />
            {t("nurseList.actions.recordVitals")}
          </DropdownMenuItem>
        )}

        {/* {(row.statusCode === "Scheduled" || row.statusCode === "Confirmed") && (
          <DropdownMenuItem
            onClick={() => handleNoShow(row)}
            className="cursor-pointer gap-2 text-sm"
          >
            <BsPersonX className="w-4 h-4" />
            Mark No Show
          </DropdownMenuItem>
        )} */}

        {isActiveVisit && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="cursor-pointer text-sm">
                {t("nurseList.actions.patientJourney")}
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {/* Kept in visit-lifecycle order: room -> hold/resume -> left -> cancel */}
                <DropdownMenuItem
                  onClick={() => handleAssignRoom(row)}
                  className="cursor-pointer text-sm"
                >
                  {t("nurseList.actions.assignRoom")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleHold(row)}
                  className="cursor-pointer text-sm"
                >
                  {t("nurseList.actions.hold")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleResume(row)}
                  className="cursor-pointer text-sm"
                >
                  {t("nurseList.actions.resume")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleMarkLwbs(row)}
                  className="cursor-pointer text-sm"
                >
                  {t("nurseList.actions.markLwbs")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleMarkLeftBeforeCompletion(row)}
                  className="cursor-pointer text-sm"
                >
                  {t("nurseList.actions.markLeftBeforeCompletion")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => handleCancelVisit(row)}
                  className="cursor-pointer text-sm"
                >
                  {t("nurseList.actions.cancelVisit")}
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default AppointmentActionDropdown;
