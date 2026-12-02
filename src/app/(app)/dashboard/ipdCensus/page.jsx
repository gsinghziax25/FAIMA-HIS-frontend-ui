"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import { FiList, FiGrid, FiClock } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  useGetActiveCensusQuery,
  useGetBedOccupancyQuery,
} from "@/features/api/ipdApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useT } from "@/lib/i18n/useT";
import { optionLabel } from "../ipdAdmission/optionLabels";

// Backend sends UTC DateTime without a "Z"/offset suffix — without this,
// new Date() parses it as local time and LOS drifts by the browser's UTC
// offset. Same idiom used across ED/OPD date math this session.
const daysSince = (dateStr) => {
  if (!dateStr) return null;
  const normalized = dateStr.includes("Z") || dateStr.includes("+") ? dateStr : dateStr + "Z";
  const days = Math.floor((Date.now() - new Date(normalized).getTime()) / 86400000);
  return Math.max(0, days);
};

const StatCard = ({ label, value, tone }) => (
  <div className={`rounded-lg border px-4 py-3 flex flex-col gap-1 ${tone || "bg-white border-gray-200"}`}>
    <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
    <span className="text-2xl font-bold text-gray-800">{value}</span>
  </div>
);

const WardOccupancyRow = ({ ward }) => {
  const t = useT("ipd");
  const pct = ward.totalBeds > 0 ? Math.round((ward.occupiedBeds * 100) / ward.totalBeds) : 0;
  return (
    <div className="flex items-center gap-3 py-1.5">
      <span className="text-sm text-gray-700 w-40 truncate">{ward.wardName || "-"}</span>
      <div className="flex-1 h-2 rounded-full bg-gray-100 overflow-hidden">
        <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
      <span className="text-xs text-gray-500 w-28 text-end">
        {t("census.occupiedOf", { occupied: ward.occupiedBeds, total: ward.totalBeds })}
      </span>
      {ward.cleaningBeds > 0 && (
        <span className="text-[11px] text-amber-600 w-20 text-end">
          {t("census.cleaningCount", { n: ward.cleaningBeds })}
        </span>
      )}
    </div>
  );
};

export default function IpdCensusPage() {
  const router = useRouter();
  const t = useT("ipd");
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;

  const [wardFilter, setWardFilter] = useState("");

  const { data: occupancyResp } = useGetBedOccupancyQuery(entityId, { skip: !entityId });
  const occupancy = occupancyResp?.data ?? occupancyResp;

  const { data: censusResp, isLoading } = useGetActiveCensusQuery(
    { entityId, wardId: wardFilter || undefined },
    { skip: !entityId, refetchOnMountOrArgChange: true }
  );
  const census = useMemo(() => censusResp?.data ?? censusResp ?? [], [censusResp]);

  const columns = useMemo(
    () => [
      {
        header: t("census.columns.patient"),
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
        header: t("census.columns.admissionNumber"),
        accessor: "admissionNumber",
        render: (row) => <span className="font-medium text-primary">
            <bdi>{row?.admissionNumber || "-"}</bdi>
          </span>,
      },
      {
        header: t("census.columns.location"),
        accessor: "wardName",
        render: (row) => (
          <div className="text-sm text-gray-700">
            {row?.wardName || "-"} / {row?.roomName || "-"} / {row?.bedCode || "-"}
          </div>
        ),
      },
      { header: t("census.columns.service"), accessor: "hospitalServiceName", render: (row) => row?.hospitalServiceName || "-" },
      { header: t("census.columns.attending"), accessor: "attendingPhysicianName", render: (row) => row?.attendingPhysicianName || "-" },
      {
        header: t("census.columns.levelOfCare"),
        accessor: "levelOfCare",
        render: (row) => (row?.levelOfCare ? optionLabel(t, "levelOfCare", row.levelOfCare) : "-"),
      },
      {
        header: t("census.columns.los"),
        accessor: "admissionDate",
        render: (row) => {
          const d = daysSince(row?.admissionDate);
          return <span className="text-sm font-medium">{d === null ? "-" : <bdi>{t("census.losDays", { days: d })}</bdi>}</span>;
        },
      },
      {
        header: t("census.columns.flags"),
        accessor: "flags",
        render: (row) => (
          <div className="flex items-center gap-1 flex-wrap">
            {row?.isVIP && (
              <span className="inline-block rounded-full border border-purple-200 bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-purple-700">
                {t("census.flags.vip")}
              </span>
            )}
            {row?.isolationPrecaution && row.isolationPrecaution !== "None" && (
              <span className="inline-block rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                {optionLabel(t, "isolationPrecaution", row.isolationPrecaution)}
              </span>
            )}
            {row?.isDischargeReady && (
              <span className="inline-block rounded-full border border-green-200 bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
                {t("census.flags.dischargeReady")}
              </span>
            )}
          </div>
        ),
      },
      {
        header: "",
        accessor: "actions",
        render: (row) => (
          <button
            type="button"
            onClick={() => router.push(`/dashboard/ipdAdmission/${row.id}`)}
            className="text-primary text-xs font-semibold hover:underline"
          >
            {t("common.view")}
          </button>
        ),
      },
    ],
    [router, t]
  );

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap">
        <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("census.title")}</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.push(`/dashboard/ipdAdmission/requests`)}>
            <FiList className="w-5 h-5" /> {t("census.admissionQueue")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/ipdBoarding`)}>
            <FiClock className="w-5 h-5" /> {t("census.boardingQueue")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard/ipdAdmission`)}>
            <FiGrid className="w-5 h-5" /> {t("census.admissions")}
          </Button>
          <Button variant="outline" onClick={() => router.push(`/dashboard`)}>
            <GiExitDoor className="w-5 h-5" /> {t("census.exit")}
          </Button>
        </div>
      </div>

      {occupancy && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
          <StatCard label={t("census.stats.totalBeds")} value={occupancy.totalBeds} />
          <StatCard label={t("census.stats.occupied")} value={occupancy.occupiedBeds} tone="bg-red-50 border-red-200" />
          <StatCard label={t("census.stats.vacant")} value={occupancy.vacantBeds} tone="bg-green-50 border-green-200" />
          <StatCard label={t("census.stats.cleaning")} value={occupancy.cleaningBeds} tone="bg-amber-50 border-amber-200" />
          <StatCard label={t("census.stats.occupancy")} value={<bdi>{`${occupancy.occupancyPercent}%`}</bdi>} />
        </div>
      )}

      {occupancy?.byWard?.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-md p-4 mb-4">
          <h2 className="text-sm font-semibold text-gray-700 mb-2">{t("census.occupancyByWard")}</h2>
          <div className="divide-y divide-gray-100">
            {occupancy.byWard.map((w) => (
              <WardOccupancyRow key={w.wardId} ward={w} />
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        <select
          value={wardFilter}
          onChange={(e) => setWardFilter(e.target.value)}
          className="text-sm border border-gray-300 rounded-md px-3 py-2 outline-none"
        >
          <option value="">{t("census.allWards")}</option>
          {occupancy?.byWard?.map((w) => (
            <option key={w.wardId} value={w.wardId}>
              {w.wardName}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white border border-gray-200 rounded-md grid grid-cols-1">
        <DataTable columns={columns} data={census} cardShow pageName={t("census.tableName")} loading={isLoading} />
      </div>
    </div>
  );
}
