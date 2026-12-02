"use client";

import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/useT";
import { keySlug } from "@/lib/i18n/slug";
import { FaFacebookF, FaInstagram } from "react-icons/fa6";
import { ArrowRight, Megaphone } from "lucide-react";
import DataTable from "@/components/reuseableComponents/DataTable";

const statusConfig = {
  DRAFT: "bg-gray-100 text-gray-600",
  PAUSED: "bg-amber-100 text-amber-600",
  ACTIVE: "bg-green-100 text-green-600",
  COMPLETED: "bg-blue-100 text-blue-600",
};

export default function RecentCampaignsCard({
  campaigns = [],
  isLoading = false,
}) {
  const t = useT("crm");
  const router = useRouter();
  const columns = [
    {
      header: t("crmComponents.recentCampaigns.columns.name", {
        defaultValue: "Campaign",
      }),
      accessor: "name",
      render: (campaign) => (
        <span className="block break-words" title={campaign.name || undefined}>
          {campaign.name || "-"}
        </span>
      ),
    },
    {
      header: t("crmComponents.recentCampaigns.columns.platform", {
        defaultValue: "Platform",
      }),
      accessor: "platform",
      render: (campaign) => {
        const platform = campaign.platform
          ?.toLowerCase()
          .replace(/[\s_-]/g, "")
          .replace(/ads?$/, "");
        const Icon =
          platform === "instagram"
            ? FaInstagram
            : platform === "facebook"
            ? FaFacebookF
            : Megaphone;
        return (
          <div className="flex min-w-0 items-center gap-1.5">
            <Icon
              size={15}
              aria-hidden="true"
              className={`shrink-0 ${
                platform === "instagram" ? "text-pink-600" : "text-blue-600"
              }`}
            />
            <span className="min-w-0 break-words capitalize">
              {campaign.platform ||
                campaign.type ||
                t("crmComponents.recentCampaigns.paid")}
            </span>
          </div>
        );
      },
    },
    {
      header: t("crmComponents.recentCampaigns.columns.leads", {
        defaultValue: "Leads",
      }),
      accessor: "leadsCount",
      render: (campaign) => <bdi>{campaign.leadsCount ?? 0}</bdi>,
    },
    {
      header: t("crmComponents.recentCampaigns.columns.status", {
        defaultValue: "Status",
      }),
      accessor: "status",
      render: (campaign) => {
        const status = campaign.status?.toUpperCase() || "DRAFT";
        return (
          <span
            className={`inline-block max-w-full break-words rounded px-1.5 py-1 text-[10px] font-medium ${
              statusConfig[status] || statusConfig.DRAFT
            }`}
          >
            {t(`crmComponents.recentCampaigns.status.${keySlug(status)}`, {
              defaultValue: status,
            })}
          </span>
        );
      },
    },
  ];

  return (
    <div className="min-w-0 self-stretch overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="flex items-center justify-between gap-3 border-b p-5">
        <h2 className="text-lg font-semibold text-slate-900">
          {t("crmComponents.recentCampaigns.title")}
        </h2>
        <button
          type="button"
          onClick={() => router.push("/crm/dashboard/campaigns/allCampaigns")}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
        >
          {t("crmComponents.recentCampaigns.viewAll")}
          <ArrowRight size={13} aria-hidden="true" className="rtl:rotate-180" />
        </button>
      </div>
      <div className="p-1 min-w-0 [&_table]:w-full [&_table]:table-fixed [&_tbody_tr]:h-[57px] [&_td]:align-middle [&_thead]:!bg-slate-50 [&_th]:!bg-slate-50 [&_th]:!text-[12px] [&_th]:!font-medium [&_th]:!uppercase [&_th]:!tracking-normal [&_th]:!text-[#64748b] [&_th]:whitespace-normal [&_th]:break-words [&_th]:px-2 [&_th]:!py-2 [&_th]:!leading-4 [&_th]:!border-slate-100 [&_td]:whitespace-normal [&_td]:break-words [&_td]:px-2 [&_td]:!text-[13px] [&_td]:!text-slate-800 [&_tr]:border-b [&_tr]:border-slate-100 [&_th:nth-child(1)]:w-[30%] [&_th:nth-child(2)]:w-[26%] [&_th:nth-child(3)]:w-[19%] [&_th:nth-child(4)]:w-[25%]">
        <DataTable
          columns={columns}
          data={campaigns}
          loading={isLoading}
          notfound={t("crmComponents.recentCampaigns.empty")}
          showGlobalSearch={false}
          showSearchAndFilter={false}
          cardShow
        />
      </div>
    </div>
  );
}
