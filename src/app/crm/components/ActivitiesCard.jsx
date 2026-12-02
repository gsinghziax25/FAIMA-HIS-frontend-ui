"use client";

import { Phone, Mail, Calendar, FileText, Send } from "lucide-react";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useActivitiesQuery } from "@/features/api/activityApi";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { useLocaleFormat } from "@/lib/i18n/format";

const activityIcons = {
  Call: Phone,
  Email: Mail,
  Meeting: Calendar,
  Appointment: Calendar,
  Note: FileText,
  Task: Send,
};

const pad = (n) => String(n).padStart(2, "0");

const formatDMY = (value) => {
  const d = new Date(value);
  return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
};

export default function ActivitiesCard() {
  const t = useT("crm");
  const { time: formatTime } = useLocaleFormat();
  const router = useRouter();

  const { data, isLoading } = useActivitiesQuery();
  const activityData = data?.data || [];

  const latestActivities = [...activityData]
    .sort(
      (a, b) =>
        new Date(b.createdOn).getTime() - new Date(a.createdOn).getTime()
    )
    .slice(0, 5);

  const columns = [
    {
      header: t("activities.columns.type"),
      accessor: "activityType",
      render: (row) => {
        const Icon = activityIcons[row.activityType] || Calendar;

        return (
          <div className="flex min-w-0 items-center gap-2">
            <Icon
              size={15}
              className={`shrink-0 ${
                row.activityType === "Appointment"
                  ? "text-red-500"
                  : "text-slate-600"
              }`}
            />
            <span className="min-w-0 break-words">
              {row.activityType
                ? t(`activities.type.${keySlug(row.activityType)}`, {
                    defaultValue: row.activityType,
                  })
                : "-"}
            </span>
          </div>
        );
      },
    },
    {
      header: t("activities.columns.subject"),
      accessor: "subject",
      render: (row) => (
        <span
          className="block w-full truncate"
          title={row.subject || undefined}
        >
          {row.subject || "-"}
        </span>
      ),
    },
    {
      header: t("activities.columns.relatedTo"),
      accessor: "relatedToType",
      render: (row) => (
        <span className="block">
          {row.relatedToType
            ? t(`activities.relatedType.${keySlug(row.relatedToType)}`, {
                defaultValue: row.relatedToType,
              })
            : "-"}
        </span>
      ),
    },
    {
      header: t("crmComponents.activitiesCard.dateTime", {
        defaultValue: "Date & Time",
      }),
      accessor: "startDate",
      render: (row) => {
        if (!row.startDate || Number.isNaN(new Date(row.startDate).getTime())) {
          return "-";
        }

        return (
          <div className="leading-5">
            <bdi className="block">{formatDMY(row.startDate)}</bdi>
            <bdi className="block">{formatTime(row.startDate)}</bdi>
          </div>
        );
      },
    },
  ];

  return (
    <div className="min-w-0 self-stretch overflow-hidden rounded-xl bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("crmComponents.activitiesCard.title")}
        </h2>

        <button
          onClick={() => router.push("/crm/dashboard/activities")}
          className="bg-red-500 text-white px-4 py-1.5 rounded-md text-sm cursor-pointer"
        >
          {t("crmComponents.topLeads.viewAll")}
        </button>
      </div>

      {/* Table */}
      <div className="p-1 min-w-0 [&_table]:w-full [&_table]:table-fixed [&_tbody_tr]:h-[57px] [&_td]:align-middle [&_thead]:!bg-slate-50 [&_th]:!bg-slate-50 [&_th]:!text-[12px] [&_th]:!font-medium [&_th]:!uppercase [&_th]:!tracking-normal [&_th]:!text-[#64748b] [&_th]:whitespace-normal [&_th]:break-words [&_th]:px-2 [&_th]:!py-2 [&_th]:!leading-4 [&_th]:!border-slate-100 [&_td]:whitespace-normal [&_td]:break-words [&_td]:px-2 [&_td]:!text-[13px] [&_td]:!text-slate-800 [&_tr]:border-b [&_tr]:border-slate-100 [&_th:nth-child(1)]:w-[30%] [&_th:nth-child(2)]:w-[26%] [&_th:nth-child(3)]:w-[19%] [&_th:nth-child(4)]:w-[25%]">
        <DataTable
          columns={columns}
          data={latestActivities}
          loading={isLoading}
          showGlobalSearch={false}
          showSearchAndFilter={false}
          cardShow
        />
      </div>
    </div>
  );
}
