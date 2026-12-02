"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiActivity } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiSuccess } from "@/utils/alertServices";
import { useGetEDTrackBoardQuery } from "@/features/api/edApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import TriagePanel from "../edVisits/TriagePanel";

// Dedicated Triage Queue — the ENA/Epic ASAP pattern separates "who has
// arrived but not been triaged yet" from the full Track Board so the triage
// nurse works a focused, arrival-ordered list instead of scanning every
// active ED patient. Backed by the same trackboard endpoint, filtered to
// Registered status and sorted oldest-arrival-first (FIFO triage queue).
const formatWaiting = (arrivalTime, tick, t) => {
  if (!arrivalTime) return "-";
  const normalized = arrivalTime.includes("Z") || arrivalTime.includes("+") ? arrivalTime : arrivalTime + "Z";
  const minutes = Math.max(0, Math.floor((tick - new Date(normalized).getTime()) / 60000));
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? t("triageQueue.waitingHM", { h, m }) : t("triageQueue.waitingM", { m });
};

export default function EDTriageQueuePage() {
  const t = useT("ed");
  const router = useRouter();
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;

  const { data: trackBoardResp, isLoading, refetch } = useGetEDTrackBoardQuery(
    { entityId, status: "Registered" },
    { skip: !entityId, refetchOnMountOrArgChange: true, pollingInterval: 30000 }
  );
  const visits = useMemo(() => {
    const rows = trackBoardResp?.data ?? [];
    return [...rows].sort((a, b) => new Date(a.arrivalTime) - new Date(b.arrivalTime));
  }, [trackBoardResp]);

  const [triageVisit, setTriageVisit] = useState(null);

  const [tick, setTick] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setTick(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const columns = useMemo(
    () => [
      {
        header: "#",
        accessor: "queuePosition",
        render: (row) => (
          <span className="text-sm font-semibold text-gray-500">{visits.findIndex((v) => v.id === row.id) + 1}</span>
        ),
      },
      {
        header: t("triageQueue.columns.patient"),
        accessor: "patientName",
        render: (row) => (
          <div>
            <div className="text-sm font-medium text-gray-800">{row?.patientName}</div>
            {row?.patientNameArabic && (
              <div dir="rtl" className="text-xs text-gray-500 text-start">
                {row.patientNameArabic}
              </div>
            )}
            <div className="text-xs text-gray-500">
              <bdi>{row?.patientMRN}</bdi>
              {row?.patientAge ? <> · <bdi>{t("triageQueue.ageYears", { age: row.patientAge })}</bdi></> : ""}
              {row?.patientGender ? ` · ${row.patientGender}` : ""}
            </div>
          </div>
        ),
      },
      {
        header: t("triageQueue.columns.chiefComplaint"),
        accessor: "chiefComplaint",
        render: (row) => <div className="max-w-xs truncate">{row?.chiefComplaint}</div>,
      },
      {
        header: t("triageQueue.columns.arrivalMode"),
        accessor: "arrivalMode",
        render: (row) =>
          row?.arrivalMode
            ? t(`triageQueue.arrivalMode.${keySlug(row.arrivalMode)}`, { defaultValue: row.arrivalMode })
            : "",
      },
      {
        header: t("triageQueue.columns.waiting"),
        accessor: "arrivalTime",
        render: (row) => {
          const normalized = row?.arrivalTime?.includes("Z") || row?.arrivalTime?.includes("+") ? row.arrivalTime : row.arrivalTime + "Z";
          const minutes = Math.max(0, Math.floor((tick - new Date(normalized).getTime()) / 60000));
          const overdue = minutes >= 10;
          return (
            <span className={`text-sm font-semibold ${overdue ? "text-red-600" : "text-gray-700"}`}>
              <bdi>{formatWaiting(row?.arrivalTime, tick, t)}</bdi>
              {overdue && <span className="ms-1 text-[10px] uppercase tracking-wide rtl:tracking-normal">{t("triageQueue.overdue")}</span>}
            </span>
          );
        },
      },
      {
        header: "",
        accessor: "actions",
        render: (row) => (
          <button
            type="button"
            onClick={() => setTriageVisit(row)}
            className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
          >
            <FiActivity className="w-3.5 h-3.5" /> {t("triageQueue.triageNow")}
          </button>
        ),
      },
    ],
    [tick, visits, t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-1">{t("triageQueue.title")}</h1>
          <p className="text-sm text-gray-500 mb-6">
            {t("triageQueue.subtitle")} {t("triageQueue.waitingCount", { count: visits.length })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.push(`/dashboard/edVisits`)}>
            <FiActivity className="w-5 h-5" /> {t("triageQueue.trackBoard")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5 rtl:-scale-x-100" /> {t("triageQueue.exit")}
          </Button>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-md mt-2 grid grid-cols-1">
        <DataTable columns={columns} data={visits} cardShow pageName={t("triageQueue.tableName")} loading={isLoading} />
      </div>

      <TriagePanel
        open={!!triageVisit}
        onOpenChange={(open) => !open && setTriageVisit(null)}
        visit={triageVisit}
        onTriaged={() => {
          handleApiSuccess(t("triageQueue.toast.triaged"));
          refetch();
          setTriageVisit(null);
        }}
      />
    </div>
  );
}
