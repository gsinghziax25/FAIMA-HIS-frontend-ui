"use client";

import { useEffect, useMemo, useState } from "react";
import {
  useCreateAdmissionRequestMutation,
  useGetAdmissionRequestsByVisitQuery,
  useCancelAdmissionRequestMutation,
  useGetWardsQuery,
} from "@/features/api/ipdApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
import {
  ADMISSION_TYPE_OPTIONS,
  PRIORITY_OPTIONS,
} from "../../ipdAdmission/constants";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";
import Select from "@/components/ui/Select";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useDiagnosisList } from "@/hooks/useAsyncOptions/useDiagnosisList";

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const labelClass =
  "mb-1.5 block text-xs font-bold uppercase tracking-wide rtl:tracking-normal text-slate-500";

const statusBadge = (status?: string) => {
  if (status === "Approved")
    return "bg-green-50 text-green-700 border-green-200";
  if (status === "Declined") return "bg-red-50 text-red-700 border-red-200";
  if (status === "Cancelled")
    return "bg-slate-50 text-slate-500 border-slate-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
};

const emptyForm = () => ({
  admissionType: "",
  priority: "Routine",
  admittingDiagnosis: "",
  diagnosisId: "",
  clinicalReason: "",
  preferredWardId: "",
  preferredAdmissionOn: "",
});

// ── Admit-to-IPD Dialog ─────────────────────────────────────────────────────
function AdmitToIPDDialog({
  open,
  onOpenChange,
  opVisitId,
  requestedByDoctorId,
  wardOptions,
  onSuccess,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  opVisitId: string;
  requestedByDoctorId: string | null;
  wardOptions: { label: string; value: string }[];
  onSuccess: () => void;
}) {
  const t: any = useT("opd");
  const loadDiagnoses = useDiagnosisList();
  const [createAdmissionRequest, { isLoading: saving }] =
    useCreateAdmissionRequestMutation();

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    if (open) setForm(emptyForm());
  }, [open]);

  const setField = (name: string, value: string) =>
    setForm((prev) => ({ ...prev, [name]: value }));

  const handleDiagnosisChange = (value: string, raw: any) => {
    setField("diagnosisId", value);
    setField("admittingDiagnosis", raw?.name ?? raw?.diagnosisName ?? "");
  };

  const handleSubmit = async () => {
    if (!requestedByDoctorId) {
      handleApiError(t("admission.toast.noProfile"));
      return;
    }
    if (!form.admissionType) {
      handleApiError(t("admission.toast.typeRequired"));
      return;
    }
    if (!form.preferredAdmissionOn) {
      handleApiError("Preferred admission date and time is required");
      return;
    }

    const preferredAdmissionDate = new Date(form.preferredAdmissionOn);
    if (preferredAdmissionDate <= new Date()) {
      handleApiError("Preferred admission date and time must be in the future");
      return;
    }

    if (!form.admittingDiagnosis.trim()) {
      handleApiError(t("admission.toast.diagnosisRequired"));
      return;
    }
    const payload = {
      opVisitId,
      requestedByDoctorId,
      admissionType: form.admissionType,
      priority: form.priority,
      admittingDiagnosis: form.admittingDiagnosis,
      diagnosisId: form.diagnosisId || null,
      clinicalReason: form.clinicalReason || null,
      preferredWardId: form.preferredWardId || null,
      preferredAdmissionOn: preferredAdmissionDate.toISOString(),
    };

    try {
      await createAdmissionRequest(payload).unwrap();
      handleApiSuccess(t("admission.toast.requested"));
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      const backendMessage =
        error?.data?.message ||
        error?.data?.error ||
        t("admission.toast.requestFailed");

      handleApiError(error, backendMessage, t("admission.toast.requestFailed"));
    }
  };

  const admissionTypeOptions = useMemo(
    () =>
      ADMISSION_TYPE_OPTIONS.map((o: any) => ({
        label: t(`admission.types.${keySlug(o.value)}`, {
          defaultValue: o.label,
        }),
        value: o.value,
      })),
    [t]
  );

  const priorityOptions = useMemo(
    () =>
      PRIORITY_OPTIONS.map((o: any) => ({
        label: t(`admission.priority.${keySlug(o.value)}`, {
          defaultValue: o.label,
        }),
        value: o.value,
      })),
    [t]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-2xl p-0 overflow-hidden z-100"
        showCloseButton
      >
        {/* Header */}
        <div className="bg-[#446986] px-6 py-5">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("admission.submit")}
          </DialogTitle>
          <p className="mt-1 text-sm text-white/70">
            {t("admission.fields.admissionType")} &amp;{" "}
            {t("admission.fields.codedDiagnosis")}
          </p>
        </div>

        {/* Body */}
        <div className="max-h-[72vh] overflow-y-auto p-6 space-y-5">
          {/* Row 1 – Type / Priority / Ward */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>
                {t("admission.fields.admissionType")}
                <span className="text-red-500 ms-0.5">*</span>
              </label>
              <Select
                options={admissionTypeOptions}
                value={form.admissionType}
                onChange={(v: string) => setField("admissionType", v)}
                placeholder={t("admission.selectType")}
              />
            </div>

            <div>
              <label className={labelClass}>
                {t("admission.fields.priority")}
              </label>
              <Select
                options={priorityOptions}
                value={form.priority}
                onChange={(v: string) => setField("priority", v)}
              />
            </div>

            <div>
              <label className={labelClass}>
                {t("admission.fields.preferredWard")}
              </label>
              <Select
                options={wardOptions}
                value={form.preferredWardId}
                onChange={(v: string) => setField("preferredWardId", v)}
                placeholder={t("admission.noPreference")}
              />
            </div>

            {/* Preferred Admission On */}
            <div>
              <label className={labelClass}>
                Preferred Admission On
                <span className="text-red-500 ms-0.5">*</span>
              </label>

              <input
                type="datetime-local"
                value={form.preferredAdmissionOn}
                min={new Date().toISOString().slice(0, 16)}
                onChange={(e) =>
                  setField("preferredAdmissionOn", e.target.value)
                }
                className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-[#446986] focus:bg-white focus:ring-2 focus:ring-[#446986]/15"
              />
            </div>
          </div>

          {/* Row 2 – Coded Diagnosis (async + infinite scroll) */}
          <div>
            <label className={labelClass}>
              {t("admission.fields.codedDiagnosis")}
            </label>
            <Select
              loadOptions={loadDiagnoses}
              getOptionValue={(d: any) => d.id}
              getOptionLabel={(d: any) =>
                `${d?.icdCode ?? d?.diagnosisCode ?? ""} ${
                  d?.name ?? d?.diagnosisName ?? ""
                }`.trim()
              }
              value={form.diagnosisId}
              onChange={handleDiagnosisChange}
              placeholder={t("admission.noneOption")}
              searchPlaceholder="Search by name or ICD code…"
              debounceMs={300}
            />
          </div>

          {/* Row 3 – Admitting Diagnosis free-text */}
          {/* <div>
            <label className={labelClass}>
              {t("admission.fields.admittingDiagnosis")}
              <span className="text-red-500 ms-0.5">*</span>
            </label>
            <input
              value={form.admittingDiagnosis}
              onChange={(e) => setField("admittingDiagnosis", e.target.value)}
              placeholder={t("admission.placeholders.admittingDiagnosis")}
              className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-900 outline-none transition focus:border-[#446986] focus:bg-white focus:ring-2 focus:ring-[#446986]/15"
            />
          </div> */}

          {/* Row 4 – Clinical Reason */}
          <div>
            <label className={labelClass}>
              {t("admission.fields.admittingReason")}
            </label>
            <textarea
              value={form.clinicalReason}
              onChange={(e) => setField("clinicalReason", e.target.value)}
              placeholder={t("admission.placeholders.admittingReason")}
              rows={3}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-[#446986] focus:bg-white focus:ring-2 focus:ring-[#446986]/15 resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleSubmit}
            disabled={saving}
          >
            {saving ? t("admission.submitting") : t("admission.submit")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Main Tab ────────────────────────────────────────────────────────────────
export default function RequestAdmissionTab({
  opVisitId,
  doctorUserId,
}: {
  opVisitId: string;
  doctorUserId?: string;
}) {
  const t: any = useT("opd");

  const { data: profileResponse } = useGetProviderProfileByUserIdQuery(
    doctorUserId,
    { skip: !doctorUserId }
  );
  const profile = profileResponse?.data ?? profileResponse;
  const requestedByDoctorId =
    profile?.providerMasterId ?? profile?.providerId ?? profile?.id ?? null;

  const { data: requestsResponse, refetch } =
    useGetAdmissionRequestsByVisitQuery(opVisitId, { skip: !opVisitId });
  const requests = useMemo(() => asList(requestsResponse), [requestsResponse]);
  const hasPending = requests.some((r: any) => r?.status === "Pending");

  const { data: wardsData } = useGetWardsQuery({
    pageNumber: 1,
    pageSize: 200,
  });
  const wardOptions = useMemo(
    () =>
      (wardsData?.data ?? []).map((w: any) => ({
        label: `${w.wardCode} - ${w.wardName}`,
        value: w.id,
      })),
    [wardsData]
  );

  const [cancelAdmissionRequest] = useCancelAdmissionRequestMutation();
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleCancel = async (id: string) => {
    try {
      await cancelAdmissionRequest({
        id,
        reason: "Cancelled by requesting doctor",
      }).unwrap();
      handleApiSuccess(t("admission.toast.cancelled"));
      refetch();
    } catch (error) {
      handleApiError(
        error,
        t("admission.toast.cancelFailed"),
        t("admission.toast.cancelFailed")
      );
    }
  };

  const columns = useMemo(
    () => [
      {
        header: t("admission.columns.diagnosis"),
        accessor: "admittingDiagnosis",
        render: (row: any) => (
          <div
            className="max-w-xs truncate"
            title={
              row?.diagnosisICDCode
                ? t("admission.icdTitle", { code: row.diagnosisICDCode })
                : ""
            }
          >
            {row?.admittingDiagnosis}
          </div>
        ),
      },
      {
        header: t("admission.columns.type"),
        accessor: "admissionType",
        render: (row: any) =>
          row?.admissionType
            ? t(`admission.types.${keySlug(row.admissionType)}`, {
                defaultValue: row.admissionType,
              })
            : "-",
      },
      {
        header: t("admission.columns.priority"),
        accessor: "priority",
        render: (row: any) =>
          row?.priority
            ? t(`admission.priority.${keySlug(row.priority)}`, {
                defaultValue: row.priority,
              })
            : "-",
      },
      {
        header: t("admission.columns.status"),
        accessor: "status",
        render: (row: any) => (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge(
              row?.status
            )}`}
          >
            {row?.status
              ? t(`admission.status.${keySlug(row.status)}`, {
                  defaultValue: row.status,
                })
              : row?.status}
          </span>
        ),
      },
      {
        header: t("admission.columns.reviewedBy"),
        accessor: "reviewedByName",
        render: (row: any) => row?.reviewedByName || "-",
      },
      {
        header: t("admission.columns.comments"),
        accessor: "reviewComments",
        render: (row: any) => row?.reviewComments || "-",
      },
      {
        header: "Actions",
        accessor: "actions",
        render: (row: any) =>
          row?.status === "Pending" ? (
            <button
              type="button"
              onClick={() => handleCancel(row.id)}
              className="text-red-500 text-xs hover:underline"
            >
              {t("common.cancel")}
            </button>
          ) : null,
      },
    ],
    [t]
  );

  return (
    <div className="w-full space-y-4 p-4">
      {/* ── Banner / CTA ──────────────────────────────────────────────────── */}
      {hasPending ? (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-2a1 1 0 01-1-1V8a1 1 0 012 0v2a1 1 0 01-1 1z"
              clipRule="evenodd"
            />
          </svg>
          <p className="text-sm text-amber-700">
            {t("admission.pendingBanner")}
          </p>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          {/* Left — icon + title + description */}
          <div className="flex items-start gap-4 flex-1 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
              {/* bed / hospital icon */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M19 7h-1V5a3 3 0 00-3-3H9a3 3 0 00-3 3v2H5a3 3 0 00-3 3v7a1 1 0 001 1h1v1a1 1 0 002 0v-1h12v1a1 1 0 002 0v-1h1a1 1 0 001-1v-7a3 3 0 00-3-3zM8 5a1 1 0 011-1h6a1 1 0 011 1v2H8V5zm11 11H5v-6a1 1 0 011-1h12a1 1 0 011 1v6z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-lg font-bold text-primary">
                {t("admission.submit")}
              </p>
              <p className="mt-0.5 text-sm text-slate-500 leading-relaxed">
                {t("admission.pendingBannerCta", {
                  defaultValue:
                    "Request inpatient admission for this patient. Provide admission details and clinical justification to initiate the IPD process.",
                })}
              </p>
            </div>
          </div>

          {/* Right — info callout + button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:shrink-0">
            <Button
              type="button"
              variant="danger"
              onClick={() => setDialogOpen(true)}
              className="shrink-0 whitespace-nowrap"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="me-1.5 h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                  clipRule="evenodd"
                />
              </svg>
              {t("admission.submit")}
            </Button>
          </div>
        </div>
      )}

      {/* ── Dialog ──────────────────────────────────────────────────────────── */}
      <AdmitToIPDDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        opVisitId={opVisitId}
        requestedByDoctorId={requestedByDoctorId}
        wardOptions={wardOptions}
        onSuccess={refetch}
      />

      {/* ── History table ────────────────────────────────────────────────── */}
      <DataTable
        columns={columns}
        data={requests}
        height="14rem"
        showSearchAndFilter={false}
        showGlobalSearch={false}
      />
    </div>
  );
}
