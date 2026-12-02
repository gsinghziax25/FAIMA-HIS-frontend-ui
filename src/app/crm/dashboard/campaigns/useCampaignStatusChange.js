"use client";

import { useRef, useState } from "react";
import {
  useBulkCampaignStatusMutation,
  useUpdateBulkStatusSnapchatMutation,
  useUpdateGoogleAdsStatusMutation,
} from "@/features/api/leadApi";
import { confirmAction, showError, showSuccess } from "@/utils/alertServices";
import { useT } from "@/lib/i18n/useT";

export const useCampaignStatusChange = ({
  entityId,
  modifiedByUserId,
  getCampaignId,
  getConnectionId,
  getPlatform = (campaign) => campaign.platform || campaign.campaign?.platform,
}) => {
  const t = useT("crm");
  const [bulkCampaignStatus] = useBulkCampaignStatusMutation();
  const [updateBulkStatusSnapchat] = useUpdateBulkStatusSnapchatMutation();
  const [updateGoogleAdsStatus] = useUpdateGoogleAdsStatusMutation();
  const statusChangePending = useRef(false);
  const [isStatusUpdating, setIsStatusUpdating] = useState(false);

  const handleStatusChange = async (campaign) => {
    if (statusChangePending.current) return;
    const platform = String(getPlatform(campaign) || "")
      .trim()
      .toLowerCase();
    const isGoogleAds = platform === "googleads";
    const rawStatus = campaign.status?.toUpperCase();
    const currentStatus =
      isGoogleAds && rawStatus === "ENABLED" ? "ACTIVE" : rawStatus;
    if (currentStatus !== "ACTIVE" && currentStatus !== "PAUSED") return;
    const isSnapchat = platform === "snapchat";
    const campaignId = isSnapchat
      ? campaign.campaignId ||
        campaign.campaign?.campaignId ||
        campaign.campaign?.id ||
        campaign.id ||
        getCampaignId(campaign)
      : getCampaignId(campaign);
    const connectionId = getConnectionId(campaign);
    const validId = isSnapchat
      ? /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
          String(campaignId)
        )
      : /^\d+$/.test(String(campaignId));
    if (!campaignId || !validId) {
      showError(t("campaignsC.statusChange.missingCampaignId"));
      return;
    }
    if (!connectionId || !entityId || !modifiedByUserId) {
      showError(t("campaignsC.statusChange.missingDetails"));
      return;
    }

    const status = currentStatus === "ACTIVE" ? "PAUSED" : "ACTIVE";
    statusChangePending.current = true;
    setIsStatusUpdating(true);
    try {
      const result = await confirmAction({
        titleKey: t("campaignsC.statusChange.confirmTitle"),
        textKey:
          status === "PAUSED"
            ? t("campaignsC.statusChange.confirmPause")
            : t("campaignsC.statusChange.confirmActivate"),
      });
      if (!result.isConfirmed) return;

      const response = isGoogleAds
        ? await updateGoogleAdsStatus({
            campaignId,
            connectionId,
            entityId,
            status: status === "ACTIVE" ? "ACTIVE" : "PAUSED",
            modifiedBy: modifiedByUserId,
          }).unwrap()
        : isSnapchat
        ? await updateBulkStatusSnapchat({
            connectionId,
            entityId,
            campaignIds: [campaign?.providerCampaignId],
            status: status === "PAUSED" ? "Paused" : "Active",
            modifiedByUserId,
          }).unwrap()
        : await bulkCampaignStatus({
            campaignId,
            connectionId,
            entityId,
            status,
            modifiedByUserId,
          }).unwrap();
      if (response?.success === false) throw new Error(response.message);
      showSuccess(
        status === "PAUSED"
          ? t("campaignsC.statusChange.paused")
          : t("campaignsC.statusChange.activated")
      );
    } catch {
      showError(t("campaignsC.statusChange.updateError"));
    } finally {
      statusChangePending.current = false;
      setIsStatusUpdating(false);
    }
  };

  return { handleStatusChange, isStatusUpdating };
};
