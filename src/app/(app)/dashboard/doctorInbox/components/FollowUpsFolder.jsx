"use client";

import { useMemo, useState } from "react";
import {
  useGetFollowUpRemindersQuery,
  useGetOverdueFollowUpsQuery,
  useUpdateFollowUpStatusMutation,
} from "@/features/api/opdWorkflowApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import FolderState from "./FolderState";
import InboxRow, { ActionButton, Badge } from "./InboxRow";
import CommentModal from "./CommentModal";
import { startOfToday, unwrapList } from "./inboxUtils";

// "Due" window shown in the inbox: today through the next 7 days (matches the
// backend badge count in DoctorInboxRepository.GetSummaryAsync).
const DUE_WINDOW_DAYS = 7;

const unwrapFollowUps = (response) => {
  const data = response?.data ?? response;
  if (Array.isArray(data)) return data;
  return unwrapList(data?.followUps);
};

// Follow-ups folders — scheduled follow-ups for this doctor's visits, split
// into "due soon" and "overdue" (past due date and still Scheduled).
export default function FollowUpsFolder({ identity, mode, onChanged }) {
  const t = useT("opd");
  const { date } = useLocaleFormat();
  const { providerId, userId } = identity;
  const overdueMode = mode === "overdue";
  // { followUp, status } while the comment dialog is open
  const [pending, setPending] = useState(null);

  const dueQuery = useGetFollowUpRemindersQuery(
    { providerId, status: "Scheduled" },
    { skip: !providerId || overdueMode, pollingInterval: 60000, refetchOnMountOrArgChange: true }
  );
  const overdueQuery = useGetOverdueFollowUpsQuery(
    { providerId },
    { skip: !providerId || !overdueMode, pollingInterval: 60000, refetchOnMountOrArgChange: true }
  );
  const query = overdueMode ? overdueQuery : dueQuery;
  const [updateStatus, { isLoading: saving }] =
    useUpdateFollowUpStatusMutation();

  const rows = useMemo(() => {
    const list = unwrapFollowUps(query.data);
    if (overdueMode) {
      return [...list].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
    }
    const today = startOfToday();
    const until = new Date(today);
    until.setDate(until.getDate() + DUE_WINDOW_DAYS + 1);
    return list
      .filter((f) => {
        const due = new Date(f.dueDate);
        return !f.isOverdue && due >= today && due < until;
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
  }, [query.data, overdueMode]);

  const submit = async (followUpId, newStatus, notes) => {
    try {
      await updateStatus({
        followUpId,
        newStatus,
        completedDate: newStatus === "Completed" ? new Date().toISOString() : null,
        completionNotes: notes,
        updatedBy: identity.actorUserId ?? userId,
      }).unwrap();
      handleApiSuccess(
        newStatus === "Completed"
          ? t("doctorInbox.toast.followUpDone")
          : t("doctorInbox.toast.followUpMissed")
      );
      setPending(null);
      query.refetch();
      onChanged?.();
    } catch (error) {
      const failed = t("doctorInbox.toast.failed");
      handleApiError(error, failed, failed);
    }
  };

  const isDone = pending?.status === "Completed";

  return (
    <div>
      <FolderState
        isLoading={query.isLoading}
        isError={query.isError}
        isEmpty={rows.length === 0}
        emptyText={
          overdueMode ? t("doctorInbox.empty.overdue") : t("doctorInbox.empty.followUps")
        }
        onRetry={query.refetch}
      >
        {rows.map((f) => (
          <InboxRow
            key={f.followUpId}
            tone={overdueMode ? "critical" : "normal"}
            patientName={f.patientName}
            patientNameArabic={f.patientNameArabic}
            mrn={f.mrn}
            patientId={f.patientId}
            timestamp={f.dueDate}
            timestampIsLocal
            badges={
              overdueMode && f.daysOverdue > 0 ? (
                <Badge tone="red">
                  {t("doctorInbox.overdueBy", { count: f.daysOverdue })}
                </Badge>
              ) : null
            }
            actions={
              <>
                <ActionButton
                  tone="green"
                  onClick={() => setPending({ followUp: f, status: "Completed" })}
                >
                  {t("doctorInbox.actions.markDone")}
                </ActionButton>
                {overdueMode ? (
                  <ActionButton
                    tone="red"
                    onClick={() => setPending({ followUp: f, status: "Missed" })}
                  >
                    {t("doctorInbox.actions.markMissed")}
                  </ActionButton>
                ) : null}
              </>
            }
          >
            <div className="font-medium text-slate-800">
              <bdi>{f.reason || "-"}</bdi>
            </div>
            <div className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-slate-500">
              <span>
                {t("doctorInbox.dueDate")}: <bdi>{date(f.dueDate)}</bdi>
              </span>
              {f.phone ? (
                <span>
                  {t("doctorInbox.phone")}: <bdi dir="ltr">{f.phone}</bdi>
                </span>
              ) : null}
            </div>
            {f.notes ? (
              <div className="mt-1 text-xs text-slate-600">
                <bdi>{f.notes}</bdi>
              </div>
            ) : null}
          </InboxRow>
        ))}
      </FolderState>

      {pending ? (
        <CommentModal
          title={
            isDone
              ? t("doctorInbox.dialog.followUp.done.title")
              : t("doctorInbox.dialog.followUp.missed.title")
          }
          contextTitle={pending.followUp.patientName}
          contextDetail={pending.followUp.reason}
          commentLabel={t("doctorInbox.dialog.followUp.commentLabel")}
          commentPlaceholder={t("doctorInbox.dialog.followUp.commentPlaceholder")}
          confirmLabel={
            isDone ? t("doctorInbox.actions.markDone") : t("doctorInbox.actions.markMissed")
          }
          confirmTone={isDone ? "green" : "red"}
          busy={saving}
          onConfirm={(notes) =>
            submit(pending.followUp.followUpId, pending.status, notes)
          }
          onClose={() => setPending(null)}
        />
      ) : null}
    </div>
  );
}
