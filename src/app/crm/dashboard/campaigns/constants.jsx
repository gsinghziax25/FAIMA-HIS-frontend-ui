import { Button } from "@/components/ui/button";
import PlatformIcon from "@/components/social/PlatformIcon";
import { FiEdit } from "react-icons/fi";
import { MdEdit } from "react-icons/md";
import { RiDeleteBin6Line } from "react-icons/ri";
import { keySlug } from "@/lib/i18n/slug";
import { DateCell } from "../hisAI/constants";

// `t` is the useT("crm") function passed in by the calling screen (always the LAST
// argument of the column factories). When a caller does not pass one yet the English
// text is returned, so the table never shows raw keys.
const tr = (t, key, defaultValue, options) =>
  t ? t(key, { defaultValue, ...options }) : defaultValue;

const objectiveLabel = (t, value) => {
  if (!value || typeof value !== "string") return value;
  const slug = keySlug(value);
  const objective = {
    lead_generation: ["outcome_leads", "Lead Generation"],
    outcome_leads: ["outcome_leads", "Lead Generation"],
    traffic: ["outcome_traffic", "Traffic"],
    outcome_traffic: ["outcome_traffic", "Traffic"],
    brand_awareness: ["outcome_awareness", "Brand Awareness"],
    awareness: ["outcome_awareness", "Brand Awareness"],
    outcome_awareness: ["outcome_awareness", "Brand Awareness"],
  }[slug];
  if (objective) {
    return tr(t, `campaignsA.create.objectives.${objective[0]}`, objective[1]);
  }
  const label = value.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  return tr(t, `campaignsB.objective.${slug}`, label);
};

const getCampaignStatusColumn = (
  onStatusChange,
  isStatusUpdating = false,
  t
) => ({
  header: tr(t, "campaignsB.columns.status", "Status"),
  accessor: "status",
  sortable: true,
  render: (row) => {
    const isGoogleAds =
      String(row.platform || row.campaign?.platform || "")
        .trim()
        .toLowerCase() === "googleads";
    const rawStatus = row.status?.toUpperCase();
    const status =
      isGoogleAds && rawStatus === "ENABLED" ? "ACTIVE" : rawStatus;
    const canChangeStatus = status === "ACTIVE" || status === "PAUSED";
    const campaignLabel =
      row.campaignName ||
      row.campaignname ||
      row.name ||
      tr(t, "campaignsB.status.defaultCampaign", "campaign");
    return (
      <button
        type="button"
        role="switch"
        aria-checked={status === "ACTIVE"}
        disabled={isStatusUpdating || !canChangeStatus || !onStatusChange}
        onClick={() => onStatusChange?.(row)}
        aria-label={tr(
          t,
          "campaignsB.status.switchLabel",
          `Active status for ${campaignLabel}`,
          { name: campaignLabel }
        )}
        title={
          status
            ? tr(t, `campaignsB.status.${keySlug(status)}`, status)
            : tr(t, "campaignsB.status.unknown", "Unknown status")
        }
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
          status === "ACTIVE" ? "bg-green-500" : "bg-gray-300"
        }`}
      >
        <span
          aria-hidden="true"
          className={`pointer-events-none block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
            status === "ACTIVE"
              ? "translate-x-5 rtl:-translate-x-5"
              : "translate-x-0"
          }`}
        />
      </button>
    );
  },
});

export const getCampaignsTableColumns = (
  router,
  onStatusChange,
  isStatusUpdating = false,
  t
) => [
  {
    header: tr(t, "campaignsB.columns.campaign", "Campaign"),
    accessor: "campaignName",
    sortable: true,
    render: (row) => <div className="capitalize">{row.campaignName}</div>,
  },

  {
    header: tr(t, "campaignsB.columns.platform", "Platform"),
    accessor: "platform",
    sortable: true,
    render: (row) => <PlatformIcon platform={row.platform} />,
  },
  {
    header: tr(t, "campaignsB.columns.objective", "Objective"),
    accessor: "objective",
    sortable: true,
    render: (row) => objectiveLabel(t, row?.objective) || "-",
  },
  {
    header: "Budget",
    accessor: "dailyBudgetMicro",
    sortable: true,
  },

  {
    header: tr(t, "campaignsB.columns.createdTime", "Created Time"),
    accessor: "created_time",
    sortable: true,
    render: (row) => <DateCell value={row.created_time} />,
  },
  getCampaignStatusColumn(onStatusChange, isStatusUpdating, t),
  {
    header: tr(t, "campaignsB.columns.action", "Action"),
    render: (row) => {
      return (
        <button
          type="button"
          className="text-gray-400 hover:text-gray-500 cursor-pointer"
          aria-label={tr(t, "campaignsB.columns.editCampaign", "Edit campaign")}
          onClick={() => {
            router.push(
              `/crm/dashboard/campaigns/allCampaigns/create?campaignId=${
                row?.providerCampaignId || row?.id
              }&isEdit=true&platform=${encodeURIComponent(
                row.platform || row.campaign?.platform || ""
              )}`
            );
          }}
        >
          <MdEdit className="w-5 h-5" />
        </button>
      );
    },
  },
];

export const getDraftCampaignsTableColumns = (t) => [
  {
    header: tr(t, "campaignsB.columns.campaign", "Campaign"),
    accessor: "entityName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.entityName}</p>,
  },
  {
    header: tr(t, "campaignsB.columns.type", "Type"),
    accessor: "tenantName",
    sortable: true,
    columnSearchable: true,
    render: (row) => <p>{row.tenantName || "-"}</p>,
  },
  {
    header: tr(t, "campaignsB.columns.platforms", "Platforms"),
    accessor: "entityType",
    sortable: true,
    render: (row) => <p className="max-w-87.5 leading-5">{row.entityType}</p>,
  },
  {
    header: tr(t, "campaignsB.columns.adAccount", "AD Account"),
    accessor: "entityType",
    sortable: true,
    render: (row) => <p className="max-w-87.5 leading-5">{row.entityType}</p>,
  },
  {
    header: tr(t, "campaignsB.columns.createdOn", "Created On"),
    accessor: "entityType",
    sortable: true,
    render: (row) => <p className="max-w-87.5 leading-5">{row.entityType}</p>,
  },
  {
    header: tr(t, "campaignsB.columns.lastUpdated", "Last Updated date"),
    accessor: "entityType",
    sortable: true,
    render: (row) => <p className="max-w-87.5 leading-5">{row.entityType}</p>,
  },
  {
    header: tr(t, "campaignsB.columns.actions", "Actions"),
    accessor: "actions",
    render: (row) => (
      <div className="flex gap-2 items-center">
        <Button
          size="icon"
          variant="ghost"
          // onClick={() =>
          //   router.push(`/dashboard/patientMaster/create?id=${row.id}`)
          // }
        >
          <FiEdit className="text-blue-600" />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          // onClick={() => handleDelete(row.id)}
        >
          <RiDeleteBin6Line className="text-red-600" />
        </Button>
      </div>
    ),
  },
];

export const getScheduledCampaignsTableColumns = (
  router,
  onStatusChange,
  isStatusUpdating = false,
  t
) => [
  {
    header: tr(t, "campaignsB.columns.campaign", "Campaign"),
    accessor: "name",
    sortable: true,
    render: (row) => <div className="capitalize">{row.name}</div>,
  },

  {
    header: tr(t, "campaignsB.columns.platform", "Platform"),
    accessor: "platform",
    sortable: true,
    render: (row) => <PlatformIcon platform={row.platform} />,
  },
  {
    header: tr(t, "campaignsB.columns.adAccount", "AD Account"),
    accessor: "adAccountId",
    sortable: true,
  },
  {
    header: tr(t, "campaignsB.columns.scheduledDate", "Scheduled Date"),
    accessor: "startDate",
    sortable: true,
    render: (row) => <DateCell value={row.startDate} />,
  },
  getCampaignStatusColumn(onStatusChange, isStatusUpdating, t),
  {
    header: tr(t, "campaignsB.columns.action", "Action"),
    render: (row) => (
      <button
        type="button"
        className="text-gray-400 hover:text-gray-500 cursor-pointer"
        aria-label={tr(t, "campaignsB.columns.editCampaign", "Edit campaign")}
        onClick={() => {
          router.push(
            `/crm/dashboard/campaigns/allCampaigns/create?campaignId=${
              row?.providerCampaignId || row?.id
            }&isEdit=true&platform=${encodeURIComponent(
              row.platform || row.campaign?.platform || ""
            )}`
          );
        }}
      >
        <MdEdit className="w-5 h-5" />
      </button>
    ),
  },
];

export const getActiveCampaignsTableColumns = (
  router,
  onStatusChange,
  isStatusUpdating = false,
  t
) => [
  {
    header: tr(t, "campaignsB.columns.campaign", "Campaign"),
    accessor: "campaignName",
    sortable: true,
    render: (row) => <div className="capitalize">{row.campaignName}</div>,
  },

  {
    header: tr(t, "campaignsB.columns.platform", "Platform"),
    accessor: "platform",
    sortable: true,
    render: (row) => <PlatformIcon platform={row.platform} />,
  },

  {
    header: "Objective",
    accessor: "leads",
    sortable: true,
    render: (row) => objectiveLabel(t, row?.leads) || "-",
  },
  {
    header: "Start Date & Time",
    accessor: "startTime",
    sortable: true,
  },

  getCampaignStatusColumn(onStatusChange, isStatusUpdating, t),
  {
    header: tr(t, "campaignsB.columns.action", "Action"),

    render: (row) => {
      return (
        <button
          type="button"
          className="text-gray-400 hover:text-gray-500 cursor-pointer"
          aria-label={tr(t, "campaignsB.columns.editCampaign", "Edit campaign")}
          onClick={() => {
            const params = new URLSearchParams({
              campaignId: row?.campaign?.providerCampaignId || "",
              isEdit: "true",
              platform: row?.platform || row?.campaign?.platform || "",
            });

            router.push(
              `/crm/dashboard/campaigns/allCampaigns/create?${params.toString()}`
            );
          }}
        >
          <MdEdit className="w-5 h-5" />
        </button>
      );
    },
  },
];

const bidStrategyLabel = (t, value) =>
  value ? tr(t, `campaignsB.bidStrategy.${keySlug(value)}`, value) : value;

export const getCompletedCampaignsTableColumns = (t) => [
  {
    header: tr(t, "campaignsB.columns.campaign", "Campaign"),
    accessor: "campaignname",
    sortable: true,
  },

  {
    header: tr(t, "campaignsB.columns.platform", "Platform"),
    accessor: "platform",
    sortable: true,
    render: (row) => <PlatformIcon platform={row.platform} />,
  },

  {
    header: tr(t, "campaignsB.columns.dailyBudget", "Daily Budget"),
    accessor: "dailyBudgetMicro",
    sortable: true,
  },

  // {
  //   header: "Status",
  //   accessor: "status",
  //   sortable: true,
  // },
  {
    header: tr(t, "campaignsB.columns.startDate", "Start Date"),
    accessor: "startTime",
    sortable: true,
  },
  {
    header: tr(t, "campaignsB.columns.endDate", "End Date"),
    accessor: "endTime",
    sortable: true,
  },
  {
    header: "Status",
    accessor: "status",
    render: (row) => <span>{bidStrategyLabel(t, row.status) || "--"}</span>,
  },
];
