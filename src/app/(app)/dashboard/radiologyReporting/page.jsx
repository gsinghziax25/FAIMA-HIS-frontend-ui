"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiFileText } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useGetRadiologyWorklistQuery, useUpdateRadiologyItemStatusMutation } from "@/features/api/radiologyApi";
import ReportModal from "./ReportModal";
import PaymentHoldNote, { isHeldState } from "@/components/billing/PaymentHoldNote";

const STATUS_FILTERS = ["All", "Ordered", "Scheduled", "Arrived", "InProgress", "PreliminaryReport", "FinalReport", "Cancelled"];

const STATUS_STYLES = {
  Ordered: "bg-slate-100 text-slate-600",
  Scheduled: "bg-blue-50 text-blue-700 border border-blue-200",
  Arrived: "bg-blue-50 text-blue-700 border border-blue-200",
  InProgress: "bg-amber-50 text-amber-700 border border-amber-200",
  PreliminaryReport: "bg-amber-50 text-amber-700 border border-amber-200",
  FinalReport: "bg-green-50 text-green-700 border border-green-200",
  Cancelled: "bg-red-50 text-red-700 border border-red-200",
};

const PRIORITY_STYLES = {
  Stat: "bg-red-600 text-white",
  Urgent: "bg-orange-500 text-white",
  Routine: "bg-slate-100 text-slate-600",
};

// Technologist scheduling/performing steps — the real RIS/DICOM Modality
// Worklist lifecycle before a study is reportable.
const NEXT_STATUS = {
  Ordered: "Scheduled",
  Scheduled: "Arrived",
  Arrived: "InProgress",
};

const StatusBadge = ({ status }) => {
  const t = useT("radiology");
  return (
    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${STATUS_STYLES[status] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
      {status ? t(`reporting.status.${keySlug(status)}`, { defaultValue: status }) : status}
    </span>
  );
};

export default function RadiologyReportingPage() {
  const router = useRouter();
  const t = useT("radiology");
  const currentUser = getCurrentUser();
  const [statusFilter, setStatusFilter] = useState("All");
  const [reportRow, setReportRow] = useState(null);

  const { data: worklistResp, isLoading, refetch } = useGetRadiologyWorklistQuery(
    statusFilter === "All" ? undefined : statusFilter,
    { refetchOnMountOrArgChange: true }
  );
  const worklist = worklistResp?.data ?? [];

  const [updateStatus] = useUpdateRadiologyItemStatusMutation();

  const handleAdvance = async (orderItemId, status) => {
    try {
      await updateStatus({ orderItemId, status, changedBy: currentUser?.id }).unwrap();
      handleApiSuccess(
        t("reporting.toast.marked", {
          status: t(`reporting.status.${keySlug(status)}`, { defaultValue: status }),
        })
      );
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("reporting.toast.updateFailed"));
    }
  };

  const rows = useMemo(
    () =>
      worklist.map((item) => ({
        id: item.orderItemId,
        orderNumber: item.orderNumber,
        patientName: item.patientName,
        patientNameArabic: item.patientNameArabic,
        patientMRN: item.patientMRN,
        studyName: item.studyName,
        modality: item.modality,
        laterality: item.laterality,
        contrastRequired: item.contrastRequired,
        accessionNumber: item.accessionNumber,
        priority: item.priority,
        status: item.status,
        indication: item.indication,
        orderedByName: item.orderedByName,
        orderDate: item.orderDate,
        chargeId: item.chargeId,
        clearanceState: item.clearanceState,
      })),
    [worklist]
  );

  const columns = useMemo(
    () => [
      {
        header: t("reporting.columns.priority"),
        accessor: "priority",
        render: (row) => (
          <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${PRIORITY_STYLES[row.priority] || PRIORITY_STYLES.Routine}`}>
            {row.priority ? t(`reporting.priority.${keySlug(row.priority)}`, { defaultValue: row.priority }) : row.priority}
          </span>
        ),
      },
      {
        header: t("reporting.columns.patient"),
        accessor: "patientName",
        render: (row) => (
          <div>
            <div className="text-sm font-medium text-gray-800">{row.patientName}</div>
            {row.patientNameArabic && (
              <div dir="rtl" className="text-xs text-gray-500 text-start">
                {row.patientNameArabic}
              </div>
            )}
            <div className="text-xs text-gray-500"><bdi>{row.patientMRN}</bdi></div>
          </div>
        ),
      },
      {
        header: t("reporting.columns.study"),
        accessor: "studyName",
        render: (row) => (
          <div>
            <div className="text-sm text-gray-800">{row.studyName}</div>
            <div className="text-[11px] text-gray-400">
              <bdi>{row.modality}</bdi>{" "}
              {row.laterality && row.laterality !== "NA"
                ? `· ${t(`reporting.laterality.${keySlug(row.laterality)}`, { defaultValue: row.laterality })}`
                : ""}{" "}
              {row.contrastRequired ? `· ${t("reporting.contrast")}` : ""}{" "}
              {row.accessionNumber ? <>· <bdi>{row.accessionNumber}</bdi></> : ""}
            </div>
          </div>
        ),
      },
      {
        header: t("reporting.columns.orderedBy"),
        accessor: "orderedByName",
        render: (row) => <span className="text-sm text-gray-700">{row.orderedByName || "-"}</span>,
      },
      {
        header: t("reporting.columns.status"),
        accessor: "status",
        render: (row) => <StatusBadge status={row.status} />,
      },
      {
        header: "",
        accessor: "action",
        render: (row) => {
          const nextStatus = NEXT_STATUS[row.status];
          if (nextStatus) {
            // Starting the exam is the point of service: held until the study is paid.
            const held = nextStatus === "InProgress" && isHeldState(row.clearanceState);
            return (
              <div className="flex flex-col items-start gap-1">
                <button
                  type="button"
                  disabled={held}
                  onClick={() => handleAdvance(row.id, nextStatus)}
                  className="text-xs font-semibold text-primary hover:underline whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
                >
                  {t(`reporting.advance.${keySlug(row.status)}`)}
                </button>
                {nextStatus === "InProgress" && (
                  <PaymentHoldNote state={row.clearanceState} chargeId={row.chargeId} name={row.studyName} onOverridden={refetch} />
                )}
              </div>
            );
          }
          if (row.status === "InProgress") {
            return (
              <button type="button" onClick={() => setReportRow(row)} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
                <FiFileText className="w-3.5 h-3.5" /> {t("reporting.actions.enterReport")}
              </button>
            );
          }
          if (row.status === "PreliminaryReport") {
            return (
              <button type="button" onClick={() => setReportRow(row)} className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline">
                <FiFileText className="w-3.5 h-3.5" /> {t("reporting.actions.verifyReport")}
              </button>
            );
          }
          if (row.status === "FinalReport") {
            return (
              <button type="button" onClick={() => setReportRow(row)} className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:underline">
                <FiFileText className="w-3.5 h-3.5" /> {t("reporting.actions.viewReport")}
              </button>
            );
          }
          return <span className="text-xs text-gray-400">-</span>;
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, refetch]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("reporting.title")}</h1>
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-sm border border-gray-300 rounded-lg px-3 py-2 outline-none"
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s === "All" ? t("reporting.allStatuses") : t(`reporting.status.${keySlug(s)}`, { defaultValue: s })}
              </option>
            ))}
          </select>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5" /> {t("reporting.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-2 grid grid-cols-1">
        <DataTable columns={columns} data={rows} cardShow pageName={t("reporting.pageName")} loading={isLoading} />
      </div>

      <ReportModal
        open={!!reportRow}
        onOpenChange={(open) => !open && setReportRow(null)}
        row={reportRow}
        onDone={refetch}
      />
    </div>
  );
}
