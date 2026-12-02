"use client";

import Link from "next/link";
import { Inbox } from "lucide-react";
import { useGetDoctorInboxSummaryQuery } from "@/features/api/doctorInboxApi";
import { useT } from "@/lib/i18n/useT";
import { useInboxIdentity } from "./useInboxIdentity";

// Compact "Inbox (n)" link for the Doctor Station header: total pending items,
// red when any critical result or critical-value alert is waiting.
export default function DoctorInboxBadge() {
  const t = useT("opd");
  const { userId, providerId } = useInboxIdentity();

  const { data } = useGetDoctorInboxSummaryQuery(
    { providerId, userId },
    { skip: !providerId && !userId, pollingInterval: 60000 }
  );
  const summary = data?.data ?? data ?? null;
  const total = summary?.total ?? 0;
  const hot = (summary?.criticalAlerts ?? 0) + (summary?.criticalResults ?? 0) > 0;

  return (
    <Link
      href="/dashboard/doctorInbox"
      className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
    >
      <Inbox size={16} />
      {t("doctorInbox.openInbox")}
      {total > 0 ? (
        <span
          className={`min-w-6 rounded-full px-2 py-0.5 text-center text-xs font-bold text-white ${
            hot ? "bg-red-600" : "bg-slate-600"
          }`}
        >
          <bdi>{total}</bdi>
        </span>
      ) : null}
    </Link>
  );
}
