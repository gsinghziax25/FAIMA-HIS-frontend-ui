"use client";

import CampaignDetailsLoader from "./CampaignDetailsLoader";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { createCampaignSchema, type CampaignFormState } from "./campaignSchema";
import { LayoutGrid } from "lucide-react";
import Select from "@/components/ui/Select";
import { Input } from "@/components/ui/input";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { GoArrowLeft } from "react-icons/go";
import { setCampaignWizardContext } from "@/utils/campaignWizardContext";
import { snapchatCampaignFields } from "@/utils/snapchatCampaign";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { useCampaignPlatforms } from "@/hooks/useCampaignPlatforms";
import {
  useAdConnectedAccountsListQuery,
  useCampaignCreationMutation,
  useSnapchatCampaignCreationMutation,
  useGoogleAdsCampaignCreationMutation,
  useUpdateCampaignCreationByIdMutation,
  useGetCampaignsDetailsByIdQuery,
  useGoogleAdsLoginAdvertisersQuery,
  useSnapchatCampaignDetailsQuery,
  useUpdateSnapchatCampaignMutation,
  useGoogloeAdsCampaignDetailsQuery,
  useUpdateGoogleAdsCampaignsMutation,
} from "@/features/api/leadApi";
import {
  DELIVERY_STATUSES,
  InfoTooltip,
  INITIAL_VALUES,
  OBJECTIVES,
  PLATFORMS,
  SPECIAL_CATEGORIES,
} from "../constants";

function toLocalDateTime(value?: string) {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T"));
  if (!Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}

export default function CampaignCreation() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editCampaignId =
    searchParams.get("campaignId") || searchParams.get("id");
  const { user } = useAuth();
  const authContext = getAuthContext();
  const isEdit = Boolean(editCampaignId);
  const editAdAccountId = isEdit ? searchParams.get("adAccountId") : null;
  const editConnectionId = isEdit ? searchParams.get("connectionId") : null;

  const {
    register,
    control,
    watch,
    getValues,
    reset,
    setValue,
    trigger,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<CampaignFormState>({
    mode: "onChange",
    reValidateMode: "onChange",
    resolver: yupResolver(createCampaignSchema(isEdit), undefined, {
      raw: true,
    }),
    defaultValues: {
      ...INITIAL_VALUES,
      platform:
        PLATFORMS.find(
          (item) =>
            item.value.toLowerCase() ===
            searchParams.get("platform")?.toLowerCase()
        )?.value || INITIAL_VALUES.platform,
      adAccount: editAdAccountId || "",
      startTime: "",
      endTime: "",
      dailyBudgetMicro: "",
      lifetimeSpendCapMicro: "",
      budgetName: "",
      amountMicros: "",
    },
  });
  const values = watch();
  const snapchatFields = values;
  const isSnapchat = values.platform.toLowerCase() === "snapchat";
  const isGoogleAds = values.platform.toLowerCase() === "googleads";
  const isMeta = ["facebook", "instagram"].includes(
    values.platform.toLowerCase()
  );
  const submitError = errors.root?.server?.message;
  const setSubmitError = (message: string) => {
    if (message) setError("root.server", { type: "server", message });
    else clearErrors("root.server");
  };
  const fieldError = (name: keyof CampaignFormState) =>
    errors[name] && (
      <p
        id={`${name}-error`}
        role="alert"
        className="mt-1 text-xs text-red-500"
      >
        {errors[name]?.message}
      </p>
    );
  const [submitSuccess, setSubmitSuccess] = useState("");
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId ||
    user?.selectedEntityId;

  const { platformOptions, isLoadingPlatforms, getPlatformConnectionId } =
    useCampaignPlatforms({ entityId });

  useEffect(() => {
    if (
      !isEdit &&
      platformOptions.length &&
      !platformOptions.some((option) => option.value === values.platform)
    ) {
      setValue(
        "platform",
        platformOptions[0].value ||
          snapchatcampaignDetails?.data?.campaign?.platform
      );
      setValue("adAccount", editAdAccountId || "");
    }
  }, [platformOptions, values.platform, editAdAccountId, isEdit, setValue]);

  const activeConnectionId =
    editConnectionId || getPlatformConnectionId(values.platform);
  const snapchatConnectionId =
    editConnectionId || getPlatformConnectionId("Snapchat");

  const {
    currentData: snapchatcampaignDetails,
    isFetching: isFetchingSnapchatCampaignDetails,
  } = useSnapchatCampaignDetailsQuery(
    {
      campaignId: editCampaignId,
      connectionId: snapchatConnectionId,
      entityId,
    },
    {
      skip:
        !isSnapchat ||
        !editCampaignId ||
        !entityId ||
        !snapchatConnectionId ||
        isLoadingPlatforms,
      refetchOnMountOrArgChange: true,
    }
  );
  const googleAdsConnectionId =
    (isGoogleAds ? editConnectionId : null) ||
    getPlatformConnectionId("GoogleAds");
  const {
    currentData: googleAdscampaignDetails,
    isFetching: isFetchingGoogleAdsCampaignDetails,
  } = useGoogloeAdsCampaignDetailsQuery(
    {
      campaignId: editCampaignId,
      connectionId: googleAdsConnectionId,
      entityId,
    },
    {
      skip:
        !isGoogleAds ||
        !editCampaignId ||
        !entityId ||
        !googleAdsConnectionId ||
        isLoadingPlatforms,
      refetchOnMountOrArgChange: true,
    }
  );

  const { currentData: advertiseIdDetails, isFetching: isLoadingCustomerId } =
    useGoogleAdsLoginAdvertisersQuery(
      { entityId, connectionId: googleAdsConnectionId },
      {
        skip: !isGoogleAds || !entityId || !googleAdsConnectionId,
      }
    );
  const googleAdsAdvertiser = (advertiseIdDetails as any)?.data
    ?.advertisers?.[0];
  const googleAdsCustomerId = String(
    (isEdit ? googleAdscampaignDetails?.data?.customerId : undefined) ??
      googleAdsAdvertiser?.customerId ??
      ""
  ).replace(/-/g, "");
  const googleAdsLoginCustomerId = String(
    (isEdit ? googleAdscampaignDetails?.data?.loginCustomerId : undefined) ??
      googleAdsAdvertiser?.loginCustomerId ??
      ""
  ).replace(/-/g, "");

  useEffect(() => {
    if (!isGoogleAds || !googleAdsCustomerId) return;
    setCampaignWizardContext({
      customerId: googleAdsCustomerId,
      loginCustomerId: googleAdsLoginCustomerId,
    });
  }, [isGoogleAds, googleAdsCustomerId, googleAdsLoginCustomerId]);

  const { currentData: adAccountsData, isFetching: isLoadingAdAccounts } =
    useAdConnectedAccountsListQuery(
      {
        entityId,
        connectionId: isGoogleAds ? googleAdsConnectionId : activeConnectionId,
        platform: values.platform,
      },
      {
        skip:
          !entityId ||
          !(isGoogleAds ? googleAdsConnectionId : activeConnectionId),
      }
    );

  const {
    data: campaignCreationDetails,
    isFetching: isFetchingCampaignCreationDetails,
  } = useGetCampaignsDetailsByIdQuery(
    {
      campaignId: editCampaignId,
      entityId,
    },
    {
      skip: !isMeta || !editCampaignId || !entityId,
      refetchOnMountOrArgChange: true,
    }
  );

  useEffect(() => {
    const details = isSnapchat
      ? snapchatcampaignDetails?.data
      : isGoogleAds
      ? googleAdscampaignDetails?.data
      : campaignCreationDetails?.data;
    if (details) {
      const campaign = details.campaign || details;
      const campaignPlatform = PLATFORMS.find(
        (option) =>
          option.value.toLowerCase() === String(campaign.platform).toLowerCase()
      );
      const category = SPECIAL_CATEGORIES.find(
        (option) =>
          option.value ===
          (campaign.specialAdCategories || campaign.special_ad_categories)?.[0]
      );
      const prev = getValues();
      reset({
        ...prev,
        adAccount: String(
          editAdAccountId ||
            campaign.adAccountId ||
            campaign.account_id ||
            campaign.ad_account_id ||
            prev.adAccount
        ),
        platform: campaignPlatform?.value || prev.platform,
        campaignName: campaign.name || prev.campaignName,
        objective: campaign.objective || prev.objective,
        deliveryStatus: campaign.status
          ? campaign.status.toLowerCase() === "active"
            ? "active"
            : "paused"
          : prev.deliveryStatus,
        specialCategory: category?.id || prev.specialCategory,
        ...(isSnapchat
          ? {
              startTime: toLocalDateTime(campaign.start_time),
              endTime: toLocalDateTime(campaign.end_time),
              dailyBudgetMicro: String(campaign.daily_budget_micro ?? ""),
              lifetimeSpendCapMicro: String(
                campaign.lifetime_spend_cap_micro ?? ""
              ),
            }
          : {}),
        ...(isGoogleAds
          ? {
              budgetName: campaign.campaignBudget?.name || "",
              amountMicros: String(campaign.campaignBudget?.amountMicros ?? ""),
              startTime: toLocalDateTime(campaign.startDateTime),
              endTime: toLocalDateTime(campaign.endDateTime),
            }
          : {}),
      });
    }
  }, [
    campaignCreationDetails,
    snapchatcampaignDetails,
    googleAdscampaignDetails,
    isSnapchat,
    isGoogleAds,
    editAdAccountId,
    getValues,
    reset,
  ]);

  const [addCampaign, { isLoading: isCreatingCampaign }] =
    useCampaignCreationMutation();
  const [addSnapchatCampaign, { isLoading: isCreatingSnapchatCampaign }] =
    useSnapchatCampaignCreationMutation();
  const [addGoogleAdsCampaign, { isLoading: isCreatingGoogleAdsCampaign }] =
    useGoogleAdsCampaignCreationMutation();
  const [updateCampaign, { isLoading: isUpdatingCampaign }] =
    useUpdateCampaignCreationByIdMutation();

  const [updateSnapchatCampaign, { isLoading: isUpdatingSnapchatCampaign }] =
    useUpdateSnapchatCampaignMutation();
  const [updateGoogleAdsCampaigns, { isLoading: isUpdatingGoogleAdsCampaign }] =
    useUpdateGoogleAdsCampaignsMutation();

  const adAccountOptions = useMemo(
    () =>
      (adAccountsData?.data?.adAccounts || []).map((a: any) => ({
        label: a?.name || a?.account_name || a?.page_name || "Unnamed account",
        value: String(a.id || a.adAccountId || a.account_id || ""),
        organizationId: a.organizationId ?? null,
      })),
    [adAccountsData]
  );

  const selectedCategory =
    SPECIAL_CATEGORIES.find((c) => c.id === values.specialCategory) ??
    SPECIAL_CATEGORIES[0];

  const selectedAdAccount = adAccountOptions.find(
    (option: { value: string }) =>
      option.value.replace(/^act_/, "") ===
      values.adAccount.replace(/^act_/, "")
  );
  const selectedAdAccountId = selectedAdAccount?.value || values.adAccount;
  const organizationId = isSnapchat
    ? selectedAdAccount?.organizationId ?? null
    : null;

  useEffect(() => {
    setCampaignWizardContext({ organizationId });
  }, [organizationId]);

  const handleCreateCampaign = async (isDraft = false) => {
    setSubmitError("");
    setSubmitSuccess("");
    if (!(await trigger(undefined, { shouldFocus: true }))) return;

    const payload = {
      connectionId: activeConnectionId,
      tenantId: authContext?.tenantId || user?.userData?.tenantId,
      entityId,
      createdByUserId: authContext?.userId || user?.userData?.id,
      platform: values.platform.toLowerCase(),
      name: values.campaignName.trim(),
      adAccountId: selectedAdAccountId,
      objective: values.objective,
      status: values.deliveryStatus === "active" ? "ACTIVE" : "PAUSED",
      specialAdCategories: [selectedCategory.value],
    };

    const googleAdsCampaignPayload =
      isGoogleAds && !isEdit
        ? {
            connectionId: googleAdsConnectionId,
            tenantId: authContext?.tenantId || user?.userData?.tenantId,
            entityId,
            createdByUserId: authContext?.userId || user?.userData?.id,
            customerId: googleAdsCustomerId,
            loginCustomerId: googleAdsLoginCustomerId,
            budgetName: values.budgetName.trim(),
            amountMicros: Number(values.amountMicros),
            campaignName: values.campaignName.trim(),
            status: values.deliveryStatus === "active" ? "ACTIVE" : "PAUSED",
            ...(values.startTime && {
              startDateTime: new Date(values.startTime).toISOString(),
            }),
            ...(values.endTime && {
              endDateTime: new Date(values.endTime).toISOString(),
            }),
          }
        : null;

    try {
      if (
        (isSnapchat || isGoogleAds) &&
        (!(isGoogleAds ? googleAdsConnectionId : payload.connectionId) ||
          (!isEdit && !payload.tenantId) ||
          !payload.entityId ||
          !(isEdit
            ? authContext?.userId ||
              user?.userData?.user?.id ||
              user?.userData?.id
            : payload.createdByUserId))
      ) {
        throw new Error(
          `Your connection or login session is incomplete. Please sign in and select the ${
            isGoogleAds ? "Google Ads" : "Snapchat"
          } account again.`
        );
      }
      // if (isGoogleAds && !isEdit && !googleAdsCustomerId) {
      //   throw new Error(
      //     "No Google Ads customer found for this connection. Please reconnect your Google Ads account."
      //   );
      // }

      const snapchatPayload =
        isSnapchat && !isEdit
          ? {
              connectionId: payload.connectionId,
              tenantId: payload.tenantId,
              entityId: payload.entityId,
              createdByUserId: payload.createdByUserId,
              adAccountId: payload.adAccountId,
              name: payload.name,
              status: payload.status,
              ...snapchatCampaignFields(snapchatFields),
            }
          : null;
      const response =
        isGoogleAds && isEdit
          ? await updateGoogleAdsCampaigns({
              connectionId: googleAdsConnectionId,
              entityId,
              campaignId: editCampaignId,
              name: payload.name,
              status: payload.status,
              dailyBudgetMicro: Number(values.amountMicros),
              endTime: new Date(values.endTime).toISOString(),
              modifiedByUserId:
                authContext?.userId ||
                user?.userData?.user?.id ||
                user?.userData?.id,
            }).unwrap()
          : isEdit
          ? await (isSnapchat ? updateSnapchatCampaign : updateCampaign)({
              campaignId: editCampaignId,
              connectionId: isGoogleAds
                ? googleAdsConnectionId
                : activeConnectionId,
              entityId,
              name: payload.name,
              status: payload.status,
              modifiedByUserId:
                authContext?.userId ||
                user?.userData?.user?.id ||
                user?.userData?.id,
              ...(isSnapchat
                ? {
                    startTime: values.startTime
                      ? new Date(values.startTime).toISOString()
                      : null,
                    endTime: values.endTime
                      ? new Date(values.endTime).toISOString()
                      : null,
                    ...(values.dailyBudgetMicro.trim()
                      ? { dailyBudgetMicro: Number(values.dailyBudgetMicro) }
                      : {}),
                    ...(values.lifetimeSpendCapMicro.trim()
                      ? {
                          lifetimeSpendCapMicro: Number(
                            values.lifetimeSpendCapMicro
                          ),
                        }
                      : {}),
                  }
                : {}),
            }).unwrap()
          : snapchatPayload
          ? await addSnapchatCampaign(snapchatPayload).unwrap()
          : googleAdsCampaignPayload
          ? await addGoogleAdsCampaign(googleAdsCampaignPayload).unwrap()
          : await addCampaign(payload).unwrap();
      if (response?.success === false) {
        throw new Error(response.message || "Failed to save the campaign.");
      }
      const data = (response as any)?.data ?? response;
      const snapchatData = data?.data ?? data;
      const snapchatCampaign = snapchatData?.campaigns?.[0]?.campaign;
      const campaignId = isEdit
        ? editCampaignId
        : data?.campaignId ??
          data?.campaign_id ??
          (isSnapchat ? snapchatCampaign?.id ?? data?.id : undefined) ??
          (isGoogleAds ? data?.id : undefined);
      if (!campaignId)
        throw new Error(
          "Campaign was created but no campaign ID was returned."
        );

      const campaignAdAccountId = isSnapchat
        ? data?.adAccountId ??
          snapchatData?.adAccountId ??
          snapchatCampaign?.ad_account_id ??
          selectedAdAccountId
        : isGoogleAds
        ? googleAdsCustomerId
        : selectedAdAccountId;

      setCampaignWizardContext({
        ...(!isEdit
          ? {
              leadGenerationFormId: null,
              leadFormId: null,
              formId: null,
              adSetDraft: null,
              creativeDraft: null,
              adDraft: null,
              adSetId: null,
              creativeId: null,
              adId: null,
            }
          : {}),
        campaignId,
        adAccountId: campaignAdAccountId,
        organizationId,
        objectiveV2Type: payload.objective,
        platform: payload.platform,
        deliveryStatus: payload.status,
        activeConnectionId: isGoogleAds
          ? googleAdsConnectionId
          : activeConnectionId,
        ...(isGoogleAds
          ? {
              customerId: googleAdsCustomerId,
              loginCustomerId: googleAdsLoginCustomerId,
              campaignBudgetResourceName: data?.campaignBudgetResourceName,
              campaignResourceName: data?.campaignResourceName,
            }
          : {}),
        isDraft,
        isEdit,
      });
      setSubmitSuccess(
        isEdit
          ? "Campaign updated successfully."
          : "Campaign saved successfully."
      );
      const nextParams = new URLSearchParams({
        campaignId: String(campaignId),
        connectionId: isGoogleAds ? googleAdsConnectionId : activeConnectionId,
        IsEdit: String(isEdit),
        adAccountId: campaignAdAccountId,
        platform: payload.platform,
      });
      const nextStep = isGoogleAds ? "googleAdsCampagnsStep1" : "campaignStep1";
      router.push(
        `/crm/dashboard/campaigns/allCampaigns/create/${nextStep}?${nextParams}`
      );
    } catch (error: any) {
      setSubmitError(
        error?.data?.message ||
          error?.data?.detail ||
          error?.message ||
          "Failed to save the campaign. Please try again."
      );
    }
  };

  if (
    isEdit &&
    ((isSnapchat && isFetchingSnapchatCampaignDetails) ||
      (isGoogleAds && isFetchingGoogleAdsCampaignDetails))
  ) {
    return <CampaignDetailsLoader />;
  }

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-8">
      <Button
        variant="secondary"
        onClick={() => router.push("/crm/dashboard/campaigns")}
        className="flex items-center gap-2"
      >
        <GoArrowLeft size={20} /> Back
      </Button>

      <div className="mb-4 mt-2">
        <h1 className="text-2xl font-semibold text-slate-900">
          {isEdit && "Update "}Paid lead generation campaign
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Create the campaign shell, then build the form, ad set, creative and
          ad.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-1 text-xs font-semibold tracking-wide text-slate-400">
            CAMPAIGN DETAILS
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            {isEdit ? "Edit campaign details" : " Build the campaign shell"}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Set the campaign objective and compliance posture. Ad sets and
            creatives are added in the next steps.
          </p>
          <hr className="my-4 border-slate-200" />

          <Field
            label={
              <span className="inline-flex items-center gap-1.5">
                Platform
                <InfoTooltip text="The connected ad platform (e.g. Facebook, Instagram) this campaign will run on." />
              </span>
            }
            required
          >
            <Controller
              name="platform"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onChange={(value) => {
                    field.onChange(value);
                    setValue("adAccount", "");
                    clearErrors();
                    void trigger("platform");
                  }}
                  options={platformOptions}
                  placeholder="Select a connected platform"
                  loading={isLoadingPlatforms}
                  disabled={
                    isEdit || isLoadingPlatforms || !platformOptions.length
                  }
                />
              )}
            />
            {fieldError("platform")}
            <p className="mt-1.5 text-xs text-slate-500">
              Sent as platform with the campaign request.
            </p>
          </Field>

          {!isGoogleAds && (
            <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <div className="text-xs font-semibold tracking-wide text-slate-400">
                    {isSnapchat ? "SNAPCHAT AD ACCOUNT" : "FACEBOOK AD ACCOUNT"}
                  </div>
                  <div className="mt-1 text-sm font-semibold text-slate-900">
                    Choose an account
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500">
                    Campaigns and metrics are scoped to this account.
                  </div>
                </div>
                <div className="w-full sm:w-64">
                  <Field
                    label={
                      <span className="inline-flex items-center gap-1.5">
                        Ad account
                        <InfoTooltip
                          text=" The Meta ad account this campaign will be created and
                      billed under."
                        />
                      </span>
                    }
                    required
                  >
                    <Controller
                      name="adAccount"
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={adAccountOptions}
                          value={selectedAdAccountId}
                          disabled={isEdit}
                          onChange={(value) => {
                            field.onChange(value);
                            void trigger("adAccount");
                          }}
                          placeholder="Select an ad account"
                          loading={isLoadingAdAccounts}
                        />
                      )}
                    />
                    {fieldError("adAccount")}
                  </Field>
                </div>
              </div>
            </div>
          )}

          <Field
            label={
              <span className="inline-flex items-center gap-1.5">
                Campaign name
                <InfoTooltip
                  text="Internal name to identify this campaign. Not shown to your
                    audience."
                />
              </span>
            }
            required
          >
            <Input
              {...register("campaignName")}
              aria-invalid={Boolean(errors.campaignName)}
              aria-describedby="campaignName-error"
              disabled={
                isEdit &&
                String(
                  (
                    campaignCreationDetails?.data?.campaign ||
                    campaignCreationDetails?.data
                  )?.status || ""
                ).toUpperCase() === "ACTIVE"
              }
              placeholder="Q4 lead generation"
              maxLength={120}
              className="
      border-slate-300
      px-3
      text-sm
      text-slate-900
      placeholder:text-slate-400
      disabled:bg-white
      disabled:text-slate-500
      disabled:border-slate-300
      disabled:cursor-not-allowed
      disabled:opacity-100
    "
            />
            {fieldError("campaignName")}
            <p className="mt-1.5 text-xs text-slate-500">
              {`${values.campaignName.length}/120 characters`}
            </p>
          </Field>

          {!isGoogleAds && (
            <Field
              label={
                <span className="inline-flex items-center gap-1.5">
                  Objective
                  <InfoTooltip
                    text="      What you want this campaign to achieve — Meta optimizes
                    delivery toward this goal."
                  />
                </span>
              }
              required
            >
              <Controller
                name="objective"
                control={control}
                render={({ field }) => (
                  <Select
                    value={
                      isSnapchat && !isEdit ? "LEAD_GENERATION" : field.value
                    }
                    disabled={isEdit}
                    onChange={(value) => {
                      field.onChange(value);
                      void trigger("objective");
                    }}
                    options={
                      isSnapchat && isEdit
                        ? [
                            {
                              label: field.value.replace(/_/g, " "),
                              value: field.value,
                            },
                          ]
                        : isSnapchat
                        ? [
                            {
                              label: "Lead Generation",
                              value: "LEAD_GENERATION",
                            },
                          ]
                        : OBJECTIVES
                    }
                  />
                )}
              />
              {fieldError("objective")}
            </Field>
          )}

          <div className="mb-4">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-medium text-slate-900">
              Delivery status
              <InfoTooltip
                text="Controls whether the campaign starts running immediately or
                  stays paused after creation."
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DELIVERY_STATUSES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() =>
                    setValue("deliveryStatus", s.id, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  aria-pressed={values.deliveryStatus === s.id}
                  className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                    values.deliveryStatus === s.id
                      ? "border-slate-900 bg-slate-50"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                      values.deliveryStatus === s.id
                        ? "border-slate-900"
                        : "border-slate-300"
                    }`}
                  >
                    {values.deliveryStatus === s.id && (
                      <span className="h-2 w-2 rounded-full bg-slate-900" />
                    )}
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-slate-900">
                      {s.title}
                    </span>
                    <span className="block text-xs text-slate-500">
                      {s.description}
                    </span>
                  </span>
                </button>
              ))}
            </div>
            {fieldError("deliveryStatus")}
          </div>
          {!isSnapchat && !isGoogleAds && (
            <div className="mb-4">
              <div className="flex items-center gap-1.5 text-sm font-medium text-slate-900">
                Special ad categories
                <InfoTooltip
                  text="Meta requires this declaration for ads related to housing,
                  employment, credit, or similar regulated categories."
                />
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose None for a standard campaign, or select every special
                category that applies.
              </p>
              <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-0 overflow-hidden rounded-lg border border-slate-200 sm:grid-cols-2">
                {SPECIAL_CATEGORIES.map((cat, i) => (
                  <label
                    key={cat.id}
                    className={`flex cursor-pointer items-center gap-2.5 px-4 py-3 text-sm text-slate-700 border-slate-100 ${
                      i < SPECIAL_CATEGORIES.length - 1
                        ? "border-b sm:border-b-0"
                        : ""
                    }`}
                  >
                    <button
                      type="button"
                      disabled={isEdit}
                      aria-label={cat.label}
                      aria-pressed={values.specialCategory === cat.id}
                      onClick={(e) => {
                        e.preventDefault();
                        setValue("specialCategory", cat.id, {
                          shouldDirty: true,
                          shouldValidate: true,
                        });
                      }}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        values.specialCategory === cat.id
                          ? "border-slate-900 bg-slate-900"
                          : "border-slate-300 bg-white"
                      }`}
                    >
                      {values.specialCategory === cat.id && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </button>
                    {cat.label}
                  </label>
                ))}
              </div>
              {fieldError("specialCategory")}
            </div>
          )}

          {isGoogleAds && (
            <div className="grid grid-cols-1 gap-x-6 md:grid-cols-2">
              <Field
                label={
                  <span className="inline-flex items-center gap-1">
                    Budget name{" "}
                    <InfoTooltip text="Enter a name to identify this campaign's budget in Google Ads." />
                  </span>
                }
                required
              >
                <Input
                  type="text"
                  className="border-slate-300"
                  {...register("budgetName")}
                  readOnly={isEdit}
                  aria-label="Budget name"
                  aria-invalid={Boolean(errors.budgetName)}
                  aria-describedby="budgetName-error"
                  placeholder="Campaign budget"
                />
                {fieldError("budgetName")}
              </Field>
              <Field
                label={
                  <span className="inline-flex items-center gap-1">
                    Budget amount (micros){" "}
                    <InfoTooltip text="Enter the budget in micros of your ad account's currency. 1,000,000 micros equals 1 currency unit; for example, 50,000,000 micros equals 50 currency units." />
                  </span>
                }
                required
              >
                <Input
                  className="border-slate-300"
                  type="number"
                  min={1}
                  step={1}
                  {...register("amountMicros")}
                  aria-label="Budget amount (micros)"
                  // aria-invalid={Boolean(errors.amountMicros)}
                  aria-describedby="amountMicros-error"
                  placeholder="e.g., 50000000"
                />
                {fieldError("amountMicros")}
                <p className="mt-1 text-xs text-slate-500">
                  1,000,000 micros = 1 account currency unit.
                </p>
              </Field>
            </div>
          )}

          {(isSnapchat || isGoogleAds) && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Start date & time */}
                <div>
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-900 mb-1">
                    {/* <span className="text-red-500">*</span> */}
                    Start date & time
                    {isSnapchat && !isEdit && (
                      <span className="text-red-500">*</span>
                    )}
                    {isGoogleAds && (
                      <span className="text-gray-500 font-normal">
                        (Optional)
                      </span>
                    )}
                    <InfoTooltip text="Choose the date and time when the campaign should start. Enter the time in your local timezone." />
                  </label>

                  <Input
                    type="datetime-local"
                    readOnly={isEdit}
                    className="border-slate-300"
                    aria-label="Start date & time"
                    aria-required={isSnapchat && !isEdit}
                    {...register("startTime", { deps: ["endTime"] })}
                    aria-invalid={Boolean(errors.startTime)}
                    aria-describedby="startTime-error"
                  />
                  {fieldError("startTime")}

                  <p className="text-xs text-gray-500 mt-1">
                    Campaign will start at the selected date & time and appear
                    as Scheduled.
                  </p>
                </div>

                {/* End date & time */}
                <div>
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-900 mb-1">
                    {/* {isGoogleAds && <span className="text-red-500">* </span>} */}
                    End date & time{" "}
                    <InfoTooltip text="Choose the date and time when the campaign should end, after its start time. Enter the time in your local timezone." />
                    <span className="text-gray-500 font-normal">
                      (Optional)
                    </span>
                  </label>

                  <Input
                    type="datetime-local"
                    className="border-slate-300"
                    aria-label="End date & time"
                    {...register("endTime")}
                    aria-invalid={Boolean(errors.endTime)}
                    aria-describedby="endTime-error"
                  />
                  {fieldError("endTime")}

                  <p className="text-xs text-gray-500 mt-1">
                    Campaign will end at the selected date & time and appear as
                    Scheduled.
                  </p>
                </div>
              </div>
            </>
          )}

          {isSnapchat && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                <div>
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-900 mb-1">
                    Daily Budget Micro{" "}
                    <InfoTooltip text="Enter the daily campaign budget in micros of your ad account's currency. 1,000,000 micros equals 1 currency unit; for example, 50,000,000 micros equals 50 currency units." />
                    <span className="text-gray-500 font-normal">
                      (Optional)
                    </span>
                  </label>

                  <Input
                    type="number"
                    min={100}
                    {...register("dailyBudgetMicro")}
                    aria-invalid={Boolean(errors.dailyBudgetMicro)}
                    aria-describedby="dailyBudgetMicro-error"
                    step={1}
                    placeholder="e.g., 50000000"
                  />
                  {fieldError("dailyBudgetMicro")}
                </div>

                <div>
                  <label className="flex items-center gap-1 text-sm font-medium text-gray-900 mb-1">
                    Lifetime Spend Cap Micro{" "}
                    <InfoTooltip text="Enter the maximum total spend for the campaign over its lifetime, in micros of your ad account's currency. 1,000,000 micros equals 1 currency unit." />
                    <span className="text-gray-500 font-normal">
                      (Optional)
                    </span>
                  </label>

                  <Input
                    type="number"
                    min={100}
                    {...register("lifetimeSpendCapMicro")}
                    aria-invalid={Boolean(errors.lifetimeSpendCapMicro)}
                    aria-describedby="lifetimeSpendCapMicro-error"
                    step={1}
                    placeholder="e.g., 500000000"
                  />
                  {fieldError("lifetimeSpendCapMicro")}
                </div>
              </div>
            </>
          )}

          <hr className="my-4 border-slate-200" />

          {submitError && <Banner tone="error" text={submitError} />}
          {submitSuccess && <Banner tone="success" text={submitSuccess} />}

          <div className="flex flex-wrap items-center gap-4">
            <Button
              onClick={() => handleCreateCampaign(false)}
              disabled={
                isCreatingCampaign ||
                isCreatingSnapchatCampaign ||
                isCreatingGoogleAdsCampaign ||
                isUpdatingCampaign ||
                isUpdatingSnapchatCampaign ||
                isUpdatingGoogleAdsCampaign ||
                (isGoogleAds &&
                  isEdit &&
                  !googleAdscampaignDetails &&
                  isFetchingGoogleAdsCampaignDetails) ||
                (!isGoogleAds &&
                  !isSnapchat &&
                  isFetchingCampaignCreationDetails)
              }
              variant="danger"
            >
              {isCreatingCampaign ||
              isCreatingSnapchatCampaign ||
              isCreatingGoogleAdsCampaign ? (
                "Creating…"
              ) : isUpdatingCampaign ||
                isUpdatingSnapchatCampaign ||
                isUpdatingGoogleAdsCampaign ? (
                "Updating…"
              ) : (
                <>
                  {isEdit ? "Next" : "Continue"}
                  <span className="ml-2">→</span>
                </>
              )}
            </Button>
            <Button variant="outline">Cancel</Button>
            <span className="ml-auto text-xs text-slate-400">
              Sent securely to your connected CRM backend.
            </span>
          </div>
        </div>

        {/* Sidebar */}
        <div className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 text-xs font-semibold tracking-wide text-slate-400">
            LAUNCH POSTURE
          </div>

          <div className="mb-4 flex items-start gap-3 rounded-lg border border-slate-200 p-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-500">
              <LayoutGrid className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-semibold tracking-wide text-slate-400">
                DELIVERY
              </div>
              <div className="text-sm font-semibold text-slate-900">
                Paused by default
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                A deliberate safety stop. Your campaign is created without
                beginning delivery, so you can review it in{" "}
                {isGoogleAds ? "Google Ads" : "Meta Ads Manager"}.
              </p>
            </div>
          </div>

          <dl className="divide-y divide-slate-100 text-sm">
            <SummaryRow
              label={isGoogleAds ? "Customer ID" : "Ad account"}
              value={selectedAdAccountId || "Not selected"}
              link
            />
            {!isGoogleAds && (
              <SummaryRow
                label="Objective"
                value={
                  isSnapchat && !isEdit
                    ? "Lead Generation"
                    : OBJECTIVES.find((o) => o.value === values.objective)
                        ?.label || values.objective
                }
              />
            )}
            {!isGoogleAds && (
              <SummaryRow
                label="Special category"
                value={selectedCategory.label}
              />
            )}
            <SummaryRow
              label="Review location"
              value={isGoogleAds ? "Google Ads" : "Meta Ads Manager"}
            />
          </dl>

          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-3">
            <div className="text-sm font-semibold text-slate-900">
              Why paused is recommended
            </div>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Your campaign is paused by default so you can review the ad set,
              creative and lead form before beginning delivery.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const Field = ({
  label,
  required,
  children,
}: {
  label: ReactNode;
  required?: boolean;
  children: ReactNode;
}) => (
  <div className="mb-4">
    <label className="mb-1.5 block text-sm font-medium text-slate-900">
      {label}
      {required && <span className="text-rose-500"> *</span>}
    </label>
    {children}
  </div>
);

const Banner = ({
  tone,
  text,
}: {
  tone: "error" | "success";
  text: string;
}) => (
  <div
    className={`mb-4 rounded-lg border px-4 py-3 text-sm ${
      tone === "error"
        ? "border-red-200 bg-red-50 text-red-700"
        : "border-emerald-200 bg-emerald-50 text-emerald-700"
    }`}
  >
    {text}
  </div>
);

const SummaryRow = ({
  label,
  value,
  link,
}: {
  label: string;
  value: string;
  link?: boolean;
}) => (
  <div className="flex items-center justify-between py-2.5">
    <span className={link ? "text-blue-600" : "text-slate-500"}>{label}</span>
    <span className="font-medium text-slate-900">{value}</span>
  </div>
);
