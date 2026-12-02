"use client";

import React, { useMemo, useState } from "react";
import { FiAlertTriangle } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import { useGetLabCriticalAlertQuery } from "@/features/api/labMasterApi";
import { useAcknowledgeCriticalAlertMutation } from "@/features/api/labWorkflowApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const CriticalAlertsTab = () => {
  const t = useT("lab");
  const { lang, date } = useLocaleFormat();
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [comments, setComments] = useState("");

  const { data, isLoading, refetch } = useGetLabCriticalAlertQuery({ pageSize: 100 });
  const [acknowledgeAlert, { isLoading: isAcking }] = useAcknowledgeCriticalAlertMutation();

  const alerts = data?.data ?? [];
  const openAlerts = useMemo(
    () => alerts.filter((a) => a.isAcknowledged !== true),
    [alerts]
  );

  const columns = [
    {
      header: t("labCritical.columns.patient"),
      accessor: "patientName",
      sortable: true,
      columnSearchable: true,
      render: (row) => (
        <div>
          <div>{row?.patientName}</div>
          {row?.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </div>
          )}
        </div>
      ),
    },
    {
      header: t("labCritical.columns.severity"),
      accessor: "severity",
      render: (row) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <span
            className={`text-xs font-semibold px-2 py-1 rounded-full border ${
              row.severity === "Delta"
                ? "bg-orange-50 text-orange-700 border-orange-200"
                : "bg-red-50 text-red-700 border-red-200"
            }`}
          >
            {t(`labCritical.severity.${keySlug(row.severity || "Critical")}`, {
              defaultValue: row.severity || "Critical",
            })}
          </span>
          {row.isEscalated && (
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-600 text-white animate-pulse">
              {t("labCritical.escalated")}
            </span>
          )}
        </div>
      ),
    },
    { header: t("labCritical.columns.message"), accessor: "message" },
    {
      header: t("labCritical.columns.notifiedAt"),
      accessor: "notifiedAt",
      render: (row) =>
        row.notifiedAt ? (
          <bdi>
            {date(row.notifiedAt)}{" "}
            {new Date(row.notifiedAt).toLocaleTimeString(timeLocale(lang), {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </bdi>
        ) : (
          "—"
        ),
    },
    {
      header: t("labCritical.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => { setSelectedAlert(row); setComments(""); }}>
          {t("labCritical.acknowledge")}
        </Button>
      ),
    },
  ];

  const handleAcknowledge = async () => {
    if (!selectedAlert) return;
    const user = getCurrentUser();
    try {
      await acknowledgeAlert({
        alertId: selectedAlert.id,
        acknowledgedBy: user?.id || null,
        comments: comments || null,
      }).unwrap();
      handleApiSuccess(t("labCritical.acknowledged"));
      setSelectedAlert(null);
      setComments("");
      refetch();
    } catch (err) {
      handleApiError(err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        {isLoading ? (
          <TableSkeleton rowsPerPage={10} />
        ) : (
          <DataTable
            columns={columns}
            data={openAlerts}
            cardShow={true}
            pageName={t("labCritical.pageName")}
          />
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("labCritical.panelTitle")}</h3>
        {!selectedAlert && (
          <p className="text-xs text-gray-400">{t("labCritical.selectPrompt")}</p>
        )}
        {selectedAlert && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3">
              <FiAlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-800">{selectedAlert.patientName}</p>
                <p className="text-xs text-red-700">{selectedAlert.message}</p>
              </div>
            </div>
            <div>
              <span className={labelClass}>{t("labCritical.comments")}</span>
              <textarea
                className={`${inputClass} min-h-[70px] resize-none`}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedAlert(null)}>{t("common.cancel")}</Button>
              <Button
                variant="primary"
                size="sm"
                loading={isAcking}
                disabled={isAcking}
                onClick={handleAcknowledge}
              >
                {t("labCritical.confirmAck")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CriticalAlertsTab;
