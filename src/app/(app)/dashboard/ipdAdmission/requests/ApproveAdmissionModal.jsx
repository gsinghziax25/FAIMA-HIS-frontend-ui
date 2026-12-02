"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import Select from "@/components/ui/Select";
import {
  useApproveAdmissionRequestMutation,
  useGetAdmissionRequestBedFitQuery,
  useGetWardsQuery,
  useGetRoomsByWardQuery,
  useGetBedsByRoomQuery,
} from "@/features/api/ipdApi";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useSpecialityList } from "@/hooks/useAsyncOptions/useSpecialityList";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import {
  PATIENT_CLASS_OPTIONS,
  FINANCIAL_CLASS_OPTIONS,
  LEVEL_OF_CARE_OPTIONS,
} from "../constants";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat, dateLocale, timeLocale } from "@/lib/i18n/format";
import { localizeOptions, optionLabel } from "../optionLabels";

const emptyForm = () => ({
  wardId: "",
  roomId: "",
  bedId: "",
  noBedAvailable: false,
  attendingPhysicianId: "",
  hospitalServiceId: "",
  patientClass: "Inpatient",
  financialClass: "",
  levelOfCare: "General Ward",
  expectedLOS: "",
  reviewComments: "",
});

const providerOptionLabel = (p) =>
  p?.specializationName ? `${p.providerName} (${p.specializationName})` : p?.providerName;

const ApproveAdmissionModal = ({ open, onOpenChange, request, onApproved }) => {
  const t = useT("ipd");
  const { lang } = useLocaleFormat();
  const patientClassOptions = useMemo(
    () => localizeOptions(t, "patientClass", PATIENT_CLASS_OPTIONS),
    [t]
  );
  const financialClassOptions = useMemo(
    () => localizeOptions(t, "financialClass", FINANCIAL_CLASS_OPTIONS),
    [t]
  );
  const levelOfCareOptions = useMemo(
    () => localizeOptions(t, "levelOfCare", LEVEL_OF_CARE_OPTIONS),
    [t]
  );
  // Same local-time semantics as the old toLocaleString(), with locale-aware date + clock.
  const formatRequestedOn = (iso) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "-";
    return `${d.toLocaleDateString(dateLocale(lang))} ${d.toLocaleTimeString(timeLocale(lang))}`;
  };
  const currentUser = getCurrentUser();
  const [approveRequest, { isLoading: submitting }] = useApproveAdmissionRequestMutation();
  const loadPhysicians = useProviderMasterList();
  const loadSpecialities = useSpecialityList();

  const [form, setForm] = useState(emptyForm);
  useEffect(() => {
    if (open) setForm(emptyForm());
  }, [open, request?.id]);

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const { data: wardsData } = useGetWardsQuery({ pageNumber: 1, pageSize: 200 }, { skip: !open });
  const wardOptions = useMemo(
    () => (wardsData?.data ?? []).map((w) => ({ label: `${w.wardCode} - ${w.wardName}`, value: w.id })),
    [wardsData]
  );

  const { data: roomsByWard } = useGetRoomsByWardQuery(form.wardId, { skip: !open || !form.wardId });
  const roomOptions = useMemo(
    () => (roomsByWard?.data ?? []).map((r) => ({ label: `${r.roomCode} - ${r.roomName}`, value: r.id })),
    [roomsByWard]
  );

  const { data: bedsByRoom, isFetching: bedsLoading } = useGetBedsByRoomQuery(form.roomId, {
    skip: !open || !form.roomId,
    refetchOnMountOrArgChange: true,
  });
  // Placement pre-check: only beds that satisfy the approval's own rules are offered, and the
  // vacant beds that do not fit are listed with the specific reason (instead of the approval
  // failing afterwards with a generic mismatch error).
  const { data: bedFit } = useGetAdmissionRequestBedFitQuery(
    {
      id: request?.id,
      roomId: form.roomId,
      hospitalServiceId: form.hospitalServiceId,
      levelOfCare: form.levelOfCare,
      patientClass: form.patientClass,
    },
    { skip: !open || !request?.id || !form.roomId }
  );
  const fitByBed = useMemo(() => {
    const map = new Map();
    (bedFit?.data ?? []).forEach((f) => map.set(f.bedId, f));
    return map;
  }, [bedFit]);
  const vacantBeds = useMemo(
    () => (bedsByRoom?.data ?? []).filter((b) => b.status === "Vacant"),
    [bedsByRoom]
  );
  const bedOptions = useMemo(
    () =>
      vacantBeds
        .filter((b) => fitByBed.get(b.id)?.fits !== false)
        .map((b) => ({ label: `${b.bedCode} (${b.bedType})`, value: b.id })),
    [vacantBeds, fitByBed]
  );
  const misfitBeds = useMemo(
    () => vacantBeds.filter((b) => fitByBed.get(b.id)?.fits === false),
    [vacantBeds, fitByBed]
  );
  const roomSelected = Boolean(form.roomId) && !bedsLoading;
  const hasVacantBeds = vacantBeds.length > 0;
  const noBedFits = hasVacantBeds && bedOptions.length === 0;

  // A previously chosen bed that stops fitting (service / level of care changed) is dropped.
  useEffect(() => {
    if (form.bedId && fitByBed.get(form.bedId)?.fits === false) setForm((prev) => ({ ...prev, bedId: "" }));
  }, [fitByBed, form.bedId]);

  const handleWardChange = (value) => {
    setField("wardId", value);
    setField("roomId", "");
    setField("bedId", "");
  };
  const handleRoomChange = (value) => {
    setField("roomId", value);
    setField("bedId", "");
  };

  const handleSubmit = async () => {
    const missing = [];
    if (!form.noBedAvailable) {
      if (!form.wardId) missing.push(t("admApprove.fields.ward"));
      if (!form.roomId) missing.push(t("admApprove.fields.room"));
      if (!form.bedId) missing.push(t("admApprove.fields.bed"));
    }
    if (!form.attendingPhysicianId) missing.push(t("admApprove.fields.attendingPhysician"));
    if (!form.hospitalServiceId) missing.push(t("admApprove.fields.hospitalService"));
    if (!form.financialClass) missing.push(t("admApprove.fields.financialClass"));

    if (missing.length) {
      handleApiError(
        t("admApprove.missing", {
          fields: missing.join(t("admApprove.listSeparator")),
        })
      );
      return;
    }

    try {
      const result = await approveRequest({
        id: request.id,
        reviewedBy: currentUser?.id,
        reviewComments: form.reviewComments || null,
        wardId: form.noBedAvailable ? null : form.wardId,
        roomId: form.noBedAvailable ? null : form.roomId,
        bedId: form.noBedAvailable ? null : form.bedId,
        attendingPhysicianId: form.attendingPhysicianId,
        hospitalServiceId: form.hospitalServiceId,
        patientClass: form.patientClass,
        financialClass: form.financialClass,
        levelOfCare: form.levelOfCare,
        expectedLOS: form.expectedLOS ? Number(form.expectedLOS) : null,
      }).unwrap();
      onOpenChange(false);
      const data = result?.data ?? result;
      handleApiSuccess(
        data?.admissionId
          ? t("admApprove.approvedAdmitted")
          : t("admApprove.approvedBoarding")
      );
      onApproved?.();
    } catch (error) {
      handleApiError(
        error?.data?.message || error,
        t("admApprove.failed"),
        t("admApprove.failed")
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden z-100" showCloseButton>
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">{t("admApprove.title")}</DialogTitle>
          {request?.patientName && (
            <p className="text-sm text-white/80 mt-1">
              {request.patientName}
              {request.patientMRN ? (
                <>
                  {" ("}
                  <bdi>{request.patientMRN}</bdi>
                  {")"}
                </>
              ) : null}
              {request.otCaseId ? (
                <>
                  {" · "}
                  {t("admApprove.context.otCase")} <bdi>{request.otCaseNumber || ""}</bdi>
                </>
              ) : request.edVisitId ? (
                <>
                  {" · "}
                  {t("admApprove.context.edVisit")} <bdi>{request.edVisitNumber || ""}</bdi>
                </>
              ) : request.visitNumber ? (
                <>
                  {" · "}
                  {t("admApprove.context.visit")} <bdi>{request.visitNumber}</bdi>
                </>
              ) : null}
            </p>
          )}
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-5">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500 ">
              {t("admApprove.sections.details")}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-gray-500">{t("admApprove.details.requestedBy")}</span>
                <p className="font-medium text-gray-800">{request?.requestedByDoctorName || "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("admApprove.details.requestedOn")}</span>
                <p className="font-medium text-gray-800">
                  {request?.requestedOn ? <bdi>{formatRequestedOn(request.requestedOn)}</bdi> : "-"}
                </p>
              </div>
              <div>
                <span className="text-gray-500">{t("admApprove.details.admissionType")}</span>
                <p className="font-medium text-gray-800">{request?.admissionType ? optionLabel(t, "admissionType", request.admissionType) : "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("admApprove.details.priority")}</span>
                <p className="font-medium text-gray-800">{request?.priority ? optionLabel(t, "priority", request.priority) : "-"}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("admApprove.details.preferredWard")}</span>
                <p className="font-medium text-gray-800">{request?.preferredWardName || t("admApprove.details.noPreference")}</p>
              </div>
              <div>
                <span className="text-gray-500">{t("admApprove.details.status")}</span>
                <p className="font-medium text-gray-800">{request?.status
                    ? t(`admRequests.status.${keySlug(request.status)}`, { defaultValue: request.status })
                    : "-"}</p>
              </div>
              <div className="sm:col-span-2">
                <span className="text-gray-500">{t("admApprove.details.admittingDiagnosis")}</span>
                <p className="font-medium text-gray-800 whitespace-pre-wrap">{request?.admittingDiagnosis || "-"}</p>
              </div>
              {request?.clinicalReason && (
                <div className="sm:col-span-2">
                  <span className="text-gray-500">{t("admApprove.details.clinicalReason")}</span>
                  <p className="font-medium text-gray-800 whitespace-pre-wrap">{request.clinicalReason}</p>
                </div>
              )}
            </div>
          </div>

          <h3 className="text-xs font-bold uppercase tracking-wide text-gray-500 mb-2">
            {t("admApprove.sections.approval")}
          </h3>

          {!form.noBedAvailable && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {t("admApprove.fields.ward")}<span className="text-red-500">*</span>
                </label>
                <Select options={wardOptions} value={form.wardId} onChange={handleWardChange} placeholder={t("admApprove.placeholders.ward")} />
              </div>
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {t("admApprove.fields.room")}<span className="text-red-500">*</span>
                </label>
                <Select
                  options={roomOptions}
                  value={form.roomId}
                  onChange={handleRoomChange}
                  placeholder={t("admApprove.placeholders.room")}
                  disabled={roomOptions.length === 0}
                />
              </div>
              <div>
                <label className="block font-medium mb-2 md:text-sm lg:text-base">
                  {t("admApprove.fields.bed")}<span className="text-red-500">*</span>
                </label>
                {roomSelected && (!hasVacantBeds || noBedFits) ? (
                  <div className="w-full px-4 py-2 border border-red-200 rounded-lg bg-red-50 text-sm text-red-600">
                    {noBedFits ? t("admApprove.bedFit.noneFit") : t("admApprove.noVacantBeds")}
                  </div>
                ) : (
                  <Select
                    options={bedOptions}
                    value={form.bedId}
                    onChange={(value) => setField("bedId", value)}
                    placeholder={t("admApprove.placeholders.bed")}
                    disabled={bedOptions.length === 0}
                  />
                )}
              </div>
            </div>
          )}

          {!form.noBedAvailable && misfitBeds.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <p className="mb-1 font-medium">{t("admApprove.bedFit.hiddenTitle")}</p>
              <ul className="space-y-0.5">
                {misfitBeds.map((b) => (
                  <li key={b.id}>
                    <bdi className="font-medium">{b.bedCode}</bdi>: {(fitByBed.get(b.id)?.reasons ?? []).join("; ")}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={form.noBedAvailable}
              onChange={(e) => {
                const checked = e.target.checked;
                setForm((prev) => ({ ...prev, noBedAvailable: checked, wardId: "", roomId: "", bedId: "" }));
              }}
              className="w-4 h-4 accent-primary"
            />
            {t("admApprove.noBedAvailable")}
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admApprove.fields.attendingPhysician")}<span className="text-red-500">*</span>
              </label>
              <Select
                loadOptions={loadPhysicians}
                getOptionValue={(p) => p.id}
                getOptionLabel={providerOptionLabel}
                value={form.attendingPhysicianId}
                onChange={(value) => setField("attendingPhysicianId", value)}
                placeholder={t("admApprove.placeholders.attendingPhysician")}
                searchPlaceholder={t("admApprove.placeholders.searchPhysicians")}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admApprove.fields.hospitalService")}<span className="text-red-500">*</span>
              </label>
              <Select
                loadOptions={loadSpecialities}
                getOptionValue={(s) => s.id}
                getOptionLabel={(s) => s.specialityName}
                value={form.hospitalServiceId}
                onChange={(value) => setField("hospitalServiceId", value)}
                placeholder={t("admApprove.placeholders.hospitalService")}
                searchPlaceholder={t("admApprove.placeholders.searchServices")}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">{t("admApprove.fields.patientClass")}</label>
              <Select
                options={patientClassOptions}
                value={form.patientClass}
                onChange={(value) => setField("patientClass", value)}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("admApprove.fields.financialClass")}<span className="text-red-500">*</span>
              </label>
              <Select
                options={financialClassOptions}
                value={form.financialClass}
                onChange={(value) => setField("financialClass", value)}
                placeholder={t("admApprove.placeholders.select")}
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">{t("admApprove.fields.levelOfCare")}</label>
              <Select
                options={levelOfCareOptions}
                value={form.levelOfCare}
                onChange={(value) => setField("levelOfCare", value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">{t("admApprove.fields.expectedLos")}</label>
              <input
                type="number"
                min="0"
                value={form.expectedLOS}
                onChange={(e) => setField("expectedLOS", e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-primary focus:ring-1"
              />
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">{t("admApprove.fields.comments")}</label>
              <input
                value={form.reviewComments}
                onChange={(e) => setField("reviewComments", e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg outline-none focus:ring-primary focus:ring-1"
              />
            </div>
          </div>
        </div>

        <div className="border-t p-4 flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button type="button" variant="danger" onClick={handleSubmit} disabled={submitting}>
            {submitting
              ? t("common.saving")
              : form.noBedAvailable
                ? t("admApprove.buttons.approveBoarding")
                : t("admApprove.buttons.approveAdmit")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ApproveAdmissionModal;
