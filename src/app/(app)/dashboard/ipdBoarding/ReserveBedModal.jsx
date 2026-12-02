"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import Select from "@/components/ui/Select";
import { useGetWardsQuery, useGetVacantBedsQuery, useReserveBedMutation } from "@/features/api/ipdApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";

const ReserveBedModal = ({ open, onOpenChange, bedRequest, onReserved }) => {
  const t = useT("ipd");
  const currentUser = getCurrentUser();
  const entityId = currentUser?.selectedEntityId;
  const [reserveBed, { isLoading: submitting }] = useReserveBedMutation();

  const [wardId, setWardId] = useState("");
  const [bedId, setBedId] = useState("");

  useEffect(() => {
    if (open) {
      setWardId(bedRequest?.preferredWardId || "");
      setBedId("");
    }
  }, [open, bedRequest?.id]);

  const { data: wardsData } = useGetWardsQuery({ pageNumber: 1, pageSize: 200 }, { skip: !open });
  const wardOptions = useMemo(
    () => (wardsData?.data ?? []).map((w) => ({ label: `${w.wardCode} - ${w.wardName}`, value: w.id })),
    [wardsData]
  );

  const { data: vacantBedsData, isFetching: bedsLoading } = useGetVacantBedsQuery(
    { entityId, wardId: wardId || undefined },
    { skip: !open || !entityId, refetchOnMountOrArgChange: true }
  );
  const bedOptions = useMemo(
    () =>
      (vacantBedsData?.data ?? []).map((b) => ({
        label: `${b.bedCode} (${b.bedType}) — ${b.wardName || "-"} / ${b.roomName || "-"}`,
        value: b.id,
      })),
    [vacantBedsData]
  );

  const handleSubmit = async () => {
    if (!bedId) {
      handleApiError(t("boarding.reserve.selectBedError"));
      return;
    }
    try {
      await reserveBed({ id: bedRequest.id, bedId, reservedBy: currentUser?.id }).unwrap();
      handleApiSuccess(t("boarding.toast.reserved"));
      onOpenChange(false);
      onReserved?.();
    } catch (error) {
      handleApiError(error?.data?.message || error, t("boarding.toast.reserveFailed"), t("boarding.toast.reserveFailed"));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("boarding.reserve.title")}</DialogTitle>
          {bedRequest?.patientName && (
            <p className="text-sm text-white/80 mt-1">
              {bedRequest.patientName} {bedRequest.patientMRN ? <bdi>({bedRequest.patientMRN})</bdi> : ""}
            </p>
          )}
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
              {t("boarding.reserve.wardFilter")}
            </label>
            <Select
              options={wardOptions}
              value={wardId}
              onChange={(value) => {
                setWardId(value);
                setBedId("");
              }}
              placeholder={t("boarding.reserve.anyWard")}
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-gray-500 mb-1">
              {t("boarding.reserve.vacantBed")}<span className="text-red-500">*</span>
            </label>
            {!bedsLoading && bedOptions.length === 0 ? (
              <div className="w-full px-4 py-2 border border-red-200 rounded-lg bg-red-50 text-sm text-red-600">
                {wardId ? t("boarding.reserve.noVacantInWard") : t("boarding.reserve.noVacant")}
              </div>
            ) : (
              <Select
                options={bedOptions}
                value={bedId}
                onChange={setBedId}
                placeholder={t("boarding.reserve.selectBed")}
                disabled={bedOptions.length === 0}
              />
            )}
          </div>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" onClick={handleSubmit} disabled={submitting}>
            {submitting ? t("boarding.reserve.reserving") : t("boarding.reserveBed")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReserveBedModal;
