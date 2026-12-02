"use client";

import { CircleCheck, TriangleAlert } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

// Loading / error / empty chrome shared by every inbox folder so each folder
// component only has to render its own rows.
export default function FolderState({
  isLoading,
  isError,
  isEmpty,
  emptyText,
  onRetry,
  children,
}) {
  const t = useT("opd");

  if (isLoading) {
    return (
      <ul className="space-y-3" aria-busy="true">
        {[0, 1, 2].map((i) => (
          <li
            key={i}
            className="h-24 animate-pulse rounded-lg border border-slate-200 bg-slate-100"
          />
        ))}
      </ul>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-8 text-center">
        <TriangleAlert className="text-red-600" size={28} />
        <p className="text-sm text-red-700">{t("doctorInbox.loadError")}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
          >
            {t("doctorInbox.retry")}
          </button>
        ) : null}
      </div>
    );
  }

  if (isEmpty) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-white p-10 text-center">
        <CircleCheck className="text-green-500" size={32} />
        <p className="text-sm font-medium text-slate-600">{emptyText}</p>
      </div>
    );
  }

  return <ul className="space-y-3">{children}</ul>;
}
