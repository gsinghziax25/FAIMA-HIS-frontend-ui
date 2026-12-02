"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GiExitDoor } from "react-icons/gi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import {
  useGetEndoscopyRequestsQuery,
  useGetEndoscopyWorklistQuery,
  useCancelEndoscopyCaseMutation,
} from "@/features/api/endoscopyApi";
import { formatDateTime } from "@/src/app/(app)/dashboard/otCases/[id]/shared";
import { OPEN_STATUSES, PatientCell, PriorityBadge, StatusBadge, enumLabel } from "./constants";
import ScheduleRequestDialog from "./components/ScheduleRequestDialog";
import CancelCaseDialog from "./components/CancelCaseDialog";

const TABS = ["requests", "scheduled", "inProgress", "recovery", "completed"];
const TAB_STATUS = {
  scheduled: "Scheduled",
  inProgress: "InProgress",
  recovery: "Recovery",
  completed: "Completed",
};
const COMPLETED_WINDOW_DAYS = 30;

// Endoscopy unit worklist (Epic Cupid / GI Lab "procedure board" shape): OPD requests waiting for the
// unit, then the unit's own cases by lifecycle stage.
const EndoscopyCasesPage = () => {
  const t = useT("opd");
  const router = useRouter();
  const { date } = useLocaleFormat();
  const [tab, setTab] = useState("requests");
  const [scheduleTarget, setScheduleTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const { data: requestsResp, isLoading: requestsLoading } = useGetEndoscopyRequestsQuery(
    { status: "Requested" },
    { refetchOnMountOrArgChange: true }
  );
  const { data: openResp, isLoading: openLoading } = useGetEndoscopyWorklistQuery(
    { status: OPEN_STATUSES },
    { refetchOnMountOrArgChange: true }
  );
  // Computed once per mount: the completed tab shows the last 30 days.
  const [completedFrom] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - COMPLETED_WINDOW_DAYS);
    d.setHours(0, 0, 0, 0);
    return d.toISOString();
  });
  const { data: completedResp, isLoading: completedLoading } = useGetEndoscopyWorklistQuery(
    { status: "Completed", fromDate: completedFrom },
    { skip: tab !== "completed", refetchOnMountOrArgChange: true }
  );
  const [cancelCase, { isLoading: cancelling }] = useCancelEndoscopyCaseMutation();

  const requests = useMemo(() => requestsResp?.data ?? [], [requestsResp]);
  const openCases = useMemo(() => openResp?.data ?? [], [openResp]);
  const completedCases = useMemo(() => completedResp?.data ?? [], [completedResp]);

  const counts = useMemo(
    () => ({
      requests: requests.length,
      scheduled: openCases.filter((c) => c.status === "Scheduled").length,
      inProgress: openCases.filter((c) => c.status === "InProgress").length,
      recovery: openCases.filter((c) => c.status === "Recovery").length,
    }),
    [requests, openCases]
  );

  const handleConfirmCancel = async (reason) => {
    try {
      await cancelCase({ id: cancelTarget.id, reason }).unwrap();
      handleApiSuccess(t("endoscopy.list.toast.cancelled"));
      setCancelTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const requestColumns = [
    {
      header: t("endoscopy.requests.columns.patient"),
      accessor: "patientName",
      columnSearchable: true,
      render: (row) => (
        <PatientCell name={row.patientName} nameArabic={row.patientNameArabic} mrn={row.patientMRN} />
      ),
    },
    {
      header: t("endoscopy.requests.columns.procedure"),
      accessor: "procedureName",
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-60 text-sm leading-5">
          <div className="font-medium">{row.procedureName || "-"}</div>
          {row.laterality && row.laterality !== "Not Applicable" && (
            <div className="text-xs text-gray-500">{enumLabel(t, "laterality", row.laterality)}</div>
          )}
        </div>
      ),
    },
    {
      header: t("endoscopy.requests.columns.indication"),
      accessor: "indication",
      render: (row) => <div className="max-w-64 text-sm leading-5">{row.indication || "-"}</div>,
    },
    {
      header: t("endoscopy.requests.columns.requestedBy"),
      accessor: "requestedByName",
      render: (row) => <div className="text-sm leading-5">{row.requestedByName || "-"}</div>,
    },
    {
      header: t("endoscopy.requests.columns.requestedAt"),
      accessor: "requestedAt",
      sortable: true,
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>{row.requestedAt ? date(row.requestedAt) : "-"}</bdi>
        </div>
      ),
    },
    {
      header: t("endoscopy.requests.columns.priority"),
      accessor: "priority",
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      header: t("endoscopy.requests.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="primary" onClick={() => setScheduleTarget(row)} disabled={!row.patientId}>
          {t("endoscopy.requests.schedule")}
        </Button>
      ),
    },
  ];

  const caseColumns = [
    {
      header: t("endoscopy.cases.columns.caseNumber"),
      accessor: "caseNumber",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div className="text-sm leading-5 font-medium">{row.caseNumber ? <bdi>{row.caseNumber}</bdi> : "-"}</div>
      ),
    },
    {
      header: t("endoscopy.cases.columns.patient"),
      accessor: "patientName",
      columnSearchable: true,
      render: (row) => (
        <PatientCell name={row.patientName} nameArabic={row.patientNameArabic} mrn={row.patientMRN} />
      ),
    },
    {
      header: t("endoscopy.cases.columns.procedure"),
      accessor: "procedureName",
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-60 text-sm leading-5">
          <div className="font-medium">{row.procedureName || "-"}</div>
          <div className="text-xs text-gray-500">{enumLabel(t, "procedureType", row.procedureType)}</div>
        </div>
      ),
    },
    {
      header: t("endoscopy.cases.columns.scheduled"),
      accessor: "scheduledDate",
      sortable: true,
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>{formatDateTime(row.scheduledDate)}</bdi>
        </div>
      ),
    },
    {
      header: t("endoscopy.cases.columns.room"),
      accessor: "roomName",
      render: (row) => <div className="text-sm leading-5">{row.roomName || "-"}</div>,
    },
    {
      header: t("endoscopy.cases.columns.endoscopist"),
      accessor: "endoscopistName",
      render: (row) => <div className="text-sm leading-5">{row.endoscopistName || "-"}</div>,
    },
    {
      header: t("endoscopy.cases.columns.priority"),
      accessor: "priority",
      render: (row) => <PriorityBadge priority={row.priority} />,
    },
    {
      header: t("endoscopy.cases.columns.status"),
      accessor: "status",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      header: t("endoscopy.cases.columns.action"),
      accessor: "action",
      render: (row) => (
        <div className="flex gap-2 flex-wrap">
          <Button size="sm" variant="outline" onClick={() => router.push(`/dashboard/endoscopyCases/${row.id}`)}>
            {row.status === "Completed" || row.status === "Cancelled"
              ? t("endoscopy.cases.actions.view")
              : t("endoscopy.cases.actions.open")}
          </Button>
          {row.status === "Scheduled" && (
            <Button size="sm" variant="dangerOutline" onClick={() => setCancelTarget(row)}>
              {t("endoscopy.cases.actions.cancel")}
            </Button>
          )}
        </div>
      ),
    },
  ];

  let tableData = [];
  let columns = caseColumns;
  let loading = false;
  if (tab === "requests") {
    tableData = requests;
    columns = requestColumns;
    loading = requestsLoading;
  } else if (tab === "completed") {
    tableData = completedCases;
    loading = completedLoading;
  } else {
    tableData = openCases.filter((c) => c.status === TAB_STATUS[tab]);
    loading = openLoading;
  }

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("endoscopy.list.title")}</h1>
        <Button variant="outline" onClick={() => router.push("/dashboard")}>
          <GiExitDoor className="w-5 h-5" /> {t("endoscopy.list.exit")}
        </Button>
      </div>

      <div role="tablist" className="flex flex-wrap gap-1 border-b border-gray-300">
        {TABS.map((id) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(id)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px cursor-pointer transition ${
                active
                  ? "border-(--primary-red) text-(--primary-red)"
                  : "border-transparent text-gray-600 hover:text-(--primary-red)"
              }`}
            >
              {t(`endoscopy.list.tabs.${id}`)}
              {counts[id] != null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    active ? "bg-red-50 text-(--primary-red)" : "bg-gray-100 text-gray-600"
                  }`}
                >
                  <bdi>{counts[id]}</bdi>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {tab === "completed" && (
        <p className="text-xs text-gray-500 mt-3">{t("endoscopy.list.completedWindow", { days: COMPLETED_WINDOW_DAYS })}</p>
      )}

      <div className="bg-white border border-gray-200 rounded-md mt-4 grid grid-cols-1">
        {loading ? (
          <TableSkeleton rows={6} columns={columns.length} />
        ) : (
          <DataTable
            key={tab}
            columns={columns}
            data={tableData}
            cardShow={true}
            pagination={true}
            pageName={t(`endoscopy.list.tabs.${tab}`)}
          />
        )}
      </div>

      {scheduleTarget && (
        <ScheduleRequestDialog
          key={scheduleTarget.opdProcedureId}
          open
          onOpenChange={(open) => !open && setScheduleTarget(null)}
          request={scheduleTarget}
        />
      )}

      <CancelCaseDialog
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        endoCase={cancelTarget}
        onConfirm={handleConfirmCancel}
        submitting={cancelling}
      />
    </div>
  );
};

export default EndoscopyCasesPage;
