"use client";

import { useMemo, useState } from "react";
import {
  useGetDoctorInboxResultsQuery,
  useMarkInboxResultReviewedMutation,
} from "@/features/api/doctorInboxApi";
import { handleApiError, handleApiSuccess } from "@/utils/apiErrorHandler";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";
import { keySlug } from "@/lib/i18n/slug";
import FolderState from "./FolderState";
import InboxRow, { ActionButton, Badge } from "./InboxRow";
import CommentModal from "./CommentModal";
import { unwrapList } from "./inboxUtils";

// Results folder — Epic In Basket "Results" / Oracle Health "Results to
// Endorse": resulted Lab and Radiology items ordered by this doctor (OPD and
// IPD), critical first, cleared with "Mark as reviewed".
export default function ResultsFolder({ identity, onChanged }) {
  const t = useT("opd");
  const { date } = useLocaleFormat();
  const { userId, providerId } = identity;
  const [status, setStatus] = useState("pending");
  const [target, setTarget] = useState(null);

  const { data, isLoading, isError, refetch } = useGetDoctorInboxResultsQuery(
    { providerId, userId, status },
    { skip: !providerId && !userId, pollingInterval: 60000, refetchOnMountOrArgChange: true }
  );
  const [markReviewed, { isLoading: saving }] =
    useMarkInboxResultReviewedMutation();

  const rows = useMemo(() => unwrapList(data), [data]);

  const confirm = async (comment) => {
    try {
      await markReviewed({
        sourceType: target.sourceType,
        orderItemId: target.orderItemId,
        reviewedBy: identity.actorUserId ?? userId,
        comment,
      }).unwrap();
      handleApiSuccess(t("doctorInbox.toast.reviewed"));
      setTarget(null);
      refetch();
      onChanged?.();
    } catch (error) {
      const failed = t("doctorInbox.toast.failed");
      handleApiError(error, failed, failed);
    }
  };

  const tabClass = (active) =>
    `rounded-full px-3 py-1 text-xs font-semibold transition ${
      active
        ? "bg-red-500 text-white"
        : "bg-white text-slate-600 border border-slate-300 hover:bg-slate-50"
    }`;

  return (
    <div>
      <div className="mb-3 flex gap-2">
        <button
          type="button"
          className={tabClass(status === "pending")}
          onClick={() => setStatus("pending")}
        >
          {t("doctorInbox.results.pending")}
        </button>
        <button
          type="button"
          className={tabClass(status === "reviewed")}
          onClick={() => setStatus("reviewed")}
        >
          {t("doctorInbox.results.reviewed")}
        </button>
      </div>

      <FolderState
        isLoading={isLoading}
        isError={isError}
        isEmpty={rows.length === 0}
        emptyText={
          status === "pending"
            ? t("doctorInbox.empty.results")
            : t("doctorInbox.empty.resultsReviewed")
        }
        onRetry={refetch}
      >
        {rows.map((r) => {
          const priorityKey = keySlug(r.priority || "Routine");
          const showPriority = priorityKey && priorityKey !== "routine";
          return (
            <InboxRow
              key={`${r.sourceType}-${r.orderItemId}`}
              tone={r.isCritical ? "critical" : r.isAbnormal ? "warning" : "normal"}
              patientName={r.patientName}
              patientNameArabic={r.patientNameArabic}
              mrn={r.mrn}
              patientId={r.patientId}
              timestamp={r.resultedAt}
              badges={
                <>
                  <Badge tone="blue">
                    {t(`doctorInbox.source.${keySlug(r.sourceType)}`, {
                      defaultValue: r.sourceType,
                    })}
                  </Badge>
                  {r.isCritical ? (
                    <Badge tone="red">{t("doctorInbox.badge.critical")}</Badge>
                  ) : r.isAbnormal ? (
                    <Badge tone="amber">{t("doctorInbox.badge.abnormal")}</Badge>
                  ) : null}
                  {showPriority ? (
                    <Badge tone="amber">
                      {t(`doctorInbox.priority.${priorityKey}`, {
                        defaultValue: r.priority,
                      })}
                    </Badge>
                  ) : null}
                  {r.encounterType ? (
                    <Badge>
                      {t(`doctorInbox.encounter.${keySlug(r.encounterType)}`, {
                        defaultValue: r.encounterType,
                      })}
                    </Badge>
                  ) : null}
                </>
              }
              actions={
                r.isReviewed ? null : (
                  <ActionButton tone="green" onClick={() => setTarget(r)}>
                    {t("doctorInbox.actions.markReviewed")}
                  </ActionButton>
                )
              }
            >
              <div className="font-medium text-slate-800">
                <bdi>{r.testName || "-"}</bdi>
              </div>
              {r.resultSummary ? (
                <div
                  className={`mt-0.5 ${
                    r.isCritical ? "font-semibold text-red-700" : "text-slate-700"
                  }`}
                >
                  <bdi>{r.resultSummary}</bdi>
                </div>
              ) : null}
              <div className="mt-0.5 flex flex-wrap gap-x-4 text-xs text-slate-500">
                {r.referenceRange ? (
                  <span>
                    {t("doctorInbox.referenceRange")}: <bdi>{r.referenceRange}</bdi>
                  </span>
                ) : null}
                {r.orderNumber ? (
                  <span>
                    {t("doctorInbox.orderNo")}: <bdi>{r.orderNumber}</bdi>
                  </span>
                ) : null}
              </div>
              {r.isReviewed ? (
                <div className="mt-2 rounded bg-green-50 px-2 py-1 text-xs text-green-800">
                  {t("doctorInbox.results.reviewedBy", {
                    name: r.reviewedByName || "-",
                    date: date(r.reviewedOn),
                  })}
                  {r.reviewComment ? (
                    <>
                      {" — "}
                      <bdi>{r.reviewComment}</bdi>
                    </>
                  ) : null}
                </div>
              ) : null}
            </InboxRow>
          );
        })}
      </FolderState>

      {target ? (
        <CommentModal
          title={t("doctorInbox.dialog.review.title")}
          contextTitle={target.patientName}
          contextDetail={[target.testName, target.resultSummary]
            .filter(Boolean)
            .join(" — ")}
          commentLabel={t("doctorInbox.dialog.review.commentLabel")}
          commentPlaceholder={t("doctorInbox.dialog.review.commentPlaceholder")}
          confirmLabel={t("doctorInbox.actions.markReviewed")}
          busy={saving}
          onConfirm={confirm}
          onClose={() => setTarget(null)}
        />
      ) : null}
    </div>
  );
}
