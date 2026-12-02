"use client";

import CampaignDetailsLoader from "../CampaignDetailsLoader";
import React, { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useCreateCampaignAdsMutation,
  useSnapchatCampaignAdsMutation,
  useUpdateAdsCampaignMutation,
  useSnapchatCampaignDetailsQuery,
  useUpdateSnapchatAdsMutation,
} from "@/features/api/leadApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import {
  getCampaignWizardContext,
  setCampaignWizardContext,
} from "@/utils/campaignWizardContext";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import { InfoTooltip } from "../../constants";

interface AdFormState {
  adName: string;
  adStatus: string;
  properties: string;
}

export default function CreateTheAdStep4() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const authContext = getAuthContext();
  const wizardContext = getCampaignWizardContext();
  const platform = searchParams.get("platform") || wizardContext.platform;
  const isSnapchat = platform?.toLowerCase() === "snapchat";
  const isEditParam = searchParams.get("IsEdit") || searchParams.get("isEdit");
  const isEdit =
    isEditParam !== null
      ? isEditParam === "true"
      : Boolean(wizardContext.isEdit);
  const editCampaignId =
    searchParams.get("campaignId") ||
    searchParams.get("id") ||
    wizardContext.campaignId;
  const campaignId = editCampaignId;
  const activeConnectionId =
    searchParams.get("connectionId") || wizardContext.activeConnectionId;
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const snapchatCampaignDetails = useSnapchatCampaignDetailsQuery(
    { campaignId: editCampaignId, entityId, connectionId: activeConnectionId },
    {
      skip:
        !isEdit ||
        !isSnapchat ||
        !editCampaignId ||
        !entityId ||
        !activeConnectionId,
      refetchOnMountOrArgChange: true,
    }
  );
  const detailRecords = isSnapchat
    ? snapchatCampaignDetails.currentData?.data?.ads
    : wizardContext.campaignDetails?.ads;
  const shouldUpdate =
    isEdit && Array.isArray(detailRecords) && detailRecords.length > 0;
  const existingAd = isEdit ? detailRecords?.[0] : null;
  const isDraft = wizardContext.isDraft;
  const [createAdCreative, { isLoading: isCreatingCreative }] =
    useCreateCampaignAdsMutation();
  const [updateAdsCampaign, { isLoading: isUpdatingAd }] =
    useUpdateAdsCampaignMutation();
  const [createSnapchatAdCreative, { isLoading: isCreatingSnapchatAd }] =
    useSnapchatCampaignAdsMutation();

  const [updateSnapchatAds, { isLoading: isUpdatingSnapchatAd }] =
    useUpdateSnapchatAdsMutation();
  const isSaving =
    isCreatingCreative ||
    isUpdatingAd ||
    isCreatingSnapchatAd ||
    isUpdatingSnapchatAd;

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [form, setForm] = useState<AdFormState>({
    adName: wizardContext.adDraft?.adName || existingAd?.name || "",
    properties:
      wizardContext.adDraft?.properties ?? existingAd?.properties ?? "",
    adStatus:
      (wizardContext.deliveryStatus || existingAd?.status)?.toUpperCase() ===
      "ACTIVE"
        ? "ACTIVE"
        : "PAUSED",
  });

  const savedForm = useRef<AdFormState | null>(
    existingAd || wizardContext.adDraft ? form : null
  );
  useEffect(() => {
    if (!isSnapchat || !isEdit || !existingAd) return;
    const values = {
      adName: existingAd.name || "",
      adStatus: existingAd.status?.toUpperCase() || "PAUSED",
      properties:
        typeof existingAd.properties === "string" ? existingAd.properties : "",
    };
    setForm(values);
    savedForm.current = values;
    setCampaignWizardContext({
      adId: existingAd.id,
      adSetId: existingAd.ad_squad_id || wizardContext.adSetId,
      creativeId: existingAd.creative_id || wizardContext.creativeId,
    });
  }, [
    isSnapchat,
    isEdit,
    existingAd,
    wizardContext.adSetId,
    wizardContext.creativeId,
  ]);

  const handleCreateAd = async () => {
    if (isSaving || showSuccessModal) return;
    if (
      isSnapchat &&
      isEdit &&
      (snapchatCampaignDetails.isFetching ||
        snapchatCampaignDetails.isError ||
        !existingAd?.id)
    ) {
      return setSubmitError(
        "Snapchat ad details are unavailable. Please wait or reload the campaign."
      );
    }
    if (isEdit && !Array.isArray(detailRecords)) {
      setSubmitError(
        "Campaign details are unavailable. Please reopen the campaign."
      );
      return;
    }
    if (
      !isSnapchat &&
      savedForm.current &&
      JSON.stringify(form) === JSON.stringify(savedForm.current)
    ) {
      router.push("/crm/dashboard/campaigns/allCampaigns");
      return;
    }
    setSubmitError("");
    if (!form.adName.trim()) {
      setSubmitError("Please enter an ad name.");
      return;
    }
    if (!["ACTIVE", "PAUSED"].includes(form.adStatus)) {
      return setSubmitError("Please select a valid ad status.");
    }
    try {
      const payload = {
        connectionId: activeConnectionId || "",
        tenantId: authContext?.tenantId || user?.userData?.tenantId || "",
        entityId:
          authContext?.entityId ||
          user?.userData?.user?.entityId ||
          user?.userData?.entityId ||
          "",
        createdByUserId:
          authContext?.userId ||
          user?.userData?.user?.id ||
          user?.userData?.id ||
          "",
        name: form.adName.trim(),
        adAccountId: (wizardContext.adAccountId || "").replace(/^act_/, "act_"),
        ...(isSnapchat
          ? {
              adSquadId: wizardContext.adSetId || "",
              type: "LEAD_GENERATION" || "",
              properties: form.properties,
            }
          : {
              platform: wizardContext.platform || "string",
              adSetId: wizardContext.adSetId || "",
            }),
        creativeId: wizardContext.creativeId || "",
        status: form.adStatus,
      };

      if (
        isSnapchat &&
        !isEdit &&
        (!payload.connectionId ||
          !payload.tenantId ||
          !payload.entityId ||
          !payload.createdByUserId ||
          !payload.adSquadId ||
          !payload.creativeId ||
          !payload.adAccountId ||
          !payload.type)
      ) {
        setSubmitError(
          "Campaign or creative details are missing. Please complete the previous steps."
        );
        return;
      }

      const adsId = existingAd?.id || wizardContext.adId;
      const entityId =
        authContext?.entityId ||
        user?.userData?.user?.entityId ||
        user?.userData?.entityId;
      if (shouldUpdate && (!adsId || !payload.connectionId || !entityId)) {
        setSubmitError(
          "Ad, connection or entity ID is missing. Please reopen the campaign."
        );
        return;
      }
      const modifiedByUserId =
        authContext?.userId || user?.userData?.user?.id || user?.userData?.id;
      if (isSnapchat && isEdit && !modifiedByUserId) {
        return setSubmitError("User ID is missing. Please sign in again.");
      }
      const response =
        isSnapchat && isEdit
          ? await updateSnapchatAds({
              connectionId: activeConnectionId,
              entityId,
              adId: adsId,
              name: form.adName.trim(),
              status: form.adStatus,
              modifiedByUserId,
            }).unwrap()
          : isSnapchat
          ? await createSnapchatAdCreative(payload).unwrap()
          : shouldUpdate
          ? await updateAdsCampaign({
              adsId,
              connectionId: payload.connectionId,
              entityId,
              name: form.adName.trim(),
              status: form.adStatus,
              modifiedByUserId:
                authContext?.userId ||
                user?.userData?.user?.id ||
                user?.userData?.id,
            }).unwrap()
          : await createAdCreative(payload).unwrap();
      if (isSnapchat && response?.success === false) {
        throw new Error(response.message || "Failed to save the Snapchat ad.");
      }
      const data = response?.data ?? response;
      savedForm.current = form;
      setCampaignWizardContext({
        adId: shouldUpdate
          ? adsId
          : data?.adId ||
            data?.id ||
            data?.ads?.[0]?.ad?.id ||
            response?.adId ||
            response?.id,
        adDraft: form,
      });

      setShowSuccessModal(true);
      setTimeout(() => {
        router.push("/crm/dashboard/campaigns/allCampaigns");
      }, 2000);
    } catch (error: any) {
      console.error("Error creating ad:", error);
      setSubmitError(
        error?.data?.message ||
          error?.message ||
          error?.data?.detail ||
          "Failed to save ad. Please try again."
      );
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (
      name === "adName" &&
      submitError === "Please enter an ad name." &&
      value.trim()
    ) {
      setSubmitError("");
    }
  };
  if (isEdit && isSnapchat && snapchatCampaignDetails.isFetching) {
    return <CampaignDetailsLoader />;
  }

  return (
    <>
      {/* Main Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 max-w-full">
        <div className="p-6 space-y-6">
          {/* Locked context fields */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Campaign ID
                <InfoTooltip text="he unique ID of the selected campaign." />
              </label>
              <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 select-all h-[42px] flex items-center">
                {campaignId}
              </div>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                {isSnapchat ? "Ad squad ID" : "Ad set ID"}{" "}
                <InfoTooltip
                  text={`The unique ID of the ${
                    isSnapchat ? "Ad Squad" : "Ad Set"
                  } created in Step 2`}
                />
              </label>
              <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 select-all h-[42px] flex items-center">
                {wizardContext.adSetId || "Not set"}
              </div>
              <p className="text-xs text-gray-500 mt-1">Created in step 2.</p>
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Creative ID
                <InfoTooltip text="The unique ID of the ad creative associated with this campaign." />
              </label>
              <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 select-all h-[42px] flex items-center">
                {wizardContext.creativeId || "Not set"}
              </div>
              <p className="text-xs text-gray-500 mt-1">Created in step 3.</p>
            </div>
          </div>

          {/* Ad Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Ad name
                <InfoTooltip text="Enter a name to easily identify and manage the ad." />
              </label>

              <Input
                placeholder="e.g., Cardiology Consultation - Lead Ad"
                type="text"
                name="adName"
                value={form.adName}
                disabled={
                  !isSnapchat &&
                  shouldUpdate &&
                  String(
                    existingAd?.status || wizardContext.deliveryStatus || ""
                  ).toUpperCase() === "ACTIVE"
                }
                onChange={handleChange}
                className="
    disabled:bg-white
    disabled:text-slate-500
    disabled:cursor-not-allowed
    disabled:opacity-100
  "
              />
              {submitError && (
                <p className="mt-1 text-xs text-red-500">{submitError}</p>
              )}
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Ad status
                <InfoTooltip text="Select the current status of the ad, such as Active or Paused." />
              </label>

              <Select
                options={[
                  { label: "PAUSED", value: "PAUSED" },
                  { label: "ACTIVE", value: "ACTIVE" },
                ]}
                name="adStatus"
                value={form.adStatus}
                disabled={!(isSnapchat && isEdit)}
                onChange={(value: string) => {
                  setForm((prev) => ({ ...prev, adStatus: value }));
                  if (
                    ["ACTIVE", "PAUSED"].includes(value) &&
                    submitError === "Please select a valid ad status."
                  ) {
                    setSubmitError("");
                  }
                }}
              />

              <p className="text-xs text-gray-500 mt-1">
                Paused is recommended for review before delivery.
              </p>
            </div>
          </div>

          {isSnapchat && (
            <div>
              <label
                htmlFor="snapchat-ad-properties"
                className="mb-1 block text-sm font-medium text-gray-900"
              >
                Properties
              </label>
              <span className="text-gray-500 font-normal">(Optional)</span>
              <Input
                id="snapchat-ad-properties"
                name="properties"
                type="text"
                value={form.properties}
                disabled={isEdit}
                onChange={handleChange}
                placeholder="Enter ad properties"
              />
            </div>
          )}

          {isSnapchat && isEdit && snapchatCampaignDetails.isFetching && (
            <p role="status" className="text-sm text-gray-500">
              Loading Snapchat ad...
            </p>
          )}
          {isSnapchat && isEdit && snapchatCampaignDetails.isError && (
            <div role="alert" className="text-sm text-red-600">
              <p>Unable to load the Snapchat ad.</p>
              <Button onClick={() => snapchatCampaignDetails.refetch()}>
                Retry
              </Button>
            </div>
          )}
          {!isSnapchat && submitError.toLowerCase().includes("payment") && (
            <button
              type="button"
              onClick={() =>
                window.open(
                  "https://www.facebook.com/ads/manager/account_settings/account_billing/",
                  "_blank"
                )
              }
              className="mt-2 font-medium underline"
            >
              Go to Facebook Billing
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-gray-100 flex flex-wrap items-center gap-3">
          <Button type="button" variant="dangerOutline">
            Cancel
          </Button>

          {isDraft ? (
            <Button
              variant="dangerOutline"
              type="button"
              onClick={handleCreateAd}
              disabled={
                isSaving ||
                showSuccessModal ||
                (isSnapchat && isEdit && snapchatCampaignDetails.isFetching)
              }
            >
              {isSaving ? "Saving..." : isEdit ? "Next" : "Save draft"}
            </Button>
          ) : (
            <Button
              variant="danger"
              type="button"
              onClick={handleCreateAd}
              disabled={
                isSaving ||
                showSuccessModal ||
                (isSnapchat && isEdit && snapchatCampaignDetails.isFetching)
              }
            >
              {isSaving ? "Saving..." : isEdit ? "Next" : "Create ad"}
            </Button>
          )}
        </div>
      </div>

      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[400px] shadow-lg text-center animate-in fade-in zoom-in duration-200">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <Check className="h-6 w-6 text-green-600" />
            </div>

            <h3 className="text-lg font-bold text-gray-900 mb-2">
              {isEdit
                ? "Campaign Updated Successfully"
                : "Campaign Created Successfully"}
            </h3>

            <p className="text-sm text-gray-500 mb-6">
              Your campaign has been {isEdit ? "updated" : "created"} and is
              currently
              {form.adStatus.toUpperCase() === "ACTIVE" ? "active" : "paused"}.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
