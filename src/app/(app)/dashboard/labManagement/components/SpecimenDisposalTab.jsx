"use client";

import React, { useState } from "react";
import { FiTrash2 } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import {
  useGetSamplesPendingDisposalQuery,
  useDisposeSampleMutation,
} from "@/features/api/labWorkflowApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat, timeLocale } from "@/lib/i18n/format";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const SpecimenDisposalTab = () => {
  const t = useT("lab");
  const { lang, date } = useLocaleFormat();
  const [selectedSample, setSelectedSample] = useState(null);
  const [disposalReason, setDisposalReason] = useState("");

  const { data, isLoading, refetch } = useGetSamplesPendingDisposalQuery();
  const [disposeSample, { isLoading: isDisposing }] = useDisposeSampleMutation();

  const samples = data?.data ?? [];

  const columns = [
    {
      header: t("labDisposal.columns.sampleCode"),
      accessor: "sampleCode",
      columnSearchable: true,
      render: (row) => (row.sampleCode ? <bdi>{row.sampleCode}</bdi> : "—"),
    },
    {
      header: t("labDisposal.columns.patient"),
      accessor: "patientName",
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
    { header: t("labDisposal.columns.test"), accessor: "testName" },
    {
      header: t("labDisposal.columns.status"),
      accessor: "status",
      render: (row) =>
        row?.status
          ? t(`labDisposal.status.${keySlug(row.status)}`, { defaultValue: row.status })
          : "—",
    },
    { header: t("labDisposal.columns.location"), accessor: "currentLocation" },
    {
      header: t("labDisposal.columns.retentionExpired"),
      accessor: "retentionExpiresOn",
      render: (row) =>
        row.retentionExpiresOn ? (
          <bdi>
            {date(row.retentionExpiresOn)}{" "}
            {new Date(row.retentionExpiresOn).toLocaleTimeString(timeLocale(lang), {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </bdi>
        ) : (
          "—"
        ),
    },
    {
      header: t("labDisposal.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setSelectedSample(row);
            setDisposalReason("");
          }}
        >
          {t("labDisposal.dispose")}
        </Button>
      ),
    },
  ];

  const handleDispose = async () => {
    if (!selectedSample || !disposalReason.trim()) return;
    const user = getCurrentUser();
    try {
      await disposeSample({
        sampleId: selectedSample.sampleId,
        disposedBy: user?.id || null,
        disposalReason: disposalReason.trim(),
      }).unwrap();
      handleApiSuccess(t("labDisposal.disposed"));
      setSelectedSample(null);
      setDisposalReason("");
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
            data={samples}
            cardShow={true}
            pageName={t("labDisposal.pageName")}
          />
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("labDisposal.panelTitle")}</h3>
        {!selectedSample && (
          <p className="text-xs text-gray-400">
            {t("labDisposal.selectPrompt")}
          </p>
        )}
        {selectedSample && (
          <div className="space-y-3">
            <div className="flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3">
              <FiTrash2 className="w-5 h-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-medium text-gray-800"><bdi>{selectedSample.sampleCode}</bdi></p>
                <p className="text-xs text-amber-800">
                  {selectedSample.patientName} · {selectedSample.testName}
                </p>
              </div>
            </div>
            <div>
              <span className={labelClass}>{t("labDisposal.disposalReason")}</span>
              <textarea
                className={`${inputClass} min-h-[70px] resize-none`}
                value={disposalReason}
                onChange={(e) => setDisposalReason(e.target.value)}
                placeholder={t("labDisposal.reasonPlaceholder")}
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setSelectedSample(null)}>
                {t("common.cancel")}
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={isDisposing}
                disabled={isDisposing || !disposalReason.trim()}
                onClick={handleDispose}
              >
                {t("labDisposal.confirmDisposal")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpecimenDisposalTab;
