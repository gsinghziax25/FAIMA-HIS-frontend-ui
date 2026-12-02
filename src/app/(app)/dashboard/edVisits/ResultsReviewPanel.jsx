"use client";

import React from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/button";
import { FiCheckCircle, FiClock } from "react-icons/fi";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { useGetEDPendingResultsQuery, useMarkEDResultReviewedMutation } from "@/features/api/edApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";

const SOURCE_STYLES = {
  Lab: "bg-blue-50 text-blue-700 border-blue-200",
  Radiology: "bg-purple-50 text-purple-700 border-purple-200",
};

const ResultsReviewPanel = ({ open, onOpenChange, visit }) => {
  const t = useT("ed");
  const currentUser = getCurrentUser();
  const edVisitId = visit?.id;

  const { data: resp, refetch } = useGetEDPendingResultsQuery(edVisitId, {
    skip: !edVisitId || !open,
    refetchOnMountOrArgChange: true,
  });
  const items = resp?.data ?? [];
  const pendingCount = items.filter((i) => !i.isReviewed).length;

  const [markReviewed, { isLoading: marking }] = useMarkEDResultReviewedMutation();

  const handleMarkReviewed = async (item) => {
    try {
      await markReviewed({
        edVisitId,
        sourceType: item.sourceType,
        orderItemId: item.orderItemId,
        reviewedBy: currentUser?.id,
      }).unwrap();
      handleApiSuccess(t("edResults.toast.reviewed", { name: item.name }));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("edResults.toast.failed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("edResults.title")}</DialogTitle>
          {visit?.patientName && (
            <>
              <p className="text-sm text-white/80 mt-1">
                {visit.patientName} {visit.patientMRN ? <bdi>({visit.patientMRN})</bdi> : ""}
                {pendingCount > 0 && (
                  <span className="ms-2 text-amber-200 font-semibold">
                    · {t("edResults.pending", { count: pendingCount })}
                  </span>
                )}
              </p>
              {visit.patientNameArabic && (
                <p dir="rtl" className="text-sm text-white/70 text-start">
                  {visit.patientNameArabic}
                </p>
              )}
            </>
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-2">
          {items.length === 0 ? (
            <p className="text-sm text-gray-400">{t("edResults.empty")}</p>
          ) : (
            items.map((item) => (
              <div
                key={`${item.sourceType}-${item.orderItemId}`}
                className={`border rounded-lg px-3.5 py-2.5 flex items-center justify-between gap-3 ${
                  item.isReviewed ? "border-gray-200" : "border-amber-300 bg-amber-50"
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${SOURCE_STYLES[item.sourceType]}`}>
                      {t(`edResults.source.${keySlug(item.sourceType)}`, { defaultValue: item.sourceType })}
                    </span>
                    <span className="text-sm font-medium text-gray-800">{item.name}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {t(`edResults.status.${keySlug(item.status)}`, { defaultValue: item.status })}
                    {item.isReviewed && item.reviewedByName && ` · ${t("edResults.reviewedBy", { name: item.reviewedByName })}`}
                  </p>
                </div>
                {item.isReviewed ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600 shrink-0">
                    <FiCheckCircle className="w-4 h-4" /> {t("edResults.reviewed")}
                  </span>
                ) : (
                  <Button
                    type="button"
                    variant="danger"
                    onClick={() => handleMarkReviewed(item)}
                    disabled={marking}
                    className="shrink-0 !py-1.5 !px-3 !text-xs"
                  >
                    <FiClock className="w-3.5 h-3.5" /> {t("edResults.markReviewed")}
                  </Button>
                )}
              </div>
            ))
          )}
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.close")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ResultsReviewPanel;
