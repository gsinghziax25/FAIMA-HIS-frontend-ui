"use client";

import CampaignDetailsLoader from "../CampaignDetailsLoader";
import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  AdSetFormState,
  createAdSetSchema,
  InfoTooltip,
  OPTIMIZATION_CODE_OPTIONS,
} from "../../constants";
import {
  getCampaignWizardContext,
  isActiveCampaignReadOnly,
  setCampaignWizardContext,
} from "@/utils/campaignWizardContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import { useRouter, useSearchParams } from "next/navigation";
import {
  useAddCampaignAdSetsMutation,
  useAddSnapchatCampaignSquadMutation,
  useUpdateCampaignAdSetsMutation,
  useSnapchatCampaignDetailsQuery,
  useUpdateSnapchatAdSquadMutation,
} from "@/features/api/leadApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { BID_STRATEGY_OPTIONS, STATUS_OPTIONS } from "../../constants";
import { getInstagramActorId } from "@/utils/instagramActorId";

interface Country {
  code: string;
  name: string;
}

const COUNTRY_OPTIONS: Country[] = [
  { code: "IN", name: "India" },
  { code: "SA", name: "Saudi Arabia" },
  { code: "AE", name: "United Arab Emirates" },
  { code: "PK", name: "Pakistan" },
  { code: "GB", name: "United Kingdom" },
];

const INITIAL_FORM_STATE: AdSetFormState = {
  adSetName: "",
  dailyBudget: "",
  currency: "",
  countries: ["SA"],
  status: "PAUSED",
  minAge: "",
  maxAge: "",
  bidStrategy: "LOWEST_COST_WITHOUT_CAP",
  optimizationGoal: "LEAD_FORM_SUBMISSIONS",
  startDateTime: "",
  endDateTime: "",
  properties: "",
};

function localDateTime(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export default function ConfigureAdSetCampaignStep2({
  onCreated,
}: {
  lockedContext?: any;
  onBack?: () => void;
  onCreated?: (adSet: any) => void;
}) {
  const wizardContext = getCampaignWizardContext();

  const searchParams = useSearchParams();
  const { adAccountId, pageId } = wizardContext;
  const editCampaignId =
    searchParams.get("campaignId") ||
    searchParams.get("id") ||
    wizardContext.campaignId;
  const campaignId = editCampaignId;
  const platform = searchParams.get("platform") || wizardContext.platform;
  const isSnapchat = platform?.toLowerCase() === "snapchat";
  const isEditParam = searchParams.get("IsEdit") || searchParams.get("isEdit");
  const isEdit =
    isEditParam !== null
      ? isEditParam === "true"
      : Boolean(wizardContext.isEdit);
  const activeConnectionId =
    searchParams.get("connectionId") || wizardContext.activeConnectionId;
  const { user } = useAuth();
  const authContext = getAuthContext();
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
    ? snapchatCampaignDetails.currentData?.data?.adSquads
    : wizardContext.campaignDetails?.adSets;
  const shouldUpdate =
    isEdit && Array.isArray(detailRecords) && detailRecords.length > 0;
  const isReadOnly =
    !isSnapchat && shouldUpdate && isActiveCampaignReadOnly(wizardContext);
  const existingAdSet = isEdit ? detailRecords?.[0] : null;
  const [bidMicro, setBidMicro] = useState(0);
  const {
    register,
    control,
    watch,
    trigger,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<AdSetFormState>({
    mode: "onChange",
    reValidateMode: "onChange",
    resolver: yupResolver(
      createAdSetSchema({ isSnapchat, shouldUpdate }),
      undefined,
      { raw: true }
    ),
    defaultValues: {
      ...INITIAL_FORM_STATE,
      ...(isSnapchat ? { bidStrategy: "AUTO_BID" } : {}),
      ...(existingAdSet
        ? {
            adSetName: existingAdSet.name || "",
            dailyBudget:
              (existingAdSet.daily_budget ?? existingAdSet.dailyBudget) != null
                ? String(
                    Number(
                      existingAdSet.daily_budget ?? existingAdSet.dailyBudget
                    ) / 100
                  )
                : "",
            currency: existingAdSet.currency || INITIAL_FORM_STATE.currency,
            countries: existingAdSet.targeting?.geo_locations?.countries || [],
            minAge: String(existingAdSet.targeting?.age_min ?? ""),
            maxAge: String(existingAdSet.targeting?.age_max ?? ""),
            bidStrategy:
              existingAdSet.bid_strategy || existingAdSet.bidStrategy || "",
            startDateTime: localDateTime(
              existingAdSet.start_time || existingAdSet.startDate
            ),
            endDateTime: localDateTime(
              existingAdSet.end_time || existingAdSet.endDate
            ),
          }
        : {}),
      ...wizardContext.adSetDraft,
      status:
        (
          wizardContext.deliveryStatus || existingAdSet?.status
        )?.toUpperCase() === "ACTIVE"
          ? "ACTIVE"
          : "PAUSED",
    },
  });
  const form = watch();
  const fieldError = (name: keyof AdSetFormState) =>
    errors[name] && (
      <p
        id={`${name}-error`}
        role="alert"
        className="mt-1 text-xs text-red-500"
      >
        {errors[name]?.message}
      </p>
    );

  const savedForm = useRef<AdSetFormState | null>(
    existingAdSet || wizardContext.adSetDraft ? form : null
  );

  useEffect(() => {
    if (!isSnapchat || !isEdit || !existingAdSet) return;
    const demographics = existingAdSet.targeting?.demographics?.[0];
    const values: AdSetFormState = {
      ...INITIAL_FORM_STATE,
      adSetName: existingAdSet.name || "",
      dailyBudget: String(
        Number(existingAdSet.daily_budget_micro ?? 0) / 1000000
      ),
      countries: (existingAdSet.targeting?.geos || [])
        .map((geo: { country_code?: string }) =>
          geo.country_code?.toUpperCase()
        )
        .filter(Boolean),
      minAge: String(demographics?.min_age ?? ""),
      maxAge: String(demographics?.max_age ?? ""),
      bidStrategy: existingAdSet.bid_strategy || "AUTO_BID",
      optimizationGoal:
        existingAdSet.optimization_goal || "LEAD_FORM_SUBMISSIONS",
      startDateTime: localDateTime(existingAdSet.start_time),
      endDateTime: localDateTime(existingAdSet.end_time),
      status: existingAdSet.status || "PAUSED",
      properties:
        typeof existingAdSet.properties === "string"
          ? existingAdSet.properties
          : "",
    };
    reset(values);
    setBidMicro(String(existingAdSet.bid_micro ?? 0));
    savedForm.current = values;
    setCampaignWizardContext({
      adSetId: existingAdSet.id,
      campaignDetails: snapchatCampaignDetails.currentData?.data,
    });
  }, [
    isSnapchat,
    isEdit,
    existingAdSet,
    reset,
    snapchatCampaignDetails.currentData,
  ]);

  const currentDateTime = useMemo(() => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }, []);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const submitError = errors.root?.server?.message;
  const setSubmitError = (message: string) => {
    if (message) setError("root.server", { type: "server", message });
    else clearErrors("root.server");
  };
  const showFormError = setSubmitError;

  const summary = useMemo(() => {
    const locationLabel =
      form.countries.length > 0 ? form.countries.join(", ") : "—";

    const ageLabel =
      form.minAge && form.maxAge ? `${form.minAge}–${form.maxAge}` : "—";

    const budgetLabel = form.dailyBudget
      ? `${form.dailyBudget} ${form.currency} / day`
      : "—";

    return {
      location: locationLabel,
      age: ageLabel,
      budget: budgetLabel,
      bidStrategy: form.bidStrategy,
      status: form.status,
      startDateTime: form.startDateTime || "—",
      endDateTime: form.endDateTime || "—",
    };
  }, [form]);

  const [adCampaignAdSets, { isLoading: isAddCampaignAdSetsLoading }] =
    useAddCampaignAdSetsMutation({});
  const [addSnapchatCampaignSquad] = useAddSnapchatCampaignSquadMutation();
  const [updateCampaignAdSets] = useUpdateCampaignAdSetsMutation();
  const [updateSnapchatAdSquad, { isLoading: isUpdatingSnapchatAdSquad }] =
    useUpdateSnapchatAdSquadMutation();

  const handleCreateAdSet = async () => {
    if (isSubmitting || isAddCampaignAdSetsLoading || isUpdatingSnapchatAdSquad)
      return;
    setSubmitError("");
    if (
      isSnapchat &&
      isEdit &&
      (snapchatCampaignDetails.isFetching ||
        snapchatCampaignDetails.isError ||
        !existingAdSet)
    ) {
      showFormError(
        "Snapchat ad squad details are unavailable. Please wait or reload the campaign."
      );
      return;
    }
    if (isEdit && !Array.isArray(detailRecords)) {
      showFormError(
        "Campaign details are unavailable. Please reopen the campaign."
      );
      return;
    }
    if (
      !isSnapchat &&
      savedForm.current &&
      JSON.stringify(form) === JSON.stringify(savedForm.current)
    ) {
      router.push(
        `/crm/dashboard/campaigns/allCampaigns/create/campaignStep3?IsEdit=${isEdit}`
      );
      return;
    }
    if (isReadOnly) {
      router.push(
        "/crm/dashboard/campaigns/allCampaigns/create/campaignStep3?IsEdit=true"
      );
      return;
    }
    if (!(await trigger(undefined, { shouldFocus: true }))) return;
    if (isSnapchat && isEdit) {
      const modifiedByUserId =
        authContext?.userId || user?.userData?.user?.id || user?.userData?.id;
      const bid = Number(bidMicro);
      if (
        !activeConnectionId ||
        !entityId ||
        !existingAdSet?.id ||
        !modifiedByUserId
      ) {
        return showFormError(
          "Ad squad or login details are missing. Please reopen the campaign."
        );
      }
      if (!bidMicro.trim() || !Number.isSafeInteger(bid) || bid < 0) {
        return showFormError("Bid micro must be a non-negative whole number.");
      }
      setIsSubmitting(true);
      try {
        const response = await updateSnapchatAdSquad({
          connectionId: activeConnectionId,
          entityId,
          adSquadId: existingAdSet.id,
          name: form.adSetName.trim(),
          dailyBudgetMicro: Math.round(Number(form.dailyBudget) * 1000000),
          bidStrategy: form.bidStrategy,
          // bidMicro: bid,
          endTime: form.endDateTime
            ? new Date(form.endDateTime).toISOString()
            : null,
          status: form.status,
          modifiedByUserId,
        }).unwrap();
        if (response?.success === false)
          throw new Error(response.message || "Failed to update the ad squad.");
        setCampaignWizardContext({
          adSetId: existingAdSet.id,
          adSetDraft: form,
        });
        savedForm.current = form;
        onCreated?.(form);
        router.push(
          "/crm/dashboard/campaigns/allCampaigns/create/campaignStep3?IsEdit=true"
        );
      } catch (error: any) {
        showFormError(
          error?.data?.message ||
            error?.data?.detail ||
            error?.message ||
            "Failed to update the ad squad. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
    if (isSnapchat) {
      const context = {
        connectionId: activeConnectionId,
        tenantId: authContext?.tenantId || user?.userData?.tenantId,
        entityId:
          authContext?.entityId ||
          user?.userData?.user?.entityId ||
          user?.userData?.entityId,
        createdByUserId:
          authContext?.userId || user?.userData?.user?.id || user?.userData?.id,
        campaignId,
      };
      if (Object.values(context).some((value) => !value)) {
        showFormError(
          "Campaign or login details are missing. Please reopen the campaign."
        );
        return;
      }
      const start = form.startDateTime ? new Date(form.startDateTime) : null;
      const end = form.endDateTime ? new Date(form.endDateTime) : null;
      const dailyBudgetMicro = Math.round(Number(form.dailyBudget) * 1000000);
      setIsSubmitting(true);
      try {
        const response = await addSnapchatCampaignSquad({
          ...context,
          name: form.adSetName.trim(),
          // bidMicro: bidMicro,
          startTime: start ? start.toISOString() : null,
          targeting: {
            geos: form.countries.map((country) => ({
              country_code: country.toLowerCase(),
            })),
            demographics: [
              { min_age: String(form.minAge), max_age: String(form.maxAge) },
            ],
          },
          dailyBudgetMicro,
          bidStrategy: form.bidStrategy,
          status: form.status,
          endTime: end ? end.toISOString() : null,
          properties: form.properties,
          optimizationGoal: form.optimizationGoal.trim(),
        }).unwrap();
        if (response?.success === false)
          throw new Error(response.message || "Failed to create the ad squad.");
        const data = response?.data ?? response;
        const adSetId =
          data?.adSquadId ??
          data?.adSetId ??
          data?.id ??
          data?.data?.adsquads?.[0]?.adsquad?.id;
        if (!adSetId)
          throw new Error(
            "Ad squad was created but no ad squad ID was returned."
          );
        setCampaignWizardContext({ adSetId, adSetDraft: form });
        savedForm.current = form;
        onCreated?.(form);
        router.push(
          "/crm/dashboard/campaigns/allCampaigns/create/campaignStep3"
        );
      } catch (error: any) {
        showFormError(
          error?.data?.message ||
            error?.data?.detail ||
            error?.message ||
            "Failed to create the ad squad. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
    if (shouldUpdate) {
      if (isSubmitting) return;
      const adSetId = existingAdSet?.id || wizardContext.adSetId;
      const entityId =
        authContext?.entityId ||
        user?.userData?.user?.entityId ||
        user?.userData?.entityId;
      if (!adSetId || !activeConnectionId || !entityId) {
        showFormError(
          "Ad set, connection or entity ID is missing. Please reopen the campaign."
        );
        return;
      }
      setIsSubmitting(true);
      try {
        await updateCampaignAdSets({
          connectionId: activeConnectionId,
          entityId,
          adSetId,
          name: form.adSetName.trim(),
          dailyBudget: Math.round(Number(form.dailyBudget) * 100),
          bidStrategy: form.bidStrategy,
          endDate: form.endDateTime
            ? new Date(form.endDateTime).toISOString()
            : null,
          status: form.status,
          modifiedByUserId:
            authContext?.userId ||
            user?.userData?.user?.id ||
            user?.userData?.id,
        }).unwrap();
        setCampaignWizardContext({ adSetId, adSetDraft: form });
        savedForm.current = form;
        router.push(
          "/crm/dashboard/campaigns/allCampaigns/create/campaignStep3?IsEdit=true"
        );
      } catch (error: any) {
        showFormError(
          error?.data?.message ||
            error?.data?.detail ||
            "Failed to update the ad set. Please try again."
        );
      } finally {
        setIsSubmitting(false);
      }
      return;
    }
    if (!campaignId) {
      showFormError(
        "Campaign ID is missing. Please create the campaign again."
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        connectionId: activeConnectionId,
        tenantId: authContext?.tenantId || user?.userData?.tenantId,
        entityId: authContext?.entityId || user?.userData?.entityId,
        createdByUserId: authContext?.userId || user?.userData?.id,
        platform: platform === "instagramads" ? "instagram" : "facebook",

        campaignId,
        adAccountId: adAccountId?.replace(/^act_/, ""),
        pageId: pageId,

        name: form.adSetName,

        dailyBudget: Number(form.dailyBudget || 0) * 100,
        currency: form.currency,

        status: form.status,

        // Schedule fields
        startDate: form.startDateTime
          ? new Date(form.startDateTime).toISOString()
          : null,

        endDate: form.endDateTime
          ? new Date(form.endDateTime).toISOString()
          : null,
        // destinationType: "WEBSITE",
        // optimizationGoal: "REACH",
        // billingEvent: "IMPRESSIONS",
        targeting: {
          geo_locations: {
            countries: form.countries,
          },
          age_min: Number(form.minAge),
          age_max: Number(form.maxAge),
        },

        bidStrategy: form.bidStrategy,
      };

      onCreated?.(form);

      try {
        const response = await adCampaignAdSets(payload).unwrap();
        const instagramActorId = getInstagramActorId(response);

        setCampaignWizardContext({
          adSetId: response?.data?.adSetId || response?.adSetId,
          adSetDraft: form,
          ...(instagramActorId ? { instagramActorId } : {}),
        });

        savedForm.current = form;

        router.push(
          "/crm/dashboard/campaigns/allCampaigns/create/campaignStep3"
        );
      } catch (error: any) {
        showFormError(
          error?.data?.message ||
            error?.data?.detail ||
            "Failed to create the ad set. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isEdit && isSnapchat && snapchatCampaignDetails.isFetching) {
    return <CampaignDetailsLoader />;
  }

  return (
    <>
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main form card */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex gap-4">
              <div className="flex items-center justify-center w-8 h-8 rounded bg-gray-100 text-gray-600 text-sm font-medium shrink-0 mt-1">
                2
              </div>

              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Step 2 of 4
                </p>

                <h2 className="text-lg font-semibold text-gray-900">
                  {isSnapchat
                    ? "Configure the Ad Squad"
                    : "Configure the Ad Set"}
                </h2>

                <p className="text-sm text-gray-500 mt-1">
                  Attach targeting, a daily budget, and campaign schedule.
                </p>
              </div>
            </div>

            <fieldset
              disabled={
                isReadOnly ||
                (isSnapchat && isEdit && snapchatCampaignDetails.isFetching)
              }
              inert={isReadOnly}
              className="min-w-0 p-6 space-y-6 disabled:opacity-60"
            >
              {/* Locked context fields */}

              {/* Campaign ID */}

              {!isSnapchat && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                        <span className="text-red-500">*</span>
                        Campaign ID
                        <InfoTooltip text="The unique ID of the selected campaign." />
                      </label>

                      <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-100 text-gray-500 select-all">
                        {campaignId}
                      </div>

                      <p className="text-xs text-gray-500 mt-1">
                        Locked from the selected campaign.
                      </p>
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                        <span className="text-red-500">*</span>
                        Ad account ID
                        <InfoTooltip text="The ID of the selected Facebook Ad Account used for this campaign." />
                      </label>

                      <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-100 text-gray-500 select-all">
                        {adAccountId}
                      </div>

                      <p className="text-xs text-gray-500 mt-1">
                        Autofilled from the selected account.
                      </p>
                    </div>
                    <div>
                      <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                        <span className="text-red-500">*</span>
                        Page ID
                        <InfoTooltip text="The ID of the Facebook Page associated with this campaign." />
                      </label>

                      <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-100 text-gray-500 select-all">
                        {pageId}
                      </div>

                      <p className="text-xs text-gray-500 mt-1">
                        Autofilled from the selected page.
                      </p>
                    </div>
                  </div>
                </>
              )}

              {/* Ad set name */}
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  {isSnapchat ? "Ad squad name" : "Ad set name"}
                  <InfoTooltip
                    text={
                      isSnapchat
                        ? "Internal name to identify this ad squad. Not shown to your audience."
                        : "Internal name to identify this ad set. Not shown to your audience."
                    }
                  />
                </label>

                <Input
                  type="text"
                  {...register("adSetName")}
                  aria-invalid={Boolean(errors.adSetName)}
                  aria-describedby="adSetName-error"
                  placeholder="e.g., Cardiology - Local Patients"
                />
                {fieldError("adSetName")}
              </div>

              {/* Budget / Countries / Status */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Daily budget */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Daily budget
                    <InfoTooltip text="The daily spend limit in your ad account's currency." />
                  </label>

                  <div className="flex items-stretch gap-2">
                    <Input
                      type="number"
                      {...register("dailyBudget")}
                      aria-invalid={Boolean(errors.dailyBudget)}
                      aria-describedby="dailyBudget-error"
                      min={0}
                      placeholder="e.g., ₹100"
                    />

                    {/* <span className="flex items-center justify-center px-3 border border-gray-300 rounded-lg text-sm text-gray-600 bg-gray-50 shrink-0">
                      {form.currency}
                    </span> */}
                  </div>

                  {fieldError("dailyBudget")}
                  <p className="text-xs text-gray-500 mt-1">Daily amount</p>
                </div>

                {/* Countries */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Countries
                    <InfoTooltip text="The countries where this ad set will be shown to people." />
                  </label>

                  <Controller
                    name="countries"
                    control={control}
                    render={({ field }) => (
                      <Select
                        multiple
                        options={COUNTRY_OPTIONS.map((country) => ({
                          label: country.name + " (" + country.code + ")",
                          value: country.code,
                        }))}
                        value={field.value}
                        disabled={isReadOnly || (isSnapchat && isEdit)}
                        placeholder="Select countries"
                        searchPlaceholder="Search countries..."
                        onChange={(value) => {
                          field.onChange(value);
                          void trigger("countries");
                        }}
                      />
                    )}
                  />
                  {fieldError("countries")}

                  <p className="text-xs text-gray-500 mt-1">
                    Select one or more countries.
                  </p>
                </div>

                {/* Status */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Status
                    <InfoTooltip text="Controls whether this ad set is active or paused after creation." />
                  </label>

                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Select
                        options={STATUS_OPTIONS?.map((status) => ({
                          label: status,
                          value: status,
                        }))}
                        value={field.value}
                        disabled={!(isSnapchat && isEdit)}
                        onChange={(value) => {
                          field.onChange(value);
                          void trigger("status");
                        }}
                      />
                    )}
                  />
                  {fieldError("status")}
                </div>
              </div>
              {/* Schedule */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Start date & time */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    Start date & time{" "}
                    <span className="text-gray-500 font-normal">
                      (Optional)
                    </span>
                  </label>

                  <Input
                    type="datetime-local"
                    {...register("startDateTime", { deps: ["endDateTime"] })}
                    disabled={isSnapchat && isEdit}
                    aria-invalid={Boolean(errors.startDateTime)}
                    aria-describedby="startDateTime-error"
                    min={currentDateTime}
                    max={form.endDateTime || undefined}
                  />
                  {fieldError("startDateTime")}

                  <p className="text-xs text-gray-500 mt-1">
                    Campaign will start at the selected date & time and appear
                    as Scheduled.
                  </p>
                </div>

                {/* End date & time */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-1">
                    End date & time{" "}
                    <span className="text-gray-500 font-normal">
                      (Optional)
                    </span>
                  </label>

                  <Input
                    type="datetime-local"
                    {...register("endDateTime")}
                    aria-invalid={Boolean(errors.endDateTime)}
                    aria-describedby="endDateTime-error"
                    min={form.endDateTime || currentDateTime}
                  />
                  {fieldError("endDateTime")}

                  <p className="text-xs text-gray-500 mt-1">
                    Campaign will be marked as Completed after the selected date
                    & time.
                  </p>
                </div>
              </div>
              {/* Age / Bid strategy */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Minimum age */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Minimum age
                    <InfoTooltip text="The youngest age people must be to see this ad." />
                  </label>

                  <Input
                    type="number"
                    {...register("minAge", { deps: ["maxAge"] })}
                    disabled={isSnapchat && isEdit}
                    aria-invalid={Boolean(errors.minAge)}
                    aria-describedby="minAge-error"
                    min={isSnapchat ? 13 : 18}
                    step={1}
                    max={isSnapchat ? 55 : 65}
                    placeholder={isSnapchat ? "e.g., 13" : "e.g., 18"}
                  />
                  {fieldError("minAge")}
                </div>

                {/* Maximum age */}
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Maximum age
                    <InfoTooltip text="The oldest age people can be to see this ad." />
                  </label>

                  <Input
                    type="number"
                    {...register("maxAge")}
                    disabled={isSnapchat && isEdit}
                    aria-invalid={Boolean(errors.maxAge)}
                    aria-describedby="maxAge-error"
                    min={isSnapchat ? 13 : 18}
                    step={1}
                    max={isSnapchat ? 55 : 65}
                    placeholder={isSnapchat ? "e.g., 55" : "e.g., 65"}
                  />
                  {fieldError("maxAge")}
                </div>

                {/* Bid strategy */}
                <div>
                  <div className="flex items-center gap-1.5 mb-1">
                    <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                      <span className="text-red-500">*</span>
                      Bid strategy
                      <InfoTooltip text="How Meta bids for your ads in auctions to control cost and results." />
                    </label>
                  </div>

                  <Controller
                    name="bidStrategy"
                    control={control}
                    render={({ field }) => (
                      <Select
                        options={(isSnapchat
                          ? ["AUTO_BID"]
                          : BID_STRATEGY_OPTIONS
                        ).map((strategy) => ({
                          label: strategy,
                          value: strategy,
                        }))}
                        value={field.value}
                        onChange={(value) => {
                          field.onChange(value);
                          void trigger("bidStrategy");
                        }}
                      />
                    )}
                  />
                  {fieldError("bidStrategy")}
                </div>
                {isSnapchat && (
                  <>
                    <div className="border-t border-gray-100 ">
                      <label
                        htmlFor="snapchat-properties"
                        className="mb-1 block text-sm font-medium text-gray-900"
                      >
                        Properties
                        <span className="font-normal text-gray-500">
                          (Optional)
                        </span>
                      </label>
                      <Input
                        id="snapchat-properties"
                        {...register("properties")}
                        disabled={isEdit}
                        aria-invalid={Boolean(errors.properties)}
                        aria-describedby="properties-error"
                        type="text"
                        placeholder="Enter properties"
                      />
                      {fieldError("properties")}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 mb-0">
                        <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                          <span className="text-red-500">*</span>
                          Optimization Goal
                          <InfoTooltip text="How Meta bids for your ads in auctions to control cost and results." />
                        </label>
                      </div>

                      <Controller
                        name="optimizationGoal"
                        control={control}
                        render={({ field }) => (
                          <Select
                            options={OPTIMIZATION_CODE_OPTIONS?.map(
                              (strategy) => ({
                                label: strategy.trim(),
                                value: strategy.trim(),
                              })
                            )}
                            value={field.value}
                            disabled={isEdit}
                            onChange={(value) => {
                              field.onChange(value);
                              void trigger("optimizationGoal");
                            }}
                          />
                        )}
                      />
                      {fieldError("optimizationGoal")}
                    </div>
                  </>
                )}
              </div>
            </fieldset>

            {isSnapchat && isEdit && snapchatCampaignDetails.isFetching && (
              <p role="status" className="px-6 pb-4 text-sm text-gray-500">
                Loading Snapchat ad squad...
              </p>
            )}
            {isSnapchat && isEdit && snapchatCampaignDetails.isError && (
              <div role="alert" className="px-6 pb-4">
                <p className="mb-2 text-sm text-red-600">
                  Unable to load the Snapchat ad squad.
                </p>
                <Button onClick={() => snapchatCampaignDetails.refetch()}>
                  Retry
                </Button>
              </div>
            )}
            {/* {submitError && (
              <p role="alert" className="px-6 pb-4 text-sm text-red-600">
                {submitError}
              </p>
            )} */}
            {/* Actions */}

            <div className="p-6 border-t border-gray-100 flex flex-wrap items-center gap-3">
              {isEdit ? (
                <Button type="button" variant="secondaryOutline">
                  Cancel
                </Button>
              ) : null}

              <Button
                type="button"
                variant="danger"
                onClick={handleCreateAdSet}
                disabled={
                  isSubmitting ||
                  isAddCampaignAdSetsLoading ||
                  isUpdatingSnapchatAdSquad ||
                  (isSnapchat && isEdit && snapchatCampaignDetails.isFetching)
                }
              >
                {isSubmitting || isAddCampaignAdSetsLoading
                  ? "Saving..."
                  : isEdit
                  ? "Next"
                  : "Save & Continue"}
              </Button>
            </div>
          </div>
        </div>

        {/* Targeting summary panel */}
        <div className="xl:col-span-1">
          <div className="sticky top-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                Targeting Summary
              </p>

              <dl className="divide-y divide-gray-100">
                {/* Location */}
                <div className="flex items-center justify-between py-3">
                  <dt className="text-sm text-gray-500">Location</dt>

                  <dd className="text-sm font-semibold text-gray-900">
                    {summary.location}
                  </dd>
                </div>

                {/* Age */}
                <div className="flex items-center justify-between py-3">
                  <dt className="text-sm text-gray-500">Age</dt>

                  <dd className="text-sm font-semibold text-gray-900">
                    {summary.age}
                  </dd>
                </div>

                {/* Budget */}
                <div className="flex items-center justify-between py-3">
                  <dt className="text-sm text-gray-500">Budget</dt>

                  <dd className="text-sm font-semibold text-gray-900">
                    {summary.budget}
                  </dd>
                </div>

                {/* Bid strategy */}
                <div className="flex items-center justify-between py-3 gap-4">
                  <dt className="text-sm text-gray-500 shrink-0">
                    Bid strategy
                  </dt>

                  <dd className="text-sm font-semibold text-gray-900 truncate text-right">
                    {summary.bidStrategy}
                  </dd>
                </div>

                {/* Status */}
                <div className="flex items-center justify-between py-3">
                  <dt className="text-sm text-gray-500">Status</dt>

                  <dd className="text-sm font-semibold text-gray-900">
                    {summary.status}
                  </dd>
                </div>

                {/* Start date & time */}
                <div className="flex items-center justify-between py-3 gap-4">
                  <dt className="text-sm text-gray-500 shrink-0">Start date</dt>

                  <dd className="text-sm font-semibold text-gray-900 text-right">
                    {summary.startDateTime}
                  </dd>
                </div>

                {/* End date & time */}
                <div className="flex items-center justify-between py-3 gap-4">
                  <dt className="text-sm text-gray-500 shrink-0">End date</dt>

                  <dd className="text-sm font-semibold text-gray-900 text-right">
                    {summary.endDateTime}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
