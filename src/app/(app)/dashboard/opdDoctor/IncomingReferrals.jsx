"use client";

import { useMemo } from "react";
import Swal from "sweetalert2";
import {
  useGetIncomingReferralsQuery,
  useUpdateReferralStatusMutation,
} from "@/features/api/opdWorkflowApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat, formatDateShort } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";

const statusBadge = (status) => {
  if (status === "Accepted") return "bg-blue-50 text-blue-700 border-blue-200";
  if (status === "Completed")
    return "bg-green-50 text-green-700 border-green-200";
  if (status === "Rejected" || status === "Cancelled")
    return "bg-red-50 text-red-700 border-red-200";
  if (status === "Expired")
    return "bg-slate-100 text-slate-500 border-slate-200";
  return "bg-amber-50 text-amber-700 border-amber-200"; // Pending
};

const priorityBadge = (priority) => {
  if (priority === "Emergency") return "bg-red-50 text-red-700 border-red-200";
  if (priority === "Urgent")
    return "bg-amber-50 text-amber-700 border-amber-200";
  return "bg-slate-50 text-slate-600 border-slate-200";
};

// Clinical view of doctor-to-doctor referrals addressed to the logged-in
// provider: accept/reject the referral and return feedback after the visit.
// Appointment booking is the front desk's job (Referral Desk screen).
export default function IncomingReferrals() {
  const t = useT("opd");
  const { lang } = useLocaleFormat();
  const { user } = useAuth();
  const userId = user?.userData?.user?.id || user?.userData?.user?.userId;

   const currentRole = getAuthContext()?.role ?? null;
   const isDoctor = currentRole?.toLowerCase() === "doctor";

  const { data: profileResponse, error: profileError } = useGetProviderProfileByUserIdQuery(userId, {
    skip: !userId || !isDoctor,
  });
  const profile = profileResponse?.data ?? profileResponse;
  const providerId =
    profile?.providerMasterId ?? profile?.providerId ?? profile?.id;

  const { data: referralsResponse, isLoading } = useGetIncomingReferralsQuery(
    { providerId },
    { skip: !providerId, pollingInterval: 30000 }
  );
  const [updateReferralStatus] = useUpdateReferralStatusMutation();

  const referrals = useMemo(() => {
    const data = referralsResponse?.data ?? referralsResponse;
    return Array.isArray(data) ? data : [];
  }, [referralsResponse]);

  const act = async (referralId, status, withFeedback) => {
    let feedback = null;
    if (withFeedback) {
      const isCompleted = status === "Completed";
      const { value, isConfirmed } = await Swal.fire({
        title: isCompleted
          ? t("incoming.referrals.swal.completeTitle")
          : t("incoming.referrals.swal.rejectTitle"),
        input: "textarea",
        inputLabel: t("incoming.referrals.swal.feedbackLabel"),
        inputPlaceholder: isCompleted
          ? t("incoming.referrals.swal.completePlaceholder")
          : t("incoming.referrals.swal.rejectPlaceholder"),
        showCancelButton: true,
        confirmButtonText: isCompleted
          ? t("incoming.referrals.swal.completeConfirm")
          : t("incoming.referrals.swal.rejectConfirm"),
        cancelButtonText: t("common.cancel"),
        confirmButtonColor: "#b3382c",
      });
      if (!isConfirmed) return;
      feedback = value || null;
    }
    try {
      await updateReferralStatus({ referralId, status, feedback }).unwrap();
      handleApiSuccess(
        t(`incoming.referrals.toast.${keySlug(status)}`, {
          defaultValue: status,
        })
      );
    } catch (error) {
      const failed = t("incoming.referrals.toast.failed");
      handleApiError(error, failed, failed);
    }
  };

  const columns = useMemo(
    () => [
      { header: t("incoming.referrals.columns.patient"), accessor: "patientName" },
      { header: t("incoming.referrals.columns.from"), accessor: "referringProviderName" },
      { header: t("incoming.referrals.columns.specialty"), accessor: "specialty" },
      { header: t("incoming.referrals.columns.reason"), accessor: "reason" },
      {
        header: t("incoming.referrals.columns.priority"),
        accessor: "priority",
        render: (row) => (
          <div className="py-1.5">
            <span
              className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${priorityBadge(
                row?.priority
              )}`}
            >
              {t(`incoming.referrals.priority.${keySlug(row?.priority || "Routine")}`, {
                defaultValue: row?.priority || "Routine",
              })}
            </span>
          </div>
        ),
      },
      {
        header: t("incoming.referrals.columns.status"),
        accessor: "status",
        render: (row) => (
          <span
            className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusBadge(
              row?.status
            )}`}
          >
            {t(`incoming.referrals.status.${keySlug(row?.status || "Pending")}`, {
              defaultValue: row?.status || "Pending",
            })}
          </span>
        ),
      },
      {
        header: t("incoming.referrals.columns.appointment"),
        accessor: "appointment",
        render: (row) =>
          row?.appointmentDate ? (
            <span className="text-xs font-medium text-slate-700">
              {formatDateShort(row.appointmentDate, lang)}
            </span>
          ) : (
            <span className="text-xs text-slate-400">
              {t("incoming.referrals.notBooked")}
            </span>
          ),
      },
      {
        header: t("incoming.referrals.columns.action"),
        accessor: "action",
        render: (row) => {
          if (row?.status === "Pending") {
            return (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => act(row.referralId, "Accepted", false)}
                  className="rounded-md border border-green-300 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 transition hover:bg-green-100"
                >
                  {t("incoming.referrals.accept")}
                </button>
                <button
                  type="button"
                  onClick={() => act(row.referralId, "Rejected", true)}
                  className="rounded-md border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                >
                  {t("incoming.referrals.reject")}
                </button>
              </div>
            );
          }
          if (row?.status === "Accepted") {
            return (
              <button
                type="button"
                onClick={() => act(row.referralId, "Completed", true)}
                className="rounded-md border border-blue-300 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
              >
                {t("incoming.referrals.completeFeedback")}
              </button>
            );
          }
          return <span className="text-xs text-slate-400">—</span>;
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, lang]
  );

  const tableData = useMemo(
    () =>
      referrals.map((r) => ({
        referralId: r?.referralId,
        patientName: r?.patientName || "-",
        referringProviderName: r?.referringProviderName || "-",
        specialty: r?.specialty || "-",
        reason: r?.reason || "-",
        priority: r?.priority,
        status: r?.status,
        appointmentDate: r?.appointmentDate,
      })),
    [referrals]
  );

  // if (!providerId || referrals.length === 0) return null;

  return (
    <div className="mt-8">
      <h2 className="mb-3 text-lg font-semibold uppercase text-gray-700">
        {t("incoming.referrals.title")}
      </h2>
      <div className="rounded overflow-hidden">
        <DataTable
          columns={columns}
          data={tableData}
          height="50rem"
          showSearchAndFilter={false}
          showGlobalSearch={false}
          loading={isLoading}
        />
      </div>
    </div>
  );
}
