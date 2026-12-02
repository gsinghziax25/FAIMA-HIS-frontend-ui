"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import Select from "@/components/ui/Select";
import {
  useCreateTransferMutation,
  useGetWardsQuery,
  useGetRoomsByWardQuery,
  useGetBedsByRoomQuery,
} from "@/features/api/ipdApi";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { TRANSFER_REASON_OPTIONS } from "../constants";
import { useT } from "@/lib/i18n/useT";
import { localizeOptions } from "../optionLabels";


const emptyTransferForm = () => ({
  toWardId: "",
  toRoomId: "",
  toBedId: "",
  transferReason: "",
  sendingPhysicianId: "",
  receivingPhysicianId: "",
  clinicalHandoverNotes: "",
  medicationHandoverNotes: "",
  pendingInvestigations: "",
});

const providerOptionLabel = (p) =>
  p?.specializationName
    ? `${p.providerName} (${p.specializationName})`
    : p?.providerName;

const dischargeTextareaClass =
  "w-full px-4 py-3 border border-gray-300 rounded-lg h-20 outline-none transition focus:outline-none focus:ring-primary focus:ring-1";

const TransferRequestModal = ({ open, onOpenChange, admission }) => {
  const t = useT("ipd");
  const optional = (key) => `${t(key)} ${t("admTransfer.optionalSuffix")}`;
  const reasonOptions = useMemo(
    () => localizeOptions(t, "transferReason", TRANSFER_REASON_OPTIONS),
    [t]
  );
  const [createTransfer, { isLoading: submitting }] = useCreateTransferMutation();
  const loadSendingPhysicians = useProviderMasterList();
  const loadReceivingPhysicians = useProviderMasterList();

  const [form, setForm] = useState(emptyTransferForm);

  useEffect(() => {
    if (open) setForm(emptyTransferForm());
  }, [open, admission?.id]);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const { data: wardsData } = useGetWardsQuery({ pageNumber: 1, pageSize: 200 }, { skip: !open });
  const wardOptions = useMemo(
    () => (wardsData?.data ?? []).map((w) => ({ label: `${w.wardCode} - ${w.wardName}`, value: w.id })),
    [wardsData]
  );

  const { data: roomsByWard } = useGetRoomsByWardQuery(form.toWardId, { skip: !open || !form.toWardId });
  const roomOptions = useMemo(
    () => (roomsByWard?.data ?? []).map((r) => ({ label: `${r.roomCode} - ${r.roomName}`, value: r.id })),
    [roomsByWard]
  );

  const { data: bedsByRoom, isFetching: bedsLoading } = useGetBedsByRoomQuery(form.toRoomId, {
    skip: !open || !form.toRoomId,
    refetchOnMountOrArgChange: true,
  });
  const bedOptions = useMemo(
    () =>
      (bedsByRoom?.data ?? [])
        .filter((b) => b.status === "Vacant")
        .map((b) => ({ label: `${b.bedCode} (${b.bedType})`, value: b.id })),
    [bedsByRoom]
  );
  const roomSelected = Boolean(form.toRoomId) && !bedsLoading;
  const hasVacantBeds = bedOptions.length > 0;

  const handleWardChange = (value) => {
    setField("toWardId", value);
    setField("toRoomId", "");
    setField("toBedId", "");
  };
  const handleRoomChange = (value) => {
    setField("toRoomId", value);
    setField("toBedId", "");
  };

  const handleSubmit = async () => {
    const missing = [];
    if (!form.toWardId) missing.push(t("admTransfer.fields.toWard"));
    if (!form.toRoomId) missing.push(t("admTransfer.fields.toRoom"));
    if (!form.toBedId) missing.push(t("admTransfer.fields.toBed"));
    if (!form.transferReason) missing.push(t("admTransfer.fields.transferReason"));

    if (missing.length) {
      handleApiError(
        t("admTransfer.missing", {
          fields: missing.join(t("admTransfer.listSeparator")),
        })
      );
      return;
    }

    const payload = {
      admissionId: admission.id,
      toWardId: form.toWardId,
      toRoomId: form.toRoomId,
      toBedId: form.toBedId,
      transferReason: form.transferReason,
      sendingPhysicianId: form.sendingPhysicianId || null,
      receivingPhysicianId: form.receivingPhysicianId || null,
      clinicalHandoverNotes: form.clinicalHandoverNotes || null,
      medicationHandoverNotes: form.medicationHandoverNotes || null,
      pendingInvestigations: form.pendingInvestigations || null,
    };

    try {
      const result = await createTransfer(payload);
      if (result?.error) {
        handleApiError(result?.error?.data?.message || result?.error);
        return;
      }
      onOpenChange(false);
      handleApiSuccess(t("admTransfer.requested"));
    } catch (error) {
      handleApiError(error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("admTransfer.title")}
            {admission?.admissionNumber ? (
              <>
                {" — "}
                <bdi>{admission.admissionNumber}</bdi>
              </>
            ) : null}
          </DialogTitle>
          {admission?.patientName && (
            <p className="text-sm text-white/80 mt-1">
              {admission.patientName}
              {admission.patientMRN ? (
                <>
                  {" ("}
                  <bdi>{admission.patientMRN}</bdi>
                  {")"}
                </>
              ) : null}
              {" — "}
              {t("admTransfer.currently")}{" "}
              <bdi>
                {[admission.wardName, admission.roomName, admission.bedCode].filter(Boolean).join(" / ")}
              </bdi>
            </p>
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admTransfer.fields.toWard")}<span className="text-red-500">*</span>
              </label>
              <Select
                options={wardOptions}
                value={form.toWardId}
                onChange={handleWardChange}
                placeholder={t("admTransfer.placeholders.ward")}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admTransfer.fields.toRoom")}<span className="text-red-500">*</span>
              </label>
              <Select
                options={roomOptions}
                value={form.toRoomId}
                onChange={handleRoomChange}
                placeholder={t("admTransfer.placeholders.room")}
                disabled={roomOptions.length === 0}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admTransfer.fields.toBed")}<span className="text-red-500">*</span>
              </label>
              {roomSelected && !hasVacantBeds ? (
                <div className="w-full px-4 py-2 border border-red-200 rounded-lg bg-red-50 text-sm text-red-600">
                  {t("admTransfer.noVacantBeds")}
                </div>
              ) : (
                <Select
                  options={bedOptions}
                  value={form.toBedId}
                  onChange={(value) => setField("toBedId", value)}
                  placeholder={t("admTransfer.placeholders.bed")}
                  disabled={bedOptions.length === 0}
                />
              )}
            </div>
          </div>

          <div>
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("admTransfer.fields.transferReason")}<span className="text-red-500">*</span>
            </label>
            <Select
              options={reasonOptions}
              value={form.transferReason}
              onChange={(value) => setField("transferReason", value)}
              placeholder={t("admTransfer.placeholders.reason")}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admTransfer.fields.sendingPhysician")}
              </label>
              <Select
                loadOptions={loadSendingPhysicians}
                getOptionValue={(p) => p.id}
                getOptionLabel={providerOptionLabel}
                value={form.sendingPhysicianId}
                onChange={(value) => setField("sendingPhysicianId", value)}
                placeholder={t("admTransfer.placeholders.sendingPhysician")}
                searchPlaceholder={t("admTransfer.placeholders.searchPhysicians")}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admTransfer.fields.receivingPhysician")}
              </label>
              <Select
                loadOptions={loadReceivingPhysicians}
                getOptionValue={(p) => p.id}
                getOptionLabel={providerOptionLabel}
                value={form.receivingPhysicianId}
                onChange={(value) => setField("receivingPhysicianId", value)}
                placeholder={t("admTransfer.placeholders.receivingPhysician")}
                searchPlaceholder={t("admTransfer.placeholders.searchPhysicians")}
              />
            </div>
          </div>

          <div className="rounded-lg border border-gray-200 p-4 space-y-3">
            <h4 className="font-semibold text-sm text-gray-800">
              {t("admTransfer.sections.handoff")}
            </h4>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admTransfer.fields.clinicalHandoverNotes")}
              </label>
              <textarea
                value={form.clinicalHandoverNotes}
                onChange={(e) => setField("clinicalHandoverNotes", e.target.value)}
                placeholder={t("admTransfer.placeholders.sbar")}
                className={dischargeTextareaClass}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admTransfer.fields.medicationHandoverNotes")}
              </label>
              <textarea
                value={form.medicationHandoverNotes}
                onChange={(e) => setField("medicationHandoverNotes", e.target.value)}
                className={dischargeTextareaClass}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {optional("admTransfer.fields.pendingInvestigations")}
              </label>
              <textarea
                value={form.pendingInvestigations}
                onChange={(e) => setField("pendingInvestigations", e.target.value)}
                className={dischargeTextareaClass}
              />
            </div>
          </div>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" onClick={handleSubmit} disabled={submitting}>
            {submitting ? t("admTransfer.buttons.submitting") : t("admTransfer.buttons.request")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TransferRequestModal;