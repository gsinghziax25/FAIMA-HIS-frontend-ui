"use client";

import { useMemo, useState } from "react";
import { useGetDoctorInboxCriticalAlertsQuery } from "@/features/api/doctorInboxApi";
import { useAcknowledgeCriticalAlertMutation } from "@/features/api/labWorkflowApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import FolderState from "./FolderState";
import InboxRow, { ActionButton, Badge } from "./InboxRow";
import CommentModal from "./CommentModal";
import { unwrapList } from "./inboxUtils";

// Auto-generated alert texts embed internal ids ("...for order item <guid>"),
// so only a human-entered message is worth showing next to the structured fields.
const SYSTEM_MESSAGE = /^(Critical result|Delta check flagged) for order item/i;

// Critical-value alerts routed (or escalated) to this doctor and not yet
// acknowledged — CAP / Joint Commission NPSG.02.03.01 "report critical results
// on a timely basis" requires a documented acknowledgement by the responsible
// licensed caregiver.
export default function CriticalAlertsFolder({ identity, onChanged }) {
  const t = useT("opd");
  const { userId } = identity;
  const [target, setTarget] = useState(null);

  const { data, isLoading, isError, refetch } =
    useGetDoctorInboxCriticalAlertsQuery(
      { userId },
      { skip: !userId, pollingInterval: 60000, refetchOnMountOrArgChange: true }
    );
  const [acknowledge, { isLoading: saving }] =
    useAcknowledgeCriticalAlertMutation();

  const rows = useMemo(() => unwrapList(data), [data]);

  const confirm = async (comment) => {
    try {
      await acknowledge({
        alertId: target.alertId,
        acknowledgedBy: userId,
        comments: comment,
      }).unwrap();
      handleApiSuccess(t("doctorInbox.toast.acknowledged"));
      setTarget(null);
      refetch();
      onChanged?.();
    } catch (error) {
      const failed = t("doctorInbox.toast.failed");
      handleApiError(error, failed, failed);
    }
  };

  return (
    <div>
      <FolderState
        isLoading={isLoading}
        isError={isError}
        isEmpty={rows.length === 0}
        emptyText={t("doctorInbox.empty.critical")}
        onRetry={refetch}
      >
        {rows.map((a) => {
          const custom =
            a.message && !SYSTEM_MESSAGE.test(a.message) ? a.message : null;
          const value = [a.resultValue, a.unit].filter(Boolean).join(" ");
          return (
            <InboxRow
              key={a.alertId}
              tone="critical"
              patientName={a.patientName}
              patientNameArabic={a.patientNameArabic}
              mrn={a.mrn}
              patientId={a.patientId}
              timestamp={a.raisedAt}
              badges={
                <>
                  <Badge tone={keySlug(a.severity) === "delta" ? "amber" : "red"}>
                    {t(`doctorInbox.severity.${keySlug(a.severity || "Critical")}`, {
                      defaultValue: a.severity,
                    })}
                  </Badge>
                  {a.isEscalated ? (
                    <Badge tone="red">{t("doctorInbox.badge.escalated")}</Badge>
                  ) : null}
                </>
              }
              actions={
                <ActionButton tone="red" onClick={() => setTarget(a)}>
                  {t("doctorInbox.actions.acknowledge")}
                </ActionButton>
              }
            >
              <div className="font-medium text-slate-800">
                <bdi>{a.testName || "-"}</bdi>
              </div>
              {value ? (
                <div className="mt-0.5 font-semibold text-red-700">
                  <bdi>{value}</bdi>
                </div>
              ) : null}
              {custom ? (
                <div className="mt-0.5 text-xs text-slate-600">
                  <bdi>{custom}</bdi>
                </div>
              ) : null}
              {a.orderNumber ? (
                <div className="mt-0.5 text-xs text-slate-500">
                  {t("doctorInbox.orderNo")}: <bdi>{a.orderNumber}</bdi>
                </div>
              ) : null}
            </InboxRow>
          );
        })}
      </FolderState>

      {target ? (
        <CommentModal
          title={t("doctorInbox.dialog.acknowledge.title")}
          contextTitle={target.patientName}
          contextDetail={[
            target.testName,
            [target.resultValue, target.unit].filter(Boolean).join(" "),
          ]
            .filter(Boolean)
            .join(" — ")}
          commentLabel={t("doctorInbox.dialog.acknowledge.commentLabel")}
          commentPlaceholder={t("doctorInbox.dialog.acknowledge.commentPlaceholder")}
          confirmLabel={t("doctorInbox.actions.acknowledge")}
          confirmTone="red"
          busy={saving}
          onConfirm={confirm}
          onClose={() => setTarget(null)}
        />
      ) : null}
    </div>
  );
}
