"use client";

import { useMemo, useState } from "react";
import {
  useGetIncomingReferralsQuery,
  useUpdateReferralStatusMutation,
} from "@/features/api/opdWorkflowApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import FolderState from "./FolderState";
import InboxRow, { ActionButton, Badge } from "./InboxRow";
import CommentModal from "./CommentModal";
import { unwrapList } from "./inboxUtils";

const OPEN_STATUSES = ["Pending", "Accepted"];

// Referrals folder — Epic In Basket "Referrals": doctor-to-doctor referrals
// addressed to this provider that still need a decision (Pending) or a
// completion note back to the referrer (Accepted).
export default function ReferralsFolder({ identity, onChanged }) {
  const t = useT("opd");
  const { providerId } = identity;
  // { referral, status } while the comment dialog is open
  const [pending, setPending] = useState(null);

  const { data, isLoading, isError, refetch } = useGetIncomingReferralsQuery(
    { providerId },
    { skip: !providerId, pollingInterval: 60000, refetchOnMountOrArgChange: true }
  );
  const [updateStatus, { isLoading: saving }] =
    useUpdateReferralStatusMutation();

  const rows = useMemo(
    () => unwrapList(data).filter((r) => OPEN_STATUSES.includes(r?.status)),
    [data]
  );

  const submit = async (referralId, status, feedback) => {
    try {
      await updateStatus({ referralId, status, feedback }).unwrap();
      handleApiSuccess(
        t(`doctorInbox.toast.referral.${keySlug(status)}`, {
          defaultValue: status,
        })
      );
      setPending(null);
      refetch();
      onChanged?.();
    } catch (error) {
      const failed = t("doctorInbox.toast.failed");
      handleApiError(error, failed, failed);
    }
  };

  const dialogKey = pending ? keySlug(pending.status) : "";

  return (
    <div>
      <FolderState
        isLoading={isLoading}
        isError={isError}
        isEmpty={rows.length === 0}
        emptyText={t("doctorInbox.empty.referrals")}
        onRetry={refetch}
      >
        {rows.map((r) => {
          const priorityKey = keySlug(r.priority || "Routine");
          return (
            <InboxRow
              key={r.referralId}
              tone={
                priorityKey === "emergency"
                  ? "critical"
                  : priorityKey === "urgent"
                  ? "warning"
                  : "normal"
              }
              patientName={r.patientName}
              patientNameArabic={r.patientNameArabic}
              patientId={r.patientId}
              timestamp={r.referralDate}
              badges={
                <>
                  <Badge tone={r.status === "Accepted" ? "blue" : "amber"}>
                    {t(`doctorInbox.referralStatus.${keySlug(r.status)}`, {
                      defaultValue: r.status,
                    })}
                  </Badge>
                  {priorityKey !== "routine" ? (
                    <Badge tone={priorityKey === "emergency" ? "red" : "amber"}>
                      {t(`doctorInbox.priority.${priorityKey}`, {
                        defaultValue: r.priority,
                      })}
                    </Badge>
                  ) : null}
                </>
              }
              actions={
                r.status === "Pending" ? (
                  <>
                    <ActionButton
                      tone="green"
                      disabled={saving}
                      onClick={() => submit(r.referralId, "Accepted", null)}
                    >
                      {t("doctorInbox.actions.accept")}
                    </ActionButton>
                    <ActionButton
                      tone="red"
                      onClick={() => setPending({ referral: r, status: "Rejected" })}
                    >
                      {t("doctorInbox.actions.decline")}
                    </ActionButton>
                  </>
                ) : (
                  <ActionButton
                    tone="blue"
                    onClick={() => setPending({ referral: r, status: "Completed" })}
                  >
                    {t("doctorInbox.actions.completeWithFeedback")}
                  </ActionButton>
                )
              }
            >
              <div className="flex flex-wrap gap-x-4 gap-y-0.5">
                {r.referringProviderName ? (
                  <span>
                    <span className="text-slate-500">{t("doctorInbox.from")}: </span>
                    <bdi>{r.referringProviderName}</bdi>
                  </span>
                ) : null}
                {r.specialty ? (
                  <span>
                    <span className="text-slate-500">
                      {t("doctorInbox.specialty")}:{" "}
                    </span>
                    <bdi>{r.specialty}</bdi>
                  </span>
                ) : null}
              </div>
              {r.reason ? (
                <div className="mt-1 text-slate-700">
                  <bdi>{r.reason}</bdi>
                </div>
              ) : null}
            </InboxRow>
          );
        })}
      </FolderState>

      {pending ? (
        <CommentModal
          title={t(`doctorInbox.dialog.referral.${dialogKey}.title`)}
          contextTitle={pending.referral.patientName}
          contextDetail={[pending.referral.specialty, pending.referral.reason]
            .filter(Boolean)
            .join(" — ")}
          commentLabel={t(`doctorInbox.dialog.referral.${dialogKey}.commentLabel`)}
          commentPlaceholder={t(
            `doctorInbox.dialog.referral.${dialogKey}.commentPlaceholder`
          )}
          confirmLabel={t(`doctorInbox.dialog.referral.${dialogKey}.confirm`)}
          confirmTone={pending.status === "Rejected" ? "red" : "blue"}
          busy={saving}
          onConfirm={(comment) =>
            submit(pending.referral.referralId, pending.status, comment)
          }
          onClose={() => setPending(null)}
        />
      ) : null}
    </div>
  );
}
