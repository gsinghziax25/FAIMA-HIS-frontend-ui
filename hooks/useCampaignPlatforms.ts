"use client";

import { useCallback, useMemo } from "react";
import { useActiveConnectedAccountsQuery } from "@/features/api/leadApi";
import { PLATFORMS } from "@/src/app/crm/dashboard/campaigns/allCampaigns/constants";

export const normalizeCampaignPlatform = (value: unknown) => {
  const platform = String(value || "")
    .trim()
    .toLowerCase();
  return platform === "instagramads" ? "instagram" : platform;
};
const platformName = (entry: any) =>
  typeof entry === "string"
    ? entry
    : entry?.platform ||
      entry?.provider ||
      entry?.platformName ||
      entry?.accountType;

export function useCampaignPlatforms({
  entityId,
  includeAll = false,
}: {
  entityId?: string;
  includeAll?: boolean;
}) {
  const {
    currentData,
    isFetching: isLoadingPlatforms,
    isError,
    refetch,
  } = useActiveConnectedAccountsQuery({ entityId }, { skip: !entityId });

  const connectedPlatforms = useMemo(() => {
    const data = currentData?.data ?? currentData;
    const accounts = Array.isArray(data)
      ? data
      : data?.connectedAccounts || data?.accounts || [];
    if (!Array.isArray(accounts)) return [];
    return accounts
      .filter(
        (account: any) =>
          String(account?.isActive).toLowerCase() !== "false" &&
          String(account?.isConnect).toLowerCase() !== "false"
      )
      .flatMap((account: any) =>
        (Array.isArray(account?.platforms) ? account.platforms : [account])
          .filter(
            (entry: any) =>
              String(entry?.isActive).toLowerCase() !== "false" &&
              String(entry?.isConnect).toLowerCase() !== "false"
          )
          .map((entry: any) => ({
            ...(typeof entry === "string" ? { platform: entry } : entry),
            connectionId:
              entry?.connectionId ||
              entry?.socialConnectionId ||
              account?.connectionId ||
              account?.socialConnectionId,
            adAccountId: entry?.adAccountId || account?.adAccountId,
            accountName: entry?.accountName || account?.accountName,
            needsReconnect:
              String(entry?.isExpired ?? account?.isExpired).toLowerCase() ===
              "true",
          }))
      );
  }, [currentData]);

  const platformOptions = useMemo(() => {
    const unique = new Map<
      string,
      { label: string; value: string; needsReconnect?: boolean }
    >();
    connectedPlatforms.forEach((entry: any) => {
      const option = PLATFORMS.find(
        (candidate) =>
          candidate.value.toLowerCase() ===
          String(platformName(entry)).trim().toLowerCase()
      );
      if (option)
        unique.set(option.value, {
          ...option,
          needsReconnect: entry.needsReconnect,
        });
    });
    return [
      ...(includeAll ? [{ label: "All", value: "all" }] : []),
      ...unique.values(),
    ];
  }, [connectedPlatforms, includeAll]);

  const getPlatformConnectionId = useCallback(
    (value: unknown) => {
      const normalized = normalizeCampaignPlatform(value);
      const exact = connectedPlatforms.find(
        (entry: any) =>
          String(platformName(entry)).toLowerCase() ===
          String(value).toLowerCase()
      );
      const account =
        exact ||
        connectedPlatforms.find(
          (entry: any) =>
            normalizeCampaignPlatform(platformName(entry)) === normalized
        );
      return account?.connectionId || undefined;
    },
    [connectedPlatforms]
  );

  return {
    platformOptions,
    connectedPlatforms,
    isLoadingPlatforms,
    isError,
    refetch,
    getPlatformConnectionId,
  };
}
