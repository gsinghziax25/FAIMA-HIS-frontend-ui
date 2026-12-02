"use client";

import { useCampaignStatusChange } from "../useCampaignStatusChange";

import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/useT";
import { FiPlus, FiActivity } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { useAllPlatformsCampaignsListQuery } from "@/features/api/leadApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { useCampaignPlatforms } from "@/hooks/useCampaignPlatforms";
import Select from "@/components/ui/Select";
import { getActiveCampaignsTableColumns } from "../constants";
import { useDataTablePagination } from "@/hooks/useDataTablePagination";

const ActiveCampaignList = () => {
  const router = useRouter();
  const t = useT("crm");
  const { user } = useAuth();
  const authContext = getAuthContext();
  const [platform, setPlatform] = useState("all");

  const {
    searchPagination,
    setSearchPagination,
    handleSearchChange,
    getPaginationProps,
  } = useDataTablePagination();

  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const { platformOptions, isLoadingPlatforms, getPlatformConnectionId } =
    useCampaignPlatforms({ entityId, includeAll: true });
  const connectionId = getPlatformConnectionId(platform);
  const { handleStatusChange, isStatusUpdating } = useCampaignStatusChange({
    entityId,
    modifiedByUserId: authContext?.userId || user?.userData?.user?.id,
    getCampaignId: (campaign) =>
      campaign.campaign?.providerCampaignId || campaign.providerCampaignId,
    getConnectionId: (campaign) =>
      campaign.connectionId ||
      campaign.campaign?.connectionId ||
      (platform === "all"
        ? getPlatformConnectionId(
            campaign.platform || campaign.campaign?.platform
          )
        : connectionId),
  });
  const columns = getActiveCampaignsTableColumns(
    router,
    handleStatusChange,
    isStatusUpdating,
    t
  );
  const setTableContainer = useCallback(
    (node: HTMLDivElement | null) => {
      const input = node?.querySelector<HTMLInputElement>("input");
      if (input) {
        input.id = "active-campaign-search";
        input.placeholder = t("campaignsC.common.searchPlaceholder");
      }
    },
    [t]
  );
  const {
    currentData: activeCampaignsList,
    isFetching: isActiveCampaignsLoading,
    isError: isActiveCampaignsError,
  } = useAllPlatformsCampaignsListQuery(
    {
      entityId,
      platform,
      state: "active",
      params: searchPagination,
    },
    {
      refetchOnMountOrArgChange: true,
      skip: !entityId,
    }
  );

  const tableData = useMemo(() => {
    const campaigns =
      activeCampaignsList?.data?.campaigns ??
      activeCampaignsList?.data?.data ??
      (Array.isArray(activeCampaignsList?.data)
        ? activeCampaignsList.data
        : []);
    return Array.isArray(campaigns)
      ? campaigns.map((item) => ({
          ...item,
          campaignName: item.campaignName ?? item.name ?? item.campaign?.name,
          platform:
            item.platform ??
            item.campaign?.platform ??
            (platform === "all" ? "" : platform),
          leads: item.objective ?? item.campaign?.objective ?? "--",
          status: item.status ?? item.campaign?.status ?? "--",
        }))
      : [];
  }, [activeCampaignsList, platform]);

  return (
    <div className="w-full bg-white p-4 md:p-6">
      <div className="flex flex-col gap-4 pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary2)]"
            aria-hidden="true"
          >
            <FiActivity className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#162d43] md:text-2xl">
              {t("campaignsC.active.title")}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {t("campaignsC.active.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="danger"
            onClick={() =>
              router.push(`/crm/dashboard/campaigns/allCampaigns/create`)
            }
          >
            <FiPlus className="w-5 h-5" />{" "}
            {t("campaignsC.common.createCampaign")}
          </Button>
        </div>
      </div>
      <div className="relative mt-6 rounded-xl border border-slate-200 bg-white">
        <label
          htmlFor="active-campaign-search"
          className="absolute start-4 top-4 z-10 text-sm font-medium text-slate-600 md:start-6"
        >
          {t("common.search")}
        </label>
        <div className="absolute start-4 end-4 top-[100px] z-10 sm:start-auto sm:top-4 sm:w-48 md:end-6">
          <label className="mb-1.5 block text-sm font-medium text-slate-600">
            {t("campaignsC.common.platform")}
          </label>
          <Select
            options={platformOptions}
            loading={isLoadingPlatforms}
            value={platform}
            onChange={(val: string) => {
              setPlatform(val);
              setSearchPagination((previous) => ({
                ...previous,
                pageNumber: 1,
              }));
            }}
            placeholder={t("campaignsC.common.selectPlatform")}
          />
        </div>
        <div
          ref={setTableContainer}
          className="min-w-0 [&>div]:shadow-none [&_td]:py-4 [&>div>div:first-child]:!m-0 [&>div>div:first-child]:!px-4 [&>div>div:first-child]:!pt-10 [&>div>div:first-child]:!pb-28 sm:[&>div>div:first-child]:!pb-4 sm:[&>div>div:first-child]:!pe-60 md:[&>div>div:first-child]:!ps-6 [&>div>div:first-child>div:first-child]:!w-full [&>div>div:first-child>div:first-child]:!p-0 sm:[&>div>div:first-child>div:first-child]:!max-w-80 [&>div>div:first-child_input]:!h-[42px] [&>div>div:first-child_input]:!w-full"
        >
          <DataTable
            columns={columns}
            data={tableData}
            loading={isActiveCampaignsLoading}
            cardShow={true}
            pageName={t("campaignsC.active.title")}
            onSearchChange={handleSearchChange}
            showSearchAndFilter={false}
            showGlobalSearch={true}
            pagination={getPaginationProps({
              totalRecords:
                activeCampaignsList?.data?.totalRecords ??
                activeCampaignsList?.totalRecords ??
                0,
              totalPages:
                activeCampaignsList?.data?.totalPages ??
                activeCampaignsList?.totalPages,
            })}
          />
        </div>
        {isActiveCampaignsError && (
          <p className="p-6 text-red-500" role="alert">
            {t("campaignsC.active.loadError")}
          </p>
        )}
      </div>
    </div>
  );
};

export default ActiveCampaignList;
