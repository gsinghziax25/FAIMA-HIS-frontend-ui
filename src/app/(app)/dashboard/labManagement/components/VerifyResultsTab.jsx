"use client";

import React, { useMemo, useState } from "react";
import { FiCheck, FiX } from "react-icons/fi";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import TableSkeleton from "@/components/reuseableComponents/TableSkeleton";
import {
  useGetLabDashboardQuery,
  useLazyGetResultByOrderItemQuery,
  useVerifyResultMutation,
} from "@/features/api/labWorkflowApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-2.5 text-sm text-gray-700 outline-none transition focus:border-[#446986] focus:ring-2 focus:ring-[#446986]/10";
const labelClass = "block text-xs font-medium text-gray-700 mb-1";

const VerifyResultsTab = () => {
  const t = useT("lab");
  const [selectedItem, setSelectedItem] = useState(null);
  const [resultDetail, setResultDetail] = useState(null);
  const [comments, setComments] = useState("");

  const { data, isLoading } = useGetLabDashboardQuery({});
  const [fetchResult, { isFetching: isLoadingResult }] = useLazyGetResultByOrderItemQuery();
  const [verifyResult, { isLoading: isVerifying }] = useVerifyResultMutation();

  const items = data?.data?.items ?? [];
  const pendingItems = useMemo(
    () => items.filter((i) => i.status === "ResultEntered"),
    [items]
  );

  const columns = [
    { header: t("labVerify.columns.orderNo"), accessor: "orderNumber", sortable: true, columnSearchable: true },
    {
      header: t("labVerify.columns.patient"),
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
    { header: t("labVerify.columns.test"), accessor: "testName", sortable: true, columnSearchable: true },
    {
      header: t("labVerify.columns.action"),
      accessor: "action",
      render: (row) => (
        <Button size="sm" variant="outline" onClick={() => handleSelect(row)}>
          {t("labVerify.review")}
        </Button>
      ),
    },
  ];

  const handleSelect = async (row) => {
    setSelectedItem(row);
    setComments("");
    setResultDetail(null);
    try {
      const res = await fetchResult(row.orderItemId).unwrap();
      setResultDetail(res?.data);
    } catch (err) {
      handleApiError(err);
    }
  };

  const handleVerify = async (approve) => {
    if (!resultDetail?.resultId) return;
    const user = getCurrentUser();
    try {
      const res = await verifyResult({
        resultId: resultDetail.resultId,
        approve,
        comments: comments || null,
        verifiedBy: user?.id || null,
      }).unwrap();
      handleApiSuccess(res?.data?.message || t("labVerify.verifiedFallback"));
      setSelectedItem(null);
      setResultDetail(null);
      setComments("");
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
            data={pendingItems}
            cardShow={true}
            pageName={t("labVerify.pageName")}
          />
        )}
      </div>

      <div className="rounded-2xl border border-gray-200 p-4 h-fit">
        <h3 className="text-sm font-semibold text-gray-800 mb-3">{t("labVerify.panelTitle")}</h3>
        {!selectedItem && (
          <p className="text-xs text-gray-400">{t("labVerify.selectPrompt")}</p>
        )}

        {selectedItem && (
          <div className="space-y-3">
            <div className="text-sm">
              <p className="font-medium text-gray-800">{selectedItem.testName}</p>
              <p className="text-xs text-gray-500">{selectedItem.patientName} · <bdi>{selectedItem.orderNumber}</bdi></p>
            </div>

            {isLoadingResult && <p className="text-xs text-gray-400">{t("labVerify.loadingResult")}</p>}

            {resultDetail && (
              <div className="rounded-lg bg-gray-50 border border-gray-200 p-3 text-sm space-y-1">
                <p><span className="text-gray-500">{t("labVerify.value")}</span> <bdi>{resultDetail.resultValue} {resultDetail.unit}</bdi></p>
                {resultDetail.referenceRange && (
                  <p><span className="text-gray-500">{t("labVerify.reference")}</span> <bdi>{resultDetail.referenceRange}</bdi></p>
                )}
                {resultDetail.isCritical && (
                  <p className="text-red-600 font-medium">{t("labVerify.criticalValue")}</p>
                )}
                {!resultDetail.isCritical && resultDetail.isAbnormal && (
                  <p className="text-orange-600 font-medium">{t("labVerify.abnormal")}</p>
                )}
              </div>
            )}

            <div>
              <span className={labelClass}>{t("labVerify.comments")}</span>
              <textarea
                className={`${inputClass} min-h-[70px] resize-none`}
                value={comments}
                onChange={(e) => setComments(e.target.value)}
              />
            </div>

            <div className="flex gap-2 justify-end">
              <Button
                variant="dangerOutline"
                size="sm"
                disabled={isVerifying || !resultDetail}
                onClick={() => handleVerify(false)}
              >
                <FiX className="w-4 h-4" /> {t("labVerify.reject")}
              </Button>
              <Button
                variant="primary"
                size="sm"
                loading={isVerifying}
                disabled={isVerifying || !resultDetail}
                onClick={() => handleVerify(true)}
              >
                <FiCheck className="w-4 h-4" /> {t("labVerify.approve")}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VerifyResultsTab;
