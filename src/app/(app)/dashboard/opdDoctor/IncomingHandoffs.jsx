"use client";

import { useMemo } from "react";
import {
  useGetPendingHandoffsQuery,
  useAcknowledgeHandoffMutation,
} from "@/features/api/opdMasterApi";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";

export default function IncomingHandoffs() {
  const t = useT("opd");
  const { user } = useAuth();
  const userId = user?.userData?.user?.id || user?.userData?.user?.userId;

  const currentRole = getAuthContext()?.role ?? null;
  const isDoctor = currentRole?.toLowerCase() === "doctor";

  const { data: profileResponse } = useGetProviderProfileByUserIdQuery(userId, {
    skip: !userId || !isDoctor,
  });
  const profile = profileResponse?.data ?? profileResponse;
  const providerId =
    profile?.providerMasterId ?? profile?.providerId ?? profile?.id;

  const { data: handoffsResponse } = useGetPendingHandoffsQuery(providerId, {
    skip: !providerId,
    pollingInterval: 30000,
  });
  const [acknowledgeHandoff] = useAcknowledgeHandoffMutation();

  const handoffs = useMemo(() => {
    const data = handoffsResponse?.data ?? handoffsResponse;
    return Array.isArray(data) ? data : [];
  }, [handoffsResponse]);

  const acknowledge = async (id) => {
    try {
      await acknowledgeHandoff({ id, acknowledgedBy: userId }).unwrap();
      handleApiSuccess(t("incoming.handoffs.toast.acknowledged"));
    } catch (error) {
      const failed = t("incoming.handoffs.toast.failed");
      handleApiError(error, failed, failed);
    }
  };

  const columns = useMemo(
    () => [
      {
        header: t("incoming.handoffs.columns.patient"),
        accessor: "patientName",
      },
      {
        header: t("incoming.handoffs.columns.from"),
        accessor: "fromProviderName",
      },
      {
        header: t("incoming.handoffs.columns.situation"),
        accessor: "situation",
      },
      {
        header: t("incoming.handoffs.columns.recommendation"),
        accessor: "recommendation",
      },
      {
        header: t("incoming.handoffs.columns.action"),
        accessor: "action",
        render: (row) => (
          <button
            type="button"
            onClick={() => acknowledge(row.id)}
            className="rounded-md border border-green-300 bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 transition hover:bg-green-100"
          >
            {t("incoming.handoffs.acknowledge")}
          </button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t]
  );

  const tableData = useMemo(
    () =>
      handoffs.map((h) => ({
        id: h?.id,
        patientName: h?.patientName || "-",
        fromProviderName: h?.fromProviderName || "-",
        situation: h?.situation || "-",
        recommendation: h?.recommendation || "-",
      })),
    [handoffs]
  );

  if (!providerId || handoffs.length === 0) return null;

  return (
    <div className="mt-8">
      <h2 className="mb-3 text-lg font-semibold uppercase text-gray-700">
        {t("incoming.handoffs.title")}
      </h2>
      <DataTable
        columns={columns}
        data={tableData}
        height="20rem"
        showSearchAndFilter={false}
        showGlobalSearch={false}
      />
    </div>
  );
}
