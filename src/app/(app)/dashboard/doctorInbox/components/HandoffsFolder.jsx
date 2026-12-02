"use client";

import { useMemo } from "react";
import { useGetPendingHandoffsQuery, useAcknowledgeHandoffMutation } from "@/features/api/opdMasterApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import FolderState from "./FolderState";
import InboxRow, { ActionButton } from "./InboxRow";
import { unwrapList } from "./inboxUtils";

// Handoffs folder — doctor-to-doctor same-visit SBAR handoffs addressed to this
// provider. Acknowledging closes the handoff and transfers the visit's ongoing
// care to this doctor (server-side).
export default function HandoffsFolder({ identity, onChanged }) {
  const t = useT("opd");
  const { providerId, userId } = identity;

  const { data, isLoading, isError, refetch } = useGetPendingHandoffsQuery(
    providerId,
    { skip: !providerId, pollingInterval: 60000, refetchOnMountOrArgChange: true }
  );
  const [acknowledge, { isLoading: saving }] = useAcknowledgeHandoffMutation();

  const rows = useMemo(() => unwrapList(data), [data]);

  const onAcknowledge = async (id) => {
    try {
      await acknowledge({ id, acknowledgedBy: identity.actorUserId ?? userId }).unwrap();
      handleApiSuccess(t("doctorInbox.toast.handoffAcknowledged"));
      refetch();
      onChanged?.();
    } catch (error) {
      const failed = t("doctorInbox.toast.failed");
      handleApiError(error, failed, failed);
    }
  };

  const sbar = (h) => [
    { key: "situation", value: h.situation },
    { key: "background", value: h.background },
    { key: "assessment", value: h.assessment },
    { key: "recommendation", value: h.recommendation },
  ];

  return (
    <div>
      <FolderState
        isLoading={isLoading}
        isError={isError}
        isEmpty={rows.length === 0}
        emptyText={t("doctorInbox.empty.handoffs")}
        onRetry={refetch}
      >
        {rows.map((h) => (
          <InboxRow
            key={h.id}
            tone="warning"
            patientName={h.patientName}
            patientNameArabic={h.patientNameArabic}
            mrn={h.mrn}
            patientId={h.patientId}
            timestamp={h.handoffDate}
            actions={
              <ActionButton
                tone="green"
                disabled={saving}
                onClick={() => onAcknowledge(h.id)}
              >
                {t("doctorInbox.actions.acknowledge")}
              </ActionButton>
            }
          >
            {h.fromProviderName ? (
              <div className="mb-1">
                <span className="text-slate-500">{t("doctorInbox.from")}: </span>
                <bdi>{h.fromProviderName}</bdi>
              </div>
            ) : null}
            <dl className="space-y-0.5">
              {sbar(h)
                .filter((x) => x.value)
                .map((x) => (
                  <div key={x.key} className="flex gap-2">
                    <dt className="w-28 shrink-0 text-xs font-semibold text-slate-500">
                      {t(`doctorInbox.sbar.${x.key}`)}
                    </dt>
                    <dd className="min-w-0 flex-1">
                      <bdi>{x.value}</bdi>
                    </dd>
                  </div>
                ))}
            </dl>
            <p className="mt-2 text-xs text-slate-500">
              {t("doctorInbox.handoffHint")}
            </p>
          </InboxRow>
        ))}
      </FolderState>
    </div>
  );
}
