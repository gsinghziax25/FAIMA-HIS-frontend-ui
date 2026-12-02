"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiGrid, FiList } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useGetBoardingQueueQuery, useCancelBedRequestMutation } from "@/features/api/ipdApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { optionLabel } from "../ipdAdmission/optionLabels";
import ReserveBedModal from "./ReserveBedModal";
import ConfirmArrivalModal from "./ConfirmArrivalModal";

const statusBadge = (status) => {
  if (status === "Reserved") return "bg-blue-50 text-blue-700 border-blue-200";
  return "bg-amber-50 text-amber-700 border-amber-200"; // Waiting
};

const priorityBadge = (priority) => {
  if (priority === "Emergency") return "bg-red-50 text-red-700 border-red-200";
  if (priority === "Urgent") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
};

// Escalation thresholds for how long a patient has been waiting for a bed —
// visual-only flagging (no notification engine), same scoping discipline as
// the ED module's CMS-timestamp round.
const waitTone = (minutes) => {
  if (minutes >= 240) return "text-red-600 font-bold";
  if (minutes >= 120) return "text-amber-600 font-semibold";
  return "text-gray-700";
};

const formatWait = (minutes, t) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? t("boarding.waitHM", { h, m }) : t("boarding.waitM", { m });
};

export default function IpdBoardingPage() {
  const router = useRouter();
  const t = useT("ipd");
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;

  const { data: queueResp, isLoading, refetch } = useGetBoardingQueueQuery(entityId, {
    skip: !entityId,
    refetchOnMountOrArgChange: true,
  });
  const queue = useMemo(() => queueResp?.data ?? queueResp ?? [], [queueResp]);

  const [cancelBedRequest] = useCancelBedRequestMutation();
  const [reserveModal, setReserveModal] = useState({ open: false, bedRequest: null });
  const [arrivalModal, setArrivalModal] = useState({ open: false, bedRequest: null });

  // Live wait-time ticker, same pattern as the ED Track Board.
  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const waitMinutes = (createdOn) => {
    if (!createdOn) return 0;
    const normalized = createdOn.includes("Z") || createdOn.includes("+") ? createdOn : createdOn + "Z";
    return Math.max(0, Math.floor((tick - new Date(normalized).getTime()) / 60000));
  };

  const handleCancel = async (row) => {
    const result = await Swal.fire({
      title: t("boarding.cancelDialog.title"),
      input: "text",
      inputLabel: t("boarding.cancelDialog.reasonLabel"),
      inputPlaceholder: t("boarding.cancelDialog.reasonPlaceholder"),
      showCancelButton: true,
      confirmButtonText: t("boarding.cancelDialog.confirm"),
      cancelButtonText: t("common.cancel"),
      confirmButtonColor: "#dc2626",
      inputValidator: (value) => (!value ? t("boarding.cancelDialog.reasonRequired") : undefined),
    });
    if (!result.isConfirmed) return;

    try {
      await cancelBedRequest({ id: row.id, reason: result.value }).unwrap();
      handleApiSuccess(t("boarding.toast.cancelled"));
      refetch();
    } catch (error) {
      handleApiError(error?.data?.message || error, t("boarding.toast.cancelFailed"), t("boarding.toast.cancelFailed"));
    }
  };

  const columns = useMemo(
    () => [
      {
        header: t("boarding.columns.patient"),
        accessor: "patientName",
        render: (row) => (
          <div>
            <div className="text-sm font-medium text-gray-800">{row?.patientName}</div>
            {row?.patientNameArabic && (
              <div dir="rtl" className="text-xs text-gray-500 text-start">
                {row.patientNameArabic}
              </div>
            )}
            <div className="text-xs text-gray-500"><bdi>{row?.patientMRN}</bdi></div>
          </div>
        ),
      },
      {
        header: t("boarding.columns.diagnosis"),
        accessor: "admittingDiagnosis",
        render: (row) => <div className="max-w-xs truncate">{row?.admittingDiagnosis}</div>,
      },
      {
        header: t("boarding.columns.levelOfCare"),
        accessor: "requestedLevelOfCare",
        render: (row) => (row?.requestedLevelOfCare ? optionLabel(t, "levelOfCare", row.requestedLevelOfCare) : "-"),
      },
      { header: t("boarding.columns.service"), accessor: "hospitalServiceName", render: (row) => row?.hospitalServiceName || "-" },
      {
        header: t("boarding.columns.preferredWard"),
        accessor: "preferredWardName",
        render: (row) => row?.preferredWardName || t("boarding.anyWard"),
      },
      {
        header: t("boarding.columns.priority"),
        accessor: "priority",
        render: (row) => (
          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityBadge(row?.priority)}`}>
            {row?.priority ? optionLabel(t, "priority", row.priority) : row?.priority}
          </span>
        ),
      },
      {
        header: t("boarding.columns.status"),
        accessor: "status",
        render: (row) => (
          <div>
            <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge(row?.status)}`}>
              {t(`boarding.status.${keySlug(row?.status)}`, { defaultValue: row?.status })}
            </span>
            {row?.status === "Reserved" && row?.reservedBedCode && (
              <div className="text-[11px] text-gray-500 mt-0.5">
                {row.reservedWardName ? `${row.reservedWardName} · ` : ""}
                {t("boarding.bed")} <bdi>{row.reservedBedCode}</bdi>
              </div>
            )}
          </div>
        ),
      },
      {
        header: t("boarding.columns.waiting"),
        accessor: "createdOn",
        render: (row) => {
          const mins = waitMinutes(row?.createdOn);
          return <span className={`text-sm ${waitTone(mins)}`}><bdi>{formatWait(mins, t)}</bdi></span>;
        },
      },
      {
        header: "",
        accessor: "actions",
        render: (row) => (
          <div className="flex items-center gap-3">
            {row?.status === "Waiting" && (
              <button
                type="button"
                onClick={() => setReserveModal({ open: true, bedRequest: row })}
                className="text-primary text-xs font-semibold hover:underline"
              >
                {t("boarding.reserveBed")}
              </button>
            )}
            {row?.status === "Reserved" && (
              <button
                type="button"
                onClick={() => setArrivalModal({ open: true, bedRequest: row })}
                className="text-primary text-xs font-semibold hover:underline"
              >
                {t("boarding.confirmArrival")}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleCancel(row)}
              className="text-red-500 text-xs font-semibold hover:underline"
            >
              {t("common.cancel")}
            </button>
          </div>
        ),
      },
    ],
    [tick, t]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("boarding.title")}</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.push(`/dashboard/ipdCensus`)}>
              <FiGrid className="w-5 h-5" /> {t("boarding.currentCensus")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard/ipdAdmission/requests`)}>
              <FiList className="w-5 h-5" /> {t("boarding.admissionQueue")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
              <GiExitDoor className="w-5 h-5" /> {t("boarding.exit")}
            </Button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-md mt-2 grid grid-cols-1">
          <DataTable columns={columns} data={queue} cardShow pageName={t("boarding.tableName")} loading={isLoading} />
        </div>
      </div>

      <ReserveBedModal
        open={reserveModal.open}
        onOpenChange={(open) => setReserveModal((prev) => ({ ...prev, open }))}
        bedRequest={reserveModal.bedRequest}
        onReserved={() => {
          refetch();
          setReserveModal({ open: false, bedRequest: null });
        }}
      />

      <ConfirmArrivalModal
        open={arrivalModal.open}
        onOpenChange={(open) => setArrivalModal((prev) => ({ ...prev, open }))}
        bedRequest={arrivalModal.bedRequest}
        onAssigned={() => {
          refetch();
          setArrivalModal({ open: false, bedRequest: null });
        }}
      />
    </>
  );
}
