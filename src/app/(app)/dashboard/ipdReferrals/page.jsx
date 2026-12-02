"use client";

import React, { useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FiShare2, FiPlus } from "react-icons/fi";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import TimeConvert from "@/components/helper/TimeConverter";
import Select from "@/components/ui/Select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import { buildCreatePayload } from "@/utils/buildPayloadMeta";
import { useProviderMasterList } from "@/hooks/useAsyncOptions/useProviderMasterList";
import { useGetAdmissionByIdQuery } from "@/features/api/ipdApi";
import { useGetReferralTypeMasterQuery } from "@/features/api/opdMasterApi";
import {
  useLazyGetSpecialityListQuery,
  useSpecialityMasterByIdQuery,
} from "@/features/api/serviceMaster";
import {
  useGetReferralsByAdmissionQuery,
  useCreateReferralMutation,
  useAcceptReferralMutation,
  useDeclineReferralMutation,
  useCompleteReferralMutation,
  useCancelReferralMutation,
} from "@/features/api/ipdReferralApi";
import AdmissionSearchPicker from "../ipdAdmission/components/AdmissionSearchPicker";
import InpatientPatientBanner from "../ipdAdmission/components/InpatientPatientBanner";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";

const inputClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";
const textareaClass =
  "w-full px-3 py-2 border border-gray-300 rounded-lg h-24 outline-none transition focus:outline-none focus:ring-primary focus:ring-1 text-sm";

const providerOptionLabel = (p) =>
  p?.specializationName
    ? `${p.providerName} (${p.specializationName})`
    : p?.providerName;

const PRIORITY_OPTIONS = ["Routine", "Urgent", "Emergency"];
const PRIORITY_STYLES = {
  Emergency: "bg-red-50 text-red-700 border-red-300",
  Urgent: "bg-orange-50 text-orange-700 border-orange-200",
  Routine: "bg-gray-50 text-gray-600 border-gray-200",
};
const STATUS_STYLES = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Accepted: "bg-blue-50 text-blue-700 border-blue-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
  Declined: "bg-red-50 text-red-700 border-red-300",
  Cancelled: "bg-gray-100 text-gray-600 border-gray-300",
};

const Badge = ({ text, styles }) => (
  <span
    className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
      styles || "bg-gray-100 text-gray-600 border-gray-300"
    }`}
  >
    {text || "-"}
  </span>
);

const DeclineDialog = ({
  open,
  onOpenChange,
  referral,
  onConfirm,
  submitting,
}) => {
  const t = useT("ipd");
  const [feedback, setFeedback] = useState("");
  const specialtyIsId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(
    referral?.specialty || ""
  );
  const { data: specialtyResponse } = useSpecialityMasterByIdQuery(
    { id: referral?.specialty },
    { skip: !open || !specialtyIsId }
  );
  const specialtyName =
    referral?.specialtyName ||
    (specialtyIsId
      ? specialtyResponse?.data?.specialityName
      : referral?.specialty);
  React.useEffect(() => {
    if (open) setFeedback("");
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg gap-0 rounded-xl bg-white p-0">
        <div className="bg-primary px-5 py-5 pe-14 sm:px-6 sm:pe-14">
          <DialogTitle className="text-lg font-semibold leading-normal text-white">
            {t("ipdReferrals.decline.title")}
          </DialogTitle>
          <DialogDescription className="mt-1 break-words text-sm text-white/80">
            {specialtyName ||
              referral?.referralType ||
              referral?.referredToProviderName ||
              t("ipdReferrals.decline.description", {
                defaultValue: "Add a reason for declining this referral.",
              })}
          </DialogDescription>
        </div>
        <div className="px-5 py-6 sm:px-6">
          <label
            htmlFor="decline-referral-reason"
            className="mb-2 block text-sm font-medium text-gray-800"
          >
            {t("ipdReferrals.decline.placeholder")}
          </label>
          <textarea
            id="decline-referral-reason"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder={t("ipdReferrals.decline.placeholder")}
            disabled={submitting}
            className={`${textareaClass} block min-h-28 resize-y bg-white`}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-6">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            {t("common.back")}
          </Button>
          <Button
            variant="danger"
            disabled={submitting}
            onClick={() => onConfirm(feedback)}
          >
            {t("ipdReferrals.actions.decline")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const CompleteDialog = ({
  open,
  onOpenChange,
  referral,
  onConfirm,
  submitting,
}) => {
  const t = useT("ipd");
  const [feedback, setFeedback] = useState("");
  const specialtyIsId = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(
    referral?.specialty || ""
  );
  const { data: specialtyResponse } = useSpecialityMasterByIdQuery(
    { id: referral?.specialty },
    { skip: !open || !specialtyIsId }
  );
  const specialtyName =
    referral?.specialtyName ||
    (specialtyIsId
      ? specialtyResponse?.data?.specialityName
      : referral?.specialty);
  React.useEffect(() => {
    if (open) setFeedback("");
  }, [open]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg gap-0 rounded-xl bg-white p-0">
        <div className="bg-primary px-5 py-5 pe-14 sm:px-6 sm:pe-14">
          <DialogTitle className="text-lg font-semibold leading-normal text-white">
            {t("ipdReferrals.complete.title")}
          </DialogTitle>
          <DialogDescription className="mt-1 break-words text-sm text-white/80">
            {specialtyName ||
              referral?.referralType ||
              referral?.referredToProviderName ||
              t("ipdReferrals.complete.description", {
                defaultValue:
                  "Add consultation feedback to complete this referral.",
              })}
          </DialogDescription>
        </div>
        <div className="px-5 py-6 sm:px-6">
          <label
            htmlFor="complete-referral-feedback"
            className="mb-2 block text-sm font-medium text-gray-800"
          >
            {t("ipdReferrals.complete.placeholder")}
          </label>
          <textarea
            id="complete-referral-feedback"
            aria-required="true"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder={t("ipdReferrals.complete.placeholder")}
            disabled={submitting}
            className={`${textareaClass} block min-h-28 resize-y bg-white`}
          />
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-6">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            {t("common.back")}
          </Button>
          <Button
            variant="primary"
            disabled={submitting}
            onClick={() => onConfirm(feedback)}
          >
            {t("ipdReferrals.actions.complete")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const IpdReferralsPage = () => {
  const t = useT("ipd");
  const router = useRouter();
  const searchParams = useSearchParams();
  const admissionId = searchParams.get("admissionId");

  const { data: admissionResp } = useGetAdmissionByIdQuery(
    { id: admissionId },
    { skip: !admissionId }
  );
  const admission = admissionResp?.data;

  const [getSpecialities] = useLazyGetSpecialityListQuery();
  const loadSpecialities = useCallback(
    async (search, page) => {
      const result = await getSpecialities({
        search: search.trim(),
        pageNumber: page,
        pageSize: 10,
      }).unwrap();
      const records = Array.isArray(result?.data) ? result.data : [];
      return {
        options: records
          .filter((item) => item.isActive === true)
          .map((item) => ({
            label: item?.specialityName,
            value: item?.specialityName,
          })),
        hasMore:
          result.hasNextPage ??
          (result.totalPages != null
            ? page < result.totalPages
            : records.length === 10),
      };
    },
    [getSpecialities]
  );

  const {
    data: referralTypesResp,
    isFetching: referralTypesLoading,
    isError: referralTypesError,
    refetch: refetchReferralTypes,
  } = useGetReferralTypeMasterQuery(
    { pageNumber: 1, pageSize: 100 },
    { refetchOnMountOrArgChange: true }
  );
  const referralTypes = useMemo(() => {
    const records = referralTypesResp?.data ?? referralTypesResp;
    if (Array.isArray(records)) return records;
    if (Array.isArray(records?.items)) return records.items;
    if (Array.isArray(records?.data)) return records.data;
    return [];
  }, [referralTypesResp]);

  const { data: resp, isLoading } = useGetReferralsByAdmissionQuery(
    admissionId,
    { skip: !admissionId }
  );
  const items = useMemo(() => resp?.data ?? resp ?? [], [resp]);

  const [createReferral, { isLoading: creating }] = useCreateReferralMutation();
  const [acceptReferral, { isLoading: accepting }] =
    useAcceptReferralMutation();
  const [declineReferral, { isLoading: declining }] =
    useDeclineReferralMutation();
  const [completeReferral, { isLoading: completing }] =
    useCompleteReferralMutation();
  const [cancelReferral, { isLoading: cancelling }] =
    useCancelReferralMutation();

  const loadReferredToProviders = useProviderMasterList();
  const loadRequestingPhysicians = useProviderMasterList();

  const [referralType, setReferralType] = useState("");
  const [referredToProviderId, setReferredToProviderId] = useState("");
  const [referredToFacility, setReferredToFacility] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [reason, setReason] = useState("");
  const [priority, setPriority] = useState("");
  const [requestingPhysicianId, setRequestingPhysicianId] = useState("");
  const [showValidation, setShowValidation] = useState(false);
  const referralFormRef = React.useRef(null);
  const invalidFields = {
    referralType:
      !referralType.trim() ||
      !referralTypes.some((type) => type.name === referralType),
    specialty: !specialty.trim(),
    priority: !PRIORITY_OPTIONS.includes(priority),
    referredToProvider:
      !referredToProviderId || !String(referredToProviderId).trim(),
    requestingPhysician:
      !requestingPhysicianId || !String(requestingPhysicianId).trim(),
    reason: !reason.trim(),
  };
  const validationMessages = {
    referralType: t("ipdReferrals.validation.type", {
      defaultValue: "Please select a referral type.",
    }),
    specialty: t("ipdReferrals.validation.specialty", {
      defaultValue: "Please select a speciality.",
    }),
    priority: t("ipdReferrals.validation.priority", {
      defaultValue: "Please select a priority.",
    }),
    referredToProvider: t("ipdReferrals.validation.referredToProvider", {
      defaultValue: "Please select a referred to provider.",
    }),
    requestingPhysician: t("ipdReferrals.validation.requestingPhysician", {
      defaultValue: "Please select a requesting physician.",
    }),
    reason: t("ipdReferrals.toast.reasonRequired", {
      defaultValue: "Please enter a reason for referral.",
    }),
  };
  const fieldError = (field) =>
    showValidation && invalidFields[field] ? (
      <p
        id={`referral-${field}-error`}
        role="alert"
        className="mt-1 text-xs text-red-500"
      >
        {validationMessages[field]}
      </p>
    ) : null;
  const fieldAttributes = (field) => ({
    "aria-invalid": showValidation && invalidFields[field],
    "aria-describedby":
      showValidation && invalidFields[field]
        ? `referral-${field}-error`
        : undefined,
  });

  const [declineTarget, setDeclineTarget] = useState(null);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [confirmation, setConfirmation] = useState(null);
  const confirming = accepting || cancelling;

  const resetForm = () => {
    setShowValidation(false);
    setReferralType("");
    setReferredToProviderId("");
    setReferredToFacility("");
    setSpecialty("");
    setReason("");
    setPriority("Routine");
    setRequestingPhysicianId("");
  };

  const handleSubmit = async () => {
    if (creating) return;
    setShowValidation(true);
    const firstInvalidField = Object.keys(invalidFields).find(
      (field) => invalidFields[field]
    );
    if (firstInvalidField) {
      referralFormRef.current
        ?.querySelector(`[data-referral-field="${firstInvalidField}"]`)
        ?.querySelector("select, button, input, textarea")
        ?.focus();
      return;
    }
    const payload = buildCreatePayload({
      admissionId,
      referralType: referralType || null,
      referredToProviderId: referredToProviderId || null,
      referredToFacility: referredToFacility.trim() || null,
      specialty: specialty.trim() || null,
      reason: reason.trim(),
      priority,
      referralDate: new Date().toISOString(),
      requestingPhysicianId: requestingPhysicianId || null,
    });
    try {
      await createReferral(payload).unwrap();
      handleApiSuccess(t("ipdReferrals.toast.created"));
      resetForm();
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleAccept = async (row) => {
    if (confirming) return;
    try {
      await acceptReferral(row.id).unwrap();
      handleApiSuccess(t("ipdReferrals.toast.accepted"));
      setConfirmation(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleDecline = async (feedback) => {
    try {
      await declineReferral({
        id: declineTarget.id,
        feedback: feedback || null,
      }).unwrap();
      handleApiSuccess(t("ipdReferrals.toast.declined"));
      setDeclineTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleComplete = async (feedback) => {
    try {
      await completeReferral({
        id: completeTarget.id,
        feedback: feedback.trim(),
      }).unwrap();
      handleApiSuccess(t("ipdReferrals.toast.completed"));
      setCompleteTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleCancel = async (row) => {
    if (confirming) return;
    try {
      await cancelReferral(row.id).unwrap();
      handleApiSuccess(t("ipdReferrals.toast.cancelled"));
      setConfirmation(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  if (!admissionId) {
    return (
      <AdmissionSearchPicker
        title={t("ipdReferrals.picker.title")}
        description={t("ipdReferrals.picker.description")}
        onSelect={(admission) =>
          router.replace(`/dashboard/ipdReferrals?admissionId=${admission.id}`)
        }
      />
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="flex items-center gap-2 text-xl font-bold leading-normal text-primary md:text-2xl">
            <FiShare2 aria-hidden="true" className="h-5 w-5 shrink-0" />
            <span>{t("ipdReferrals.title")}</span>
          </h1>
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard/ipdReferrals")}
          >
            <GiExitDoor className="w-5 h-5" /> {t("ipdReferrals.exit")}
          </Button>
        </div>

        {admission && <InpatientPatientBanner admission={admission} />}

        {/* ── Create referral ────────────────────────────────────────── */}
        <div
          ref={referralFormRef}
          className="bg-white border border-gray-200 rounded-md p-4 md:p-6 mb-8"
        >
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            {t("ipdReferrals.form.title")}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div data-referral-field="referralType">
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("ipdReferrals.form.type")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <select
                {...fieldAttributes("referralType")}
                aria-required="true"
                value={referralType}
                onChange={(e) => setReferralType(e.target.value)}
                className={inputClass}
                disabled={referralTypesLoading || referralTypesError}
              >
                <option value="">
                  {referralTypesLoading
                    ? t("ipdReferrals.form.loadingTypes", {
                        defaultValue: "Loading referral types...",
                      })
                    : t("ipdReferrals.form.selectType")}
                </option>
                {referralTypes.map((type) => (
                  <option key={type.id} value={type.name}>
                    {type.name}
                  </option>
                ))}
              </select>
              {fieldError("referralType")}
              {!referralTypesLoading &&
                (referralTypesError || referralTypes.length === 0) && (
                  <div
                    className="mt-1 flex items-center gap-2 text-xs text-red-500"
                    role="status"
                  >
                    <span>
                      {referralTypesError
                        ? t("ipdReferrals.form.typesLoadFailed", {
                            defaultValue: "Unable to load referral types.",
                          })
                        : t("ipdReferrals.form.noTypes", {
                            defaultValue:
                              "No referral types returned by the master API.",
                          })}
                    </span>
                    <button
                      type="button"
                      className="cursor-pointer underline"
                      onClick={refetchReferralTypes}
                    >
                      {t("ipdReferrals.form.retryTypes", {
                        defaultValue: "Retry",
                      })}
                    </button>
                  </div>
                )}
            </div>
            <div data-referral-field="specialty">
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("ipdReferrals.form.specialty")}{" "}
                <span className="text-red-500">*</span>
              </label>

              <Select
                loadOptions={loadSpecialities}
                multiple={false}
                required
                value={specialty}
                onChange={(value) => setSpecialty(value || "")}
                // placeholder={t("ipdReferrals.form.specialtyPlaceholder")}
              />
              {fieldError("specialty")}
            </div>
            <div data-referral-field="priority">
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("ipdReferrals.form.priority")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <select
                {...fieldAttributes("priority")}
                aria-required="true"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className={inputClass}
              >
                <option value="">Select</option>
                {PRIORITY_OPTIONS.map((p) => (
                  <option key={p} value={p}>
                    {t(`ipdReferrals.priority.${keySlug(p)}`, {
                      defaultValue: p,
                    })}
                  </option>
                ))}
              </select>
              {fieldError("priority")}
            </div>
            <div data-referral-field="referredToProvider">
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("ipdReferrals.form.referredToProvider")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Select
                loadOptions={loadReferredToProviders}
                getOptionValue={(p) => p.id}
                getOptionLabel={providerOptionLabel}
                value={referredToProviderId}
                onChange={setReferredToProviderId}
                placeholder={t("ipdReferrals.form.providerPlaceholder")}
                searchPlaceholder={t("ipdReferrals.form.searchPhysicians")}
                required
              />
              {fieldError("referredToProvider")}
            </div>
            <div>
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("ipdReferrals.form.externalFacility")}
              </label>
              <input
                value={referredToFacility}
                onChange={(e) => setReferredToFacility(e.target.value)}
                placeholder={t("ipdReferrals.form.facilityPlaceholder")}
                className={inputClass}
              />
            </div>
            <div data-referral-field="requestingPhysician">
              <label className="block font-medium mb-2 md:text-sm lg:text-base">
                {t("ipdReferrals.form.requestingPhysician")}{" "}
                <span className="text-red-500">*</span>
              </label>
              <Select
                loadOptions={loadRequestingPhysicians}
                getOptionValue={(p) => p.id}
                getOptionLabel={providerOptionLabel}
                value={requestingPhysicianId}
                onChange={setRequestingPhysicianId}
                placeholder={t("ipdReferrals.form.requestingPlaceholder")}
                searchPlaceholder={t("ipdReferrals.form.searchPhysicians")}
                required
              />
              {fieldError("requestingPhysician")}
            </div>
          </div>
          <div data-referral-field="reason" className="mt-4">
            <label className="block font-medium mb-2 md:text-sm lg:text-base">
              {t("ipdReferrals.form.reason")}
              <span className="text-red-500">*</span>
            </label>
            <textarea
              {...fieldAttributes("reason")}
              aria-required="true"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className={textareaClass}
            />
            {fieldError("reason")}
          </div>
          <div className="flex justify-end mt-6">
            <Button variant="danger" onClick={handleSubmit} disabled={creating}>
              <FiPlus className="w-5 h-5" />{" "}
              {creating
                ? t("ipdReferrals.form.creating")
                : t("ipdReferrals.form.create")}
            </Button>
          </div>
        </div>

        {/* ── Worklist ───────────────────────────────────────────────── */}
        <h2 className="mb-3 flex items-center gap-2 text-xl font-bold leading-normal text-primary md:text-2xl">
          <FiShare2 aria-hidden="true" className="h-5 w-5 shrink-0" />
          <span>{t("ipdReferrals.list.title")}</span>
        </h2>
        <DataTable
          data={items}
          showGlobalSearch={false}
          loading={isLoading}
          showSearchAndFilter={false}
          pagination={false}
          notfound={t("ipdReferrals.list.empty")}
          columns={[
            {
              header: t("ipdReferrals.list.columns.referredTo"),
              accessor: "referredToProviderName",
              render: (row) => (
                <div>
                  {row.referredToProviderName || row.referredToFacility || "-"}
                </div>
              ),
            },
            {
              header: t("ipdReferrals.list.columns.specialty"),
              accessor: "specialty",
              render: (row) => <div>{row.specialty || "-"}</div>,
            },
            {
              header: t("ipdReferrals.list.columns.priority"),
              accessor: "priority",
              render: (row) => (
                <div>
                  <Badge
                    text={
                      row.priority
                        ? t(`ipdReferrals.priority.${keySlug(row.priority)}`, {
                            defaultValue: row.priority,
                          })
                        : row.priority
                    }
                    styles={PRIORITY_STYLES[row.priority]}
                  />
                </div>
              ),
            },
            {
              header: t("ipdReferrals.list.columns.requested"),
              accessor: "referralDate",
              render: (row) => <div>{UtcToLocal(row.referralDate)}</div>,
            },
            {
              header: t("ipdReferrals.list.columns.status"),
              accessor: "status",
              render: (row) => (
                <div>
                  <Badge
                    text={
                      row.status
                        ? t(`ipdReferrals.status.${keySlug(row.status)}`, {
                            defaultValue: row.status,
                          })
                        : row.status
                    }
                    styles={STATUS_STYLES[row.status]}
                  />
                </div>
              ),
            },
            {
              header: t("ipdReferrals.list.columns.feedback"),
              accessor: "feedback",
              render: (row) => (
                <div className="max-w-50 truncate" title={row.feedback}>
                  {row.feedback || "-"}
                </div>
              ),
            },
            {
              header: t("common.actions"),
              accessor: "actions",
              render: (row) => (
                <div>
                  <div className="flex gap-2 flex-wrap">
                    {row.status === "Pending" && (
                      <>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() =>
                            setConfirmation({ action: "accept", row })
                          }
                        >
                          {t("ipdReferrals.actions.accept")}
                        </Button>
                        <Button
                          size="sm"
                          variant="dangerOutline"
                          onClick={() => setDeclineTarget(row)}
                        >
                          {t("ipdReferrals.actions.decline")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setConfirmation({ action: "cancel", row })
                          }
                        >
                          {t("common.cancel")}
                        </Button>
                      </>
                    )}
                    {row.status === "Accepted" && (
                      <>
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setCompleteTarget(row)}
                        >
                          {t("ipdReferrals.actions.complete")}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            setConfirmation({ action: "cancel", row })
                          }
                        >
                          {t("common.cancel")}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ),
            },
          ]}
        />
      </div>

      <Dialog
        open={Boolean(confirmation)}
        onOpenChange={(open) => !open && !confirming && setConfirmation(null)}
      >
        <DialogContent
          className="w-[calc(100%-2rem)] max-w-lg gap-0 rounded-xl bg-white p-0"
          showCloseButton={!confirming}
        >
          <div className="bg-primary px-5 py-5 pe-14 sm:px-6 sm:pe-14">
            <DialogTitle className="text-lg font-semibold leading-normal text-white">
              {confirmation?.action === "accept"
                ? t("ipdReferrals.confirm.acceptTitle", {
                    defaultValue: "Accept Referral",
                  })
                : t("ipdReferrals.confirm.cancelTitle", {
                    defaultValue: "Cancel Referral",
                  })}
            </DialogTitle>
          </div>
          <div className="px-5 py-6 sm:px-6">
            <DialogDescription className="text-sm leading-relaxed text-gray-700">
              {confirmation?.action === "accept"
                ? t("ipdReferrals.confirm.acceptMessage", {
                    defaultValue:
                      "Are you sure you want to accept this referral?",
                  })
                : t("ipdReferrals.confirm.cancelMessage", {
                    defaultValue:
                      "Are you sure you want to cancel this referral?",
                  })}
            </DialogDescription>
            {(confirmation?.row?.referredToProviderName ||
              confirmation?.row?.referredToFacility) && (
              <p className="mt-3 break-words text-sm font-medium text-primary">
                {confirmation.row.referredToProviderName ||
                  confirmation.row.referredToFacility}
              </p>
            )}
          </div>
          <div className="flex flex-wrap justify-end gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-6">
            <Button
              variant="outline"
              disabled={confirming}
              onClick={() => setConfirmation(null)}
            >
              {t("common.back")}
            </Button>
            <Button
              variant={confirmation?.action === "accept" ? "primary" : "danger"}
              loading={confirming}
              disabled={confirming}
              onClick={() => {
                if (!confirmation) return;
                if (confirmation.action === "accept")
                  handleAccept(confirmation.row);
                else handleCancel(confirmation.row);
              }}
            >
              {confirming
                ? t("common.saving", { defaultValue: "Saving..." })
                : confirmation?.action === "accept"
                ? t("ipdReferrals.actions.accept")
                : t("ipdReferrals.confirm.cancelTitle", {
                    defaultValue: "Cancel Referral",
                  })}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <DeclineDialog
        open={!!declineTarget}
        onOpenChange={(o) => !o && setDeclineTarget(null)}
        referral={declineTarget}
        onConfirm={handleDecline}
        submitting={declining}
      />
      <CompleteDialog
        open={!!completeTarget}
        onOpenChange={(o) => !o && setCompleteTarget(null)}
        referral={completeTarget}
        onConfirm={handleComplete}
        submitting={completing}
      />
    </>
  );
};

export default IpdReferralsPage;
