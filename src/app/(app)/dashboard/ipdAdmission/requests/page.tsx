"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import { Button } from "@/components/ui/button";
import { GiExitDoor } from "react-icons/gi";
import DataTable from "@/components/reuseableComponents/DataTable";
import {
  useGetAdmissionRequestsQuery,
  useDeclineAdmissionRequestMutation,
} from "@/features/api/ipdApi";
import { getCurrentUser } from "@/utils/buildPayloadMeta";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import ApproveAdmissionModal from "./ApproveAdmissionModal";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { optionLabel } from "../optionLabels";

const asList = (response: any) => {
  const data = response?.data ?? response;
  return Array.isArray(data) ? data : [];
};

const statusBadge = (status?: string) => {
  if (status === "Approved") return "bg-green-50 text-green-700 border-green-200";
  if (status === "Declined") return "bg-red-50 text-red-700 border-red-200";
  if (status === "Cancelled") return "bg-slate-50 text-slate-500 border-slate-200";
  return "bg-amber-50 text-amber-700 border-amber-200"; // Pending
};

const priorityBadge = (priority?: string) => {
  if (priority === "Emergency") return "bg-red-50 text-red-700 border-red-200";
  if (priority === "Urgent") return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
};

export default function AdmissionRequestsPage() {
  const router = useRouter();
  const t = useT("ipd");
  const currentUser = getCurrentUser();
  const statusLabel = (value?: string) =>
    t(`admRequests.status.${keySlug(value || "")}`, { defaultValue: value || "" });
  const entityId = currentUser?.selectedEntityId;

  const [statusFilter, setStatusFilter] = useState("Pending");
  const { data: requestsResponse, isLoading, refetch } = useGetAdmissionRequestsQuery(
    { entityId, status: statusFilter || undefined },
    { skip: !entityId, refetchOnMountOrArgChange: true }
  );
  const requests = useMemo(() => asList(requestsResponse), [requestsResponse]);

  const [declineRequest] = useDeclineAdmissionRequestMutation();
  const [approveModal, setApproveModal] = useState<{ open: boolean; request: any }>({
    open: false,
    request: null,
  });

  const handleApprove = (row: any) => setApproveModal({ open: true, request: row });

  const handleDecline = async (row: any) => {
    const result = await Swal.fire({
      title: t("admRequests.decline.title"),
      input: "text",
      inputLabel: t("admRequests.decline.reason"),
      inputPlaceholder: t("admRequests.decline.placeholder"),
      showCancelButton: true,
      confirmButtonText: t("admRequests.decline.confirm"),
      cancelButtonText: t("common.cancel"),
      confirmButtonColor: "#dc2626",
      inputValidator: (value) =>
        !value ? t("admRequests.decline.reasonRequired") : undefined,
    });
    if (!result.isConfirmed) return;

    try {
      await declineRequest({
        id: row.id,
        reviewedBy: currentUser?.id,
        reviewComments: result.value,
      }).unwrap();
      handleApiSuccess(t("admRequests.decline.success"));
      refetch();
    } catch (error) {
      handleApiError(
        error,
        t("admRequests.decline.failed"),
        t("admRequests.decline.failed")
      );
    }
  };

  const columns = useMemo(
    () => [
      { header: t("admRequests.columns.patient"), accessor: "patientName", render: (row: any) => (
        <div>
          <div className="font-medium">{row?.patientName}</div>
          {row?.patientNameArabic && (
            <div dir="rtl" className="text-xs text-slate-500 text-right">
              {row.patientNameArabic}
            </div>
          )}
          <div className="text-xs text-slate-500"><bdi>{row?.patientMRN}</bdi></div>
        </div>
      ) },
      { header: t("admRequests.columns.diagnosis"), accessor: "admittingDiagnosis", render: (row: any) => (
        <div className="max-w-xs truncate">{row?.admittingDiagnosis}</div>
      ) },
      {
        header: t("admRequests.columns.source"),
        accessor: "source",
        render: (row: any) =>
          row?.otCaseId ? (
            <span className="inline-block rounded-full border border-purple-200 bg-purple-50 px-2.5 py-0.5 text-xs font-semibold text-purple-700">
              {t("admRequests.source.ot")} · <bdi>{row?.otCaseNumber || "-"}</bdi>
            </span>
          ) : row?.edVisitId ? (
            <span className="inline-block rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-700">
              {t("admRequests.source.ed")} · <bdi>{row?.edVisitNumber || "-"}</bdi>
            </span>
          ) : (
            <span className="inline-block rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
              {t("admRequests.source.opd")} · <bdi>{row?.visitNumber || "-"}</bdi>
            </span>
          ),
      },
      {
        header: t("admRequests.columns.type"),
        accessor: "admissionType",
        render: (row: any) =>
          row?.admissionType
            ? optionLabel(t, "admissionType", row.admissionType)
            : "",
      },
      {
        header: t("admRequests.columns.priority"),
        accessor: "priority",
        render: (row: any) => (
          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityBadge(row?.priority)}`}>
            {row?.priority ? optionLabel(t, "priority", row.priority) : ""}
          </span>
        ),
      },
      { header: t("admRequests.columns.requestedBy"), accessor: "requestedByDoctorName", render: (row: any) => row?.requestedByDoctorName || "-" },
      { header: t("admRequests.columns.preferredWard"), accessor: "preferredWardName", render: (row: any) => row?.preferredWardName || "-" },
      {
        header: t("admRequests.columns.status"),
        accessor: "status",
        render: (row: any) => (
          <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge(row?.status)}`}>
            {statusLabel(row?.status)}
          </span>
        ),
      },
      {
        header: "",
        accessor: "actions",
        render: (row: any) =>
          row?.status === "Pending" ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleApprove(row)}
                className="text-primary text-xs font-semibold hover:underline"
              >
                {t("admRequests.actions.approve")}
              </button>
              <button
                type="button"
                onClick={() => handleDecline(row)}
                className="text-red-500 text-xs font-semibold hover:underline"
              >
                {t("admRequests.actions.decline")}
              </button>
            </div>
          ) : row?.status === "Approved" && row?.resultingAdmissionNumber ? (
            <button
              type="button"
              onClick={() => router.push(`/dashboard/ipdAdmission/${row.resultingAdmissionId}`)}
              className="text-primary text-xs hover:underline"
            >
              {t("admRequests.actions.view")} <bdi>{row.resultingAdmissionNumber}</bdi>
            </button>
          ) : null,
      },
    ],
    [router, t]
  );

  return (
    <>
      <div className="p-4 md:p-6 bg-(--main-bg) md:min-h-[calc(100vh-73px)] min-h-[calc(100vh-72px)] mt-18 pt-4 w-full">
        <div className="flex items-center gap-2 justify-between flex-wrap">
          <h1 className="text-xl md:text-2xl text-primary font-bold mb-6">{t("admRequests.title")}</h1>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => router.push(`/dashboard/ipdCensus`)}>
              {t("admRequests.buttons.census")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard/ipdBoarding`)}>
              {t("admRequests.buttons.boarding")}
            </Button>
            <Button variant="outline" onClick={() => router.push(`/dashboard/ipdAdmission`)}>
              <GiExitDoor className="w-5 h-5" /> {t("admRequests.buttons.exit")}
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4">
          {["Pending", "Approved", "Declined", "Cancelled", ""].map((s) => (
            <button
              key={s || "All"}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-md text-sm font-medium border ${
                statusFilter === s
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-slate-600 border-gray-200 hover:bg-slate-50"
              }`}
            >
              {s ? statusLabel(s) : t("admRequests.filterAll")}
            </button>
          ))}
        </div>

        <div className="bg-white border border-gray-200 rounded-md grid grid-cols-1">
          <DataTable columns={columns} data={requests} cardShow={true} pageName={t("admRequests.tableName")} loading={isLoading} searchPlaceholder={t("admRequests.searchPlaceholder")} showSearchAndFilter={false} />
        </div>
      </div>

      <ApproveAdmissionModal
        open={approveModal.open}
        onOpenChange={(open: boolean) => setApproveModal((prev) => ({ ...prev, open }))}
        request={approveModal.request}
        onApproved={refetch}
      />
    </>
  );
}
