"use client";

import { Button } from "@/components/ui/button";
import { FiPlus, FiGrid, FiRefreshCw } from "react-icons/fi";
import DataTable from "@/components/reuseableComponents/DataTable";
import { useRouter } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import { getCampaignsTableColumns } from "../constants";
import { UtcToLocal } from "@/components/helper/UtcToLocalConverter";
import { useAllPlatformsCampaignsListQuery } from "@/features/api/leadApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import Select from "@/components/ui/Select";
import { useCampaignStatusChange } from "../useCampaignStatusChange";
import { Loader2 } from "lucide-react";
import { useCampaignPlatforms } from "@/hooks/useCampaignPlatforms";
import { useT } from "@/lib/i18n/useT";

const CampaignsList = () => {
  const t = useT("crm");
  const router = useRouter();
  const [isNavigating, setIsNavigating] = useState(false);
  const searchPlaceholder = t("campaignsB.list.searchPlaceholder");
  const setTableContainer = useCallback(
    (node: HTMLDivElement | null) => {
      const input = node?.querySelector<HTMLInputElement>("input");
      if (input) {
        input.id = "all-campaign-search";
        input.placeholder = searchPlaceholder;
      }
    },
    [searchPlaceholder]
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [platform, setPlatform] = useState("all");
  const isAllPlatforms = platform === "all";
  const [allPageNumber, setAllPageNumber] = useState(1);
  const [status, setStatus] = useState("active");
  const authContext = getAuthContext();
  const { user } = useAuth();
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const [limit, setLimit] = useState(10);

  const { platformOptions, isLoadingPlatforms, getPlatformConnectionId } =
    useCampaignPlatforms({ entityId, includeAll: true });

  const { handleStatusChange, isStatusUpdating } = useCampaignStatusChange({
    entityId,
    getPlatform: (campaign) =>
      campaign.platform || campaign.campaign?.platform || platform,
    modifiedByUserId: authContext?.userId || user?.userData?.user?.id,
    getCampaignId: (campaign) =>
      campaign.providerCampaignId ||
      campaign.campaign?.providerCampaignId ||
      campaign.id,
    getConnectionId: (campaign) => {
      return (
        campaign.connectionId ||
        campaign.campaign?.connectionId ||
        getPlatformConnectionId(
          isAllPlatforms
            ? campaign.platform || campaign.campaign?.platform
            : platform
        )
      );
    },
  });
  const columns = getCampaignsTableColumns(
    router,
    handleStatusChange,
    isStatusUpdating,
    t
  );

  const {
    currentData: allCampaignsList,
    isFetching: isAllCampaignsLoading,
    isError: isAllError,
    refetch: refetchAll,
  } = useAllPlatformsCampaignsListQuery(
    {
      entityId,
      platform,
      status,
      state: "all",
      params: {
        searchTerm: searchTerm.trim(),
        pageNumber: allPageNumber,
        pageSize: limit,
      },
    },
    { skip: !entityId }
  );

  const campaignsList = allCampaignsList;
  const isCampaignsLoading = isAllCampaignsLoading;
  const isError = isAllError;
  const refetch = refetchAll;

  const tableData = useMemo(() => {
    const rows =
      campaignsList?.data?.campaigns ??
      campaignsList?.data?.data ??
      (Array.isArray(campaignsList?.data) ? campaignsList.data : []);

    return rows.map((item) => {
      return {
        ...item,
        campaignName: item.campaignName ?? item.name ?? item.campaign?.name,
        objective: item.objective ?? item.campaign?.objective,
        status: item.status ?? item.campaign?.status,
        updated_time: item.updated_time ?? item.updatedTime,
        dailyBudgetMicro: item?.dailyBudgetMicro || "--",
        created_time: UtcToLocal(
          item.createdTime ??
            item.created_time ??
            (item.createdAt || item?.createdOn)
        ),
        platform: item.platform ?? item.campaign?.platform,
      };
    });
  }, [campaignsList]);

  //pagination
  const totalRecords: number | undefined =
    campaignsList?.data?.totalRecords ??
    campaignsList?.totalRecords ??
    campaignsList?.data?.total ??
    campaignsList?.data?.totalCount ??
    campaignsList?.data?.summary?.total_count ??
    campaignsList?.total;

  const totalPages =
    typeof totalRecords === "number" && totalRecords > 0
      ? Math.ceil(totalRecords / limit)
      : undefined;

  const hasNext =
    campaignsList?.data?.hasNextPage ??
    campaignsList?.hasNextPage ??
    allPageNumber < (totalPages ?? 1);

  const currentPage = allPageNumber;
  const maxReachablePage = totalPages ?? currentPage + (hasNext ? 1 : 0);

  const pageButtonCount = totalPages
    ? totalPages
    : Math.max(maxReachablePage, currentPage);

  const visiblePageCount = Math.min(3, pageButtonCount);
  const firstVisiblePage = Math.max(
    1,
    Math.min(currentPage - 1, pageButtonCount - visiblePageCount + 1)
  );
  const pageNumbers = Array.from(
    { length: visiblePageCount },
    (_, i) => firstVisiblePage + i
  );
  const hasEarlierPages = firstVisiblePage > 1;
  const hasLaterPages =
    firstVisiblePage + visiblePageCount - 1 < pageButtonCount;

  const goToPage = (page: number) => {
    if (page === currentPage || isCampaignsLoading) return;

    setAllPageNumber(page);
  };
  //pagination
  return (
    <div className="w-full bg-white p-4 md:p-6">
      <div className="flex flex-col gap-4  pb-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-light)] text-[var(--primary2)]"
            aria-hidden="true"
          >
            <FiGrid className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#162d43] md:text-2xl">
              {t("campaignsB.list.title")}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {t("campaignsB.list.subtitle")}
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="danger"
            disabled={isNavigating}
            onClick={() => {
              setIsNavigating(true);
              router.push(`/crm/dashboard/campaigns/allCampaigns/create`);
            }}
          >
            {isNavigating ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                {t("common.loading")}
              </>
            ) : (
              <>
                <FiPlus className="w-5 h-5" />
                {t("campaignsB.list.create")}
              </>
            )}
          </Button>
          <Button variant="outline" onClick={() => window.location.reload()}>
            <FiRefreshCw className="w-5 h-5" />
            {t("campaignsB.list.refresh")}
          </Button>
        </div>
      </div>
      <div className="relative mt-6 grid grid-cols-1 rounded-xl border border-slate-200 bg-white">
        <label
          htmlFor="all-campaign-search"
          className="absolute start-4 top-4 z-10 text-sm font-medium text-slate-600 md:start-6"
        >
          {t("common.search")}
        </label>
        <div className="absolute start-4 end-4 top-[100px] z-10 flex flex-col gap-4 sm:flex-row sm:justify-end xl:start-auto xl:top-4 md:end-6">
          <div className="w-full sm:w-48">
            <label className="mb-1.5 block text-sm font-medium text-slate-600">
              {t("campaignsB.list.platform")}
            </label>

            <Select
              options={platformOptions}
              loading={isLoadingPlatforms}
              value={platform}
              onChange={(val: string) => {
                setPlatform(val);
                setAllPageNumber(1);
              }}
              placeholder={t("campaignsB.list.platformPlaceholder")}
              onSearchChange={undefined}
              isLoading={undefined}
              isMulti={undefined}
              loadOptions={undefined}
              label={undefined}
              name={undefined}
              register={undefined}
              error={undefined}
            />
          </div>

          <div className="w-full sm:w-48">
            <label className="mb-1.5 block text-sm font-medium text-slate-600">
              {t("settingsC.shared.status")}
            </label>
            <Select
              options={[
                { label: t("settingsC.shared.active"), value: "active" },
                { label: t("settingsC.shared.inactive"), value: "paused" },
              ]}
              value={status}
              onChange={(val: string) => {
                setStatus(val);
                setAllPageNumber(1);
              }}
              placeholder={t("settingsC.shared.status")}
              loading={false}
              onSearchChange={undefined}
              isLoading={undefined}
              isMulti={undefined}
              loadOptions={undefined}
              label={undefined}
              name={undefined}
              register={undefined}
              error={undefined}
            />
          </div>
        </div>
        <div
          ref={setTableContainer}
          className="min-w-0 [&>div]:shadow-none [&_td]:!py-4 [&>div>div:first-child]:!m-0 [&>div>div:first-child]:!px-4 [&>div>div:first-child]:!pt-10 [&>div>div:first-child]:!pb-52 sm:[&>div>div:first-child]:!pb-28 xl:[&>div>div:first-child]:!pb-4 xl:[&>div>div:first-child]:!pe-[32rem] md:[&>div>div:first-child]:!ps-6 [&>div>div:first-child>div:first-child]:!w-full [&>div>div:first-child>div:first-child]:!p-0 sm:[&>div>div:first-child>div:first-child]:!max-w-80 [&>div>div:first-child_input]:!h-[42px] [&>div>div:first-child_input]:!w-full"
        >
          <DataTable
            columns={columns}
            data={tableData}
            paginatedData={tableData}
            loading={isCampaignsLoading}
            cardShow={false}
            pageName={t("campaignsB.list.title")}
            pagination={false}
            showSearchAndFilter={false}
            showGlobalSearch={true}
            onSearchChange={(value: string) => {
              setSearchTerm(value);
              setAllPageNumber(1);
            }}
          />
        </div>
        {isError && (
          <div className="p-6" role="alert">
            <p className="text-red-500">{t("campaignsB.list.loadError")}</p>
            <Button variant="outline" onClick={() => refetch()}>
              {t("campaignsB.list.retry")}
            </Button>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-6 py-4">
          <label className="flex items-center gap-2 text-sm text-gray-600">
            {t("campaignsB.list.perRequest")}
            <select
              value={limit}
              disabled={isCampaignsLoading}
              className="rounded border border-gray-300 p-2"
              onChange={(event) => {
                setLimit(Number(event.target.value));
                setAllPageNumber(1);
              }}
            >
              {[10, 25, 50, 100].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            {totalRecords !== undefined && (
              <span className="text-sm text-gray-500">
                {t("campaignsB.list.records", { count: totalRecords })}
                {totalPages
                  ? ` • ${t("campaignsB.list.pageOf", {
                      current: currentPage,
                      total: totalPages,
                    })}`
                  : ""}
              </span>
            )}

            <Button
              variant="outline"
              disabled={isCampaignsLoading || currentPage === 1}
              onClick={() => goToPage(currentPage - 1)}
            >
              {t("common.previous")}
            </Button>

            <div className="flex items-center gap-1">
              {hasEarlierPages && (
                <span
                  className="px-2 text-gray-500"
                  aria-label={t("campaignsB.list.earlierPages")}
                >
                  …
                </span>
              )}
              {pageNumbers.map((page) => {
                const isCurrent = page === currentPage;
                const isReachable = page <= maxReachablePage;
                return (
                  <button
                    key={page}
                    type="button"
                    aria-label={t("campaignsB.list.pageAria", { page })}
                    aria-current={isCurrent ? "page" : undefined}
                    disabled={
                      isCampaignsLoading || (!isReachable && !isCurrent)
                    }
                    onClick={() => goToPage(page)}
                    title={
                      !isReachable && !isCurrent
                        ? t("campaignsB.list.pageLocked")
                        : undefined
                    }
                    className={`h-8 min-w-8 rounded px-2 text-sm font-medium transition-colors ${
                      isCurrent
                        ? "bg-red-500 text-white"
                        : isReachable
                        ? "border border-gray-300 text-gray-700 hover:bg-gray-100"
                        : "border border-gray-200 text-gray-300 cursor-not-allowed"
                    }`}
                  >
                    {page}
                  </button>
                );
              })}
              {hasLaterPages && (
                <span
                  className="px-2 text-gray-500"
                  aria-label={t("campaignsB.list.morePages")}
                >
                  …
                </span>
              )}
            </div>

            <Button
              variant="outline"
              disabled={isCampaignsLoading || isError || !hasNext}
              onClick={() => goToPage(currentPage + 1)}
            >
              {t("common.next")}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignsList;
