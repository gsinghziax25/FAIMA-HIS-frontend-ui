"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import DataTable from "@/components/reuseableComponents/DataTable";
import { GiExitDoor } from "react-icons/gi";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/Dialog";
import { handleApiError, handleApiSuccess } from "@/utils/alertServices";
import {
  useGetTransfersQuery,
  useCompleteTransferMutation,
  useCancelTransferMutation,
} from "@/features/api/ipdApi";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { dateLocale, timeLocale, useLocaleFormat } from "@/lib/i18n/format";
import { optionLabel } from "../ipdAdmission/optionLabels";

const STATUS_STYLES = {
  Requested: "bg-amber-50 text-amber-700 border-amber-200",
  Completed: "bg-green-50 text-green-700 border-green-200",
  Cancelled: "bg-gray-100 text-gray-600 border-gray-300",
};
const StatusBadge = ({ status }) => {
  const t = useT("ipd");
  return (
    <span
      className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-600 border-gray-300"
      }`}
    >
      {status
        ? t(`transfers.status.${keySlug(status)}`, { defaultValue: status })
        : "-"}
    </span>
  );
};

// Local-time semantics preserved (new Date(value)); only the locale follows the UI language.
const formatDateTime = (value, lang) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  const date = d.toLocaleDateString(dateLocale(lang), {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const time = d.toLocaleTimeString(timeLocale(lang), {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  return `${date} ${time}`;
};

const CancelDialog = ({
  open,
  onOpenChange,
  transfer,
  onConfirm,
  submitting,
}) => {
  const t = useT("ipd");
  const [reason, setReason] = useState("");
  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!submitting) onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg gap-0 p-0 overflow-hidden">
        <div className="bg-[#446986] px-6 py-5 pe-12">
          <DialogTitle className="text-xl font-semibold text-white">
            {t("transfers.cancelDialog.title")}
          </DialogTitle>
          <DialogDescription className="mt-2 text-sm leading-relaxed text-white/80 break-words">
            {transfer?.patientName} ?{" "}
            {t("transfers.cancelDialog.route", {
              from: transfer?.fromWardName,
              to: transfer?.toWardName,
            })}
          </DialogDescription>
        </div>
        <div className="max-h-[60vh] overflow-y-auto p-6">
          <label
            htmlFor="transfer-cancel-reason"
            className="block font-medium mb-2 md:text-sm lg:text-base"
          >
            {t("transfers.cancelDialog.reasonLabel")}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            id="transfer-cancel-reason"
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder={t("transfers.cancelDialog.reasonPlaceholder")}
            disabled={submitting}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg h-28 resize-y outline-none transition focus:outline-none focus:ring-primary focus:ring-1 disabled:opacity-50"
          />
        </div>
        <div className="border-t p-4 flex flex-wrap justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            {t("common.back")}
          </Button>
          <Button
            variant="danger"
            loading={submitting}
            disabled={submitting || !reason.trim()}
            onClick={() => onConfirm(reason.trim())}
          >
            {submitting
              ? t("common.saving")
              : t("transfers.cancelDialog.confirm")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const IpdPatientTransfersPage = () => {
  const router = useRouter();
  const t = useT("ipd");
  const { lang } = useLocaleFormat();
  const [statusFilter, setStatusFilter] = useState("Requested");
  const [cancelTarget, setCancelTarget] = useState(null);

  const {
    data: resp,
    isLoading,
    isFetching,
  } = useGetTransfersQuery(statusFilter || undefined);
  const items = resp?.data ?? [];

  const [completeTransfer, { isLoading: completing }] =
    useCompleteTransferMutation();
  const [cancelTransfer, { isLoading: cancelling }] =
    useCancelTransferMutation();

  const handleComplete = async (row) => {
    try {
      await completeTransfer(row.id).unwrap();
      handleApiSuccess(t("transfers.toast.completed"));
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const handleConfirmCancel = async (reason) => {
    try {
      await cancelTransfer({ id: cancelTarget.id, reason }).unwrap();
      handleApiSuccess(t("transfers.toast.cancelled"));
      setCancelTarget(null);
    } catch (error) {
      handleApiError(error?.data || error);
    }
  };

  const tableData = items.map((row) => ({
    ...row,
    fromLocation:
      [row.fromWardName, row.fromRoomName, row.fromBedCode]
        .filter(Boolean)
        .join(" / ") || "-",
    toLocation:
      [row.toWardName, row.toRoomName, row.toBedCode]
        .filter(Boolean)
        .join(" / ") || "-",
    reasonLabel: row.transferReason
      ? optionLabel(t, "transferReason", row.transferReason)
      : "-",
  }));
  const columns = [
    {
      header: t("transfers.columns.patient"),
      accessor: "patientName",
      render: (row) => (
        <>
          <div className="font-medium">{row.patientName || "-"}</div>
          {row.patientNameArabic && (
            <div dir="rtl" className="text-xs text-gray-500 text-start">
              {row.patientNameArabic}
            </div>
          )}
          {row.patientMRN && (
            <div className="text-xs text-gray-500">
              {t("transfers.mrn")}: <bdi>{row.patientMRN}</bdi> —{" "}
              <bdi>{row.admissionNumber}</bdi>
            </div>
          )}
        </>
      ),
    },
    {
      header: t("transfers.columns.from"),
      accessor: "fromLocation",
      render: (row) => (
        <span className="block max-w-[250px] truncate">{row.fromLocation}</span>
      ),
    },
    {
      header: t("transfers.columns.to"),
      accessor: "toLocation",
      render: (row) => (
        <span className="block max-w-[250px] truncate">{row.toLocation}</span>
      ),
    },
    {
      header: t("transfers.columns.reason"),
      accessor: "reasonLabel",
    },
    {
      header: t("transfers.columns.requested"),
      accessor: "requestedOn",
      render: (row) => <>{formatDateTime(row.requestedOn, lang)}</>,
    },
    {
      header: t("transfers.columns.status"),
      accessor: "status",
      render: (row) => (
        <>
          <StatusBadge status={row.status} />
        </>
      ),
    },
    {
      header: t("transfers.columns.action"),
      accessor: "actions",
      isAction: true,
      allowFilter: false,
      render: (row) => (
        <>
          {row.status === "Requested" && (
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="primary"
                onClick={() => handleComplete(row)}
                disabled={completing}
              >
                {t("transfers.complete")}
              </Button>
              <Button
                size="sm"
                variant="dangerOutline"
                onClick={() => setCancelTarget(row)}
              >
                {t("common.cancel")}
              </Button>
            </div>
          )}
          {row.status !== "Requested" && (
            <span className="text-sm text-gray-400">—</span>
          )}
        </>
      ),
    },
  ];

  return (
    <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
      <div className="flex items-center gap-2 justify-between flex-wrap mb-2">
        <div>
          <h1 className="text-xl md:text-2xl text-primary font-bold">
            {t("transfers.title")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("transfers.subtitle")}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => router.push("/dashboard/ipdAdmission")}
        >
          <GiExitDoor className="w-5 h-5" /> {t("transfers.exit")}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 mt-4 mb-4">
        {["Requested", "Completed", "Cancelled", ""].map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm border cursor-pointer ${
              statusFilter === s
                ? "bg-(--primary-red) text-white border-(--primary-red)"
                : "bg-white text-gray-600 border-gray-300"
            }`}
          >
            {s
              ? t(`transfers.status.${keySlug(s)}`, { defaultValue: s })
              : t("transfers.all")}
          </button>
        ))}
      </div>

      <DataTable
        key={statusFilter || "all"}
        columns={columns}
        data={tableData}
        loading={isLoading || isFetching}
        notfound={t("transfers.empty")}
        pagination
      />

      <CancelDialog
        key={cancelTarget?.id || "closed"}
        open={!!cancelTarget}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        transfer={cancelTarget}
        onConfirm={handleConfirmCancel}
        submitting={cancelling}
      />
    </div>
  );
};

export default IpdPatientTransfersPage;
