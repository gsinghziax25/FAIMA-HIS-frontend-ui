"use client";

import { useState } from "react";
import Modal from "@/components/reuseableComponents/Modal";
import { useT } from "@/lib/i18n/useT";

const MAX_LENGTH = 500;

// Shared confirm dialog for inbox actions that carry an optional comment:
// mark-reviewed, critical-value acknowledgement, referral decline/complete.
// Layout follows the enterprise modal pattern: titled header, context banner
// naming the patient + item being acted on, labelled field with counter.
export default function CommentModal({
  title,
  contextTitle,
  contextDetail,
  commentLabel,
  commentPlaceholder,
  confirmLabel,
  confirmTone = "green",
  commentRequired = false,
  busy = false,
  onConfirm,
  onClose,
}) {
  const t = useT("opd");
  const [comment, setComment] = useState("");
  const missing = commentRequired && comment.trim() === "";

  const confirmClass =
    confirmTone === "red"
      ? "bg-red-600 hover:bg-red-700"
      : confirmTone === "blue"
      ? "bg-blue-600 hover:bg-blue-700"
      : "bg-green-600 hover:bg-green-700";

  return (
    <Modal title={title} onClose={busy ? () => {} : onClose} modalClass="sm:max-w-lg">
      <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm">
        <div className="font-semibold text-slate-800">
          <bdi>{contextTitle}</bdi>
        </div>
        {contextDetail ? (
          <div className="mt-0.5 text-slate-600">
            <bdi>{contextDetail}</bdi>
          </div>
        ) : null}
      </div>

      <label className="mt-4 block text-sm font-medium text-slate-700">
        {commentLabel}{" "}
        <span className="text-xs font-normal text-slate-500">
          {commentRequired ? (
            <span className="text-red-600">*</span>
          ) : (
            `(${t("common.optional")})`
          )}
        </span>
      </label>
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value.slice(0, MAX_LENGTH))}
        placeholder={commentPlaceholder}
        rows={4}
        className="mt-1 w-full rounded-md border border-slate-300 p-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      />
      <div className="mt-1 text-end text-xs text-slate-500">
        <bdi>
          {comment.length}/{MAX_LENGTH}
        </bdi>
      </div>

      <div className="mt-4 flex justify-end gap-2 border-t pt-3">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          {t("common.cancel")}
        </button>
        <button
          type="button"
          onClick={() => onConfirm(comment.trim() || null)}
          disabled={busy || missing}
          className={`rounded-md px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 ${confirmClass}`}
        >
          {busy ? t("common.saving") : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
