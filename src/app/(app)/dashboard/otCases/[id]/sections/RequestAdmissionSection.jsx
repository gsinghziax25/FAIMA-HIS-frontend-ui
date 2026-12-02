"use client";

import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  useCreateAdmissionRequestMutation,
  useGetAdmissionRequestsByOTCaseQuery,
  useCancelAdmissionRequestMutation,
  useGetWardsQuery,
} from "@/features/api/ipdApi";
import {
  ADMISSION_TYPE_OPTIONS,
  PRIORITY_OPTIONS,
} from "../../../ipdAdmission/constants";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import {
  optionLabel,
  localizeOptions,
} from "../../../ipdAdmission/optionLabels";
import {
  OTSectionCard as SectionCard,
  OTFormField,
  useOTValidation,
} from "./OTFormControls";

const statusBadge = (status) => {
  if (status === "Approved")
    return "bg-green-50 text-green-700 border-green-200";
  if (status === "Declined") return "bg-red-50 text-red-700 border-red-200";
  if (status === "Cancelled")
    return "bg-slate-50 text-slate-500 border-slate-200";
  return "bg-amber-50 text-amber-700 border-amber-200"; // Pending
};

export const RequestAdmissionSection = ({ otCase }) => {
  const t = useT("ot");
  const tIpd = useT("ipd");
  const otCaseId = otCase?.id;

  const { data: requestsResponse, refetch } =
    useGetAdmissionRequestsByOTCaseQuery(otCaseId, {
      skip: !otCaseId,
    });
  const requests = useMemo(
    () => requestsResponse?.data ?? [],
    [requestsResponse]
  );
  const hasPending = requests.some((r) => r?.status === "Pending");

  const { data: wardsData } = useGetWardsQuery({
    pageNumber: 1,
    pageSize: 200,
  });
  const wardOptions = useMemo(
    () =>
      (wardsData?.data ?? []).map((w) => ({
        label: `${w.wardCode} - ${w.wardName}`,
        value: w.id,
      })),
    [wardsData]
  );

  const admissionTypeOptions = useMemo(
    () => localizeOptions(tIpd, "admissionType", ADMISSION_TYPE_OPTIONS),
    [tIpd]
  );
  const priorityOptions = useMemo(
    () => localizeOptions(tIpd, "priority", PRIORITY_OPTIONS),
    [tIpd]
  );

  const [createAdmissionRequest, { isLoading: saving }] =
    useCreateAdmissionRequestMutation();
  const [cancelAdmissionRequest] = useCancelAdmissionRequestMutation();

  const [form, setForm] = useState({
    admissionType: "",
    priority: "Urgent",
    admittingDiagnosis: "",
    clinicalReason: "",
    preferredWardId: "",
  });
  const { errors, clearError, validate } = useOTValidation();
  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    clearError(name);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (
      !validate(form, [
        ["admissionType", t("otAdmit.fields.admissionType")],
        ["priority", t("otAdmit.fields.priority")],
        ["admittingDiagnosis", t("otAdmit.fields.admittingDiagnosis")],
      ])
    )
      return;
    if (!otCase?.surgeonId) {
      handleApiError(t("otAdmit.errors.noSurgeon"));
      return;
    }

    try {
      await createAdmissionRequest({
        otCaseId,
        requestedByDoctorId: otCase.surgeonId,
        admissionType: form.admissionType,
        priority: form.priority,
        admittingDiagnosis: form.admittingDiagnosis,
        clinicalReason: form.clinicalReason || null,
        preferredWardId: form.preferredWardId || null,
      }).unwrap();
      setForm({
        admissionType: "",
        priority: "Urgent",
        admittingDiagnosis: "",
        clinicalReason: "",
        preferredWardId: "",
      });
      handleApiSuccess(t("otAdmit.toast.requested"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("otAdmit.errors.requestFailed"));
    }
  };

  const handleCancel = async (id) => {
    try {
      await cancelAdmissionRequest({
        id,
        reason: "Cancelled by requesting surgeon",
      }).unwrap();
      handleApiSuccess(t("otAdmit.toast.cancelled"));
      refetch();
    } catch (error) {
      handleApiError(error?.data || error, t("otAdmit.errors.cancelFailed"));
    }
  };

  const columns = useMemo(
    () => [
      {
        header: t("otAdmit.columns.diagnosis"),
        accessor: "admittingDiagnosis",
        render: (row) => (
          <div className="max-w-xs truncate">{row?.admittingDiagnosis}</div>
        ),
      },
      {
        header: t("otAdmit.columns.type"),
        accessor: "admissionType",
        render: (row) =>
          row?.admissionType
            ? optionLabel(tIpd, "admissionType", row.admissionType)
            : "",
      },
      {
        header: t("otAdmit.columns.priority"),
        accessor: "priority",
        render: (row) =>
          row?.priority ? optionLabel(tIpd, "priority", row.priority) : "",
      },
      {
        header: t("otAdmit.columns.status"),
        accessor: "status",
        render: (row) => (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge(
              row?.status
            )}`}
          >
            {row?.status
              ? t(`otAdmit.status.${keySlug(row.status)}`, {
                  defaultValue: row.status,
                })
              : ""}
          </span>
        ),
      },
      {
        header: t("otAdmit.columns.reviewedBy"),
        accessor: "reviewedByName",
        render: (row) => row?.reviewedByName || "-",
      },
      {
        header: "",
        accessor: "actions",
        render: (row) =>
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, tIpd]
  );

  return (
    <SectionCard title={t("otAdmit.title")}>
      {hasPending ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          {t("otAdmit.pendingNotice")}
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <fieldset disabled={saving} className="min-w-0">
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-3">
              <OTFormField
                name="admissionType"
                label={t("otAdmit.fields.admissionType")}
                type="text"
                value={form.admissionType}
                onChange={(value) => setField("admissionType", value)}
                required
                error={errors.admissionType}
                placeholder={t("otFormPlaceholders.admissionType")}
                disabled={saving}
                options={admissionTypeOptions}
              />
              <OTFormField
                name="priority"
                label={t("otAdmit.fields.priority")}
                type="text"
                value={form.priority}
                onChange={(value) => setField("priority", value)}
                required
                error={errors.priority}
                placeholder={t("otFormPlaceholders.priority")}
                disabled={saving}
                options={priorityOptions}
              />
              <OTFormField
                name="preferredWardId"
                label={t("otAdmit.fields.preferredWard")}
                type="text"
                value={form.preferredWardId}
                onChange={(value) => setField("preferredWardId", value)}
                error={errors.preferredWardId}
                placeholder={t("otFormPlaceholders.preferredWardId")}
                disabled={saving}
                options={wardOptions}
              />
              <div className="md:col-span-3">
                <OTFormField
                  name="admittingDiagnosis"
                  label={t("otAdmit.fields.admittingDiagnosis")}
                  type="text"
                  value={form.admittingDiagnosis}
                  onChange={(value) => setField("admittingDiagnosis", value)}
                  required
                  error={errors.admittingDiagnosis}
                  placeholder={t("otFormPlaceholders.admittingDiagnosis")}
                  disabled={saving}
                />
              </div>
              <div className="md:col-span-3">
                <OTFormField
                  name="clinicalReason"
                  label={t("otAdmit.fields.clinicalReason")}
                  type="textarea"
                  value={form.clinicalReason}
                  onChange={(value) => setField("clinicalReason", value)}
                  error={errors.clinicalReason}
                  placeholder={t("otFormPlaceholders.clinicalReason")}
                  disabled={saving}
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end border-t border-blue-100 pt-4">
              <Button type="submit" variant="danger" disabled={saving}>
                {saving
                  ? t("otAdmit.submitting")
                  : t("otAdmit.requestAdmission")}
              </Button>
            </div>
          </fieldset>
        </form>
      )}

      <div className="mt-4">
        <DataTable
          columns={columns}
          data={requests}
          height="14rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
        />
      </div>
    </SectionCard>
  );
};
