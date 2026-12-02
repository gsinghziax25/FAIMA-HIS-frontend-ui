"use client";

import { useLeadsQuery } from "@/features/api/leadApi";
import { useRouter } from "next/navigation";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useT } from "@/lib/i18n/useT";
import { useLocaleFormat } from "@/lib/i18n/format";

const avatarStyles = [
  "bg-blue-100 text-blue-600",
  "bg-rose-100 text-rose-600",
  "bg-purple-100 text-purple-600",
  "bg-green-100 text-green-600",
];

export default function TopLeadsCard() {
  const t = useT("crm");
  const router = useRouter();
  const { time: formatTime } = useLocaleFormat();
  const { data, isLoading } = useLeadsQuery();
  const leadData = data?.data || [];
  const sortedLeads = [...leadData]
    .sort((a, b) => (b.leadScore || 0) - (a.leadScore || 0))
    .slice(0, 5)
    .map((lead, index) => ({ ...lead, avatarStyle: avatarStyles[index] }));

  const columns = [
    {
      header: t("crmComponents.topLeads.columns.name", {
        defaultValue: "Name",
      }),
      accessor: "fullName",
      render: (row) => {
        const name = row.fullName?.trim() || "";
        const initials = name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase();
        return (
          <div className="flex min-w-0 items-center gap-2">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${row.avatarStyle}`}
              aria-hidden="true"
            >
              {initials || "?"}
            </span>
            <span className="min-w-0 break-words" title={name || undefined}>
              {name || "-"}
            </span>
          </div>
        );
      },
    },
    {
      header: t("crmComponents.topLeads.columns.source", {
        defaultValue: "Source",
      }),
      accessor: "leadSourceName",
      render: (row) => row.leadSourceName || "-",
    },
    {
      header: t("crmComponents.topLeads.columns.speciality", {
        defaultValue: "Speciality",
      }),
      accessor: "specialtyInterest",
      render: (row) => row.specialtyInterest || "-",
    },
    {
      header: t("crmComponents.topLeads.columns.createdOn", {
        defaultValue: "Created On",
      }),
      accessor: "createdOn",
      render: (row) => {
        if (!row.createdOn) return "-";
        const date = new Date(row.createdOn);
        if (Number.isNaN(date.getTime())) return "-";
        const day = String(date.getDate()).padStart(2, "0");
        const month = String(date.getMonth() + 1).padStart(2, "0");
        return (
          <div className="leading-5">
            <bdi className="block">{`${day}-${month}-${date.getFullYear()}`}</bdi>
            <bdi className="block">{formatTime(row.createdOn)}</bdi>
          </div>
        );
      },
    },
  ];

  return (
    <div className="min-w-0 self-stretch overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b p-5">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("crmComponents.topLeads.title")}
        </h2>
        <button
          type="button"
          onClick={() => router.push("/crm/dashboard/leads/allLeads")}
          className="shrink-0 cursor-pointer rounded-md bg-red-500 px-4 py-1.5 text-sm text-white hover:bg-red-600"
        >
          {t("crmComponents.topLeads.viewAll")}
        </button>
      </div>
      <div className="p-1 min-w-0 [&_table]:w-full [&_table]:table-fixed [&_tbody_tr]:h-[57px] [&_td]:align-middle [&_thead]:!bg-slate-50 [&_th]:!bg-slate-50 [&_th]:!text-[12px] [&_th]:!font-medium [&_th]:!uppercase [&_th]:!tracking-normal [&_th]:!text-[#64748b] [&_th]:whitespace-normal [&_th]:break-words [&_th]:px-2 [&_th]:!py-2 [&_th]:!leading-4 [&_th]:!border-slate-100 [&_td]:whitespace-normal [&_td]:break-words [&_td]:px-2 [&_td]:!text-[13px] [&_td]:!text-slate-800 [&_tr]:border-b [&_tr]:border-slate-100 [&_th:nth-child(1)]:w-[30%] [&_th:nth-child(2)]:w-[26%] [&_th:nth-child(3)]:w-[19%] [&_th:nth-child(4)]:w-[25%]">
        <DataTable
          columns={columns}
          data={sortedLeads}
          loading={isLoading}
          showGlobalSearch={false}
          showSearchAndFilter={false}
          cardShow
        />
      </div>
    </div>
  );
}
