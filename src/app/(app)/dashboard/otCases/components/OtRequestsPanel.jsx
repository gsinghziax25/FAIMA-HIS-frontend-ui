"use client";

import React, { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import { useGetOtProcedureRequestsQuery } from "@/features/api/stationRequestsApi";

// OPD Doctor Station procedure requests routed to the OT (FHIR ServiceRequest waiting for a performer).
// "Schedule" opens the normal booking page for that request; the case then carries OPDProcedureId, which
// moves the request Requested -> Scheduled and, from there, mirrors the case status back to the OPD.
const OtRequestsPanel = ({ source = "OPD" }) => {
  const t = useT("opd");
  const router = useRouter();
  const { date } = useLocaleFormat();
  const { data, isLoading } = useGetOtProcedureRequestsQuery(
    { status: "Requested", source },
    { refetchOnMountOrArgChange: true }
  );

  const rows = useMemo(() => data?.data ?? [], [data]);

  const priorityLabel = (p) =>
    p ? t(`otRequests.priority.${keySlug(p)}`, { defaultValue: String(p) }) : "-";
  const lateralityLabel = (l) =>
    l ? t(`otRequests.laterality.${keySlug(l)}`, { defaultValue: String(l) }) : "-";

  const columns = [
    {
      header: t("otRequests.columns.patient"),
      accessor: "patientName",
      columnSearchable: true,
      render: (row) => (
        <div className="text-sm leading-5">
          <div className="font-medium">{row.patientName || "-"}</div>
          {row.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </div>
          )}
          {row.patientMRN && (
            <div className="text-xs text-gray-500">
              {t("otRequests.columns.mrn")}: <bdi>{row.patientMRN}</bdi>
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("otRequests.columns.procedure"),
      accessor: "procedureName",
      columnSearchable: true,
      render: (row) => (
        <div className="max-w-60 text-sm leading-5">
          <div className="font-medium">{row.procedureName || "-"}</div>
          {row.laterality && row.laterality !== "Not Applicable" && (
            <div className="text-xs text-gray-500">{lateralityLabel(row.laterality)}</div>
          )}
        </div>
      ),
    },
    {
      header: t("otRequests.columns.indication"),
      accessor: "indication",
      render: (row) => <div className="max-w-64 text-sm leading-5">{row.indication || "-"}</div>,
    },
    {
      header: t("otRequests.columns.requestedBy"),
      accessor: "requestedByName",
      render: (row) => <div className="text-sm leading-5">{row.requestedByName || "-"}</div>,
    },
    {
      header: t("otRequests.columns.requestedAt"),
      accessor: "requestedAt",
      sortable: true,
      render: (row) => (
        <div className="text-sm leading-5">
          <bdi>{row.requestedAt ? date(row.requestedAt) : "-"}</bdi>
        </div>
      ),
    },
    {
      header: t("otRequests.columns.priority"),
      accessor: "priority",
      render: (row) => <div className="text-sm leading-5">{priorityLabel(row.priority)}</div>,
    },
    {
      header: t("otRequests.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button
          size="sm"
          variant="primary"
          disabled={!row.patientId}
          onClick={() => router.push(`/dashboard/otCases/create?opdProcedureId=${row.opdProcedureId}`)}
        >
          {t("otRequests.schedule")}
        </Button>
      ),
    },
  ];

  return (
    <div className="bg-white border border-gray-200 rounded-md mt-6 grid grid-cols-1">
      {isLoading ? (
        <TableSkeleton rows={6} columns={columns.length} />
      ) : (
        <DataTable
          columns={columns}
          data={rows}
          cardShow={true}
          pagination={true}
          pageName={t("otRequests.tableName")}
        />
      )}
    </div>
  );
};

export default OtRequestsPanel;
