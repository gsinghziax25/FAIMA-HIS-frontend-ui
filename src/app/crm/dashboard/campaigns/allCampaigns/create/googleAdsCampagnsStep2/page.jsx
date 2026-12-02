"use client";

import CampaignDetailsLoader from "../CampaignDetailsLoader";

import React from "react";
import { useSelector } from "react-redux";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import {
  googleAdsStep2Schema,
  InfoTooltip,
  MATCH_TYPES,
  newKeyword,
  STATUS_OPTIONS,
} from "../../constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import {
  useGoogleAdsAdGroupCreationMutation,
  useUpdateGoogleAdGroupsMutation,
  useGoogloeAdsCampaignDetailsQuery,
} from "@/features/api/leadApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import {
  getCampaignWizardContext,
  setCampaignWizardContext,
} from "@/utils/campaignWizardContext";
import { useRouter, useSearchParams } from "next/navigation";

const Field = ({ label, tip, error, children, optional = false }) => (
  <div>
    <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
      {!optional && <span className="text-red-500">*</span>}
      {label}
      {optional && (
        <span className="font-normal text-gray-500">(Optional)</span>
      )}
      {tip && <InfoTooltip text={tip} />}
    </label>

    {children}

    {error && <p className="mt-1 text-xs text-red-500">{error.message}</p>}
  </div>
);

export default function ConfigureAdSetCampaignStep2() {
  const deliveryStatus = useSelector(
    (state) => state.campaignWizard?.deliveryStatus
  );
  const campaignStatus =
    String(deliveryStatus || "").toUpperCase() === "ACTIVE"
      ? "ACTIVE"
      : "PAUSED";
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const wizardContext = getCampaignWizardContext();
  const authContext = getAuthContext();
  const editCampaignId =
    searchParams.get("campaignId") ||
    searchParams.get("id") ||
    wizardContext.campaignId;
  const activeConnectionId =
    searchParams.get("connectionId") || wizardContext.activeConnectionId;
  const editParam = searchParams.get("IsEdit") || searchParams.get("isEdit");
  const isEdit =
    editParam !== null ? editParam === "true" : Boolean(wizardContext.isEdit);
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const {
    currentData: campaignDetails,
    isFetching: isFetchingDetails,
    isError: isDetailsError,
    refetch,
  } = useGoogloeAdsCampaignDetailsQuery(
    { campaignId: editCampaignId, connectionId: activeConnectionId, entityId },
    {
      skip: !isEdit || !editCampaignId || !activeConnectionId || !entityId,
      refetchOnMountOrArgChange: true,
    }
  );
  const existingAdGroup = isEdit ? campaignDetails?.data?.adGroups?.[0] : null;
  const [createAdGroup, { isLoading }] = useGoogleAdsAdGroupCreationMutation();
  const [updateAdGroup, { isLoading: isUpdateLoading }] =
    useUpdateGoogleAdGroupsMutation();
  const [submitSuccess, setSubmitSuccess] = React.useState("");

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    resolver: yupResolver(
      isEdit
        ? googleAdsStep2Schema.pick(["adGroupName", "status", "cpcBidMicros"])
        : googleAdsStep2Schema
    ),

    defaultValues: {
      adGroupName: "",
      status: campaignStatus,
      cpcBidMicros: "",
      keywords: [{ ...newKeyword, status: campaignStatus }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "keywords",
  });

  React.useEffect(() => {
    if (isEdit) return;
    setValue("status", campaignStatus);
    fields.forEach((_, index) =>
      setValue(`keywords.${index}.status`, campaignStatus)
    );
  }, [campaignStatus, fields, setValue, isEdit]);

  React.useEffect(() => {
    if (!existingAdGroup) return;
    const details = campaignDetails.data;
    const keywords = existingAdGroup.keywords || details.keywords || [];
    reset({
      adGroupName: existingAdGroup.name || existingAdGroup.adGroupName || "",
      status: existingAdGroup.status || campaignStatus,
      cpcBidMicros: String(
        existingAdGroup.cpcBidMicros ?? existingAdGroup.cpc_bid_micros ?? ""
      ),
      keywords: keywords.map((item) => ({
        text: item.text || item.keyword?.text || "",
        matchType: item.matchType || item.keyword?.matchType || "BROAD",
        status: item.status || "PAUSED",
      })),
    });
    setCampaignWizardContext({
      adGroupResourceName: existingAdGroup.resourceName || null,
    });
  }, [existingAdGroup, campaignDetails, campaignStatus, reset]);

  const onSubmit = async (data) => {
    if (isLoading || isUpdateLoading) return;
    clearErrors("root.server");
    setSubmitSuccess("");

    if (isEdit) {
      try {
        const adGroupId =
          existingAdGroup?.id ||
          existingAdGroup?.adGroupId ||
          existingAdGroup?.resourceName?.split("/").pop();
        const modifiedByUserId =
          authContext?.userId || user?.userData?.user?.id || user?.userData?.id;
        if (
          isFetchingDetails ||
          isDetailsError ||
          !adGroupId ||
          !activeConnectionId ||
          !entityId ||
          !modifiedByUserId
        ) {
          throw new Error(
            "Ad group or login details are unavailable. Please reload the campaign."
          );
        }
        const response = await updateAdGroup({
          connectionId: activeConnectionId,
          entityId,
          adGroupId: String(adGroupId),
          name: data.adGroupName.trim(),
          status: data.status,
          cpcBidMicros: Number(data.cpcBidMicros),
          modifiedByUserId,
        }).unwrap();
        if (response?.success === false)
          throw new Error(response.message || "Failed to update the ad group.");
        setCampaignWizardContext({
          adGroupId: String(adGroupId),
          adGroupResourceName: existingAdGroup.resourceName,
          isEdit: true,
        });
        router.push(
          `/crm/dashboard/campaigns/allCampaigns/create/googleAdsCampagnsStep3?IsEdit=true&campaignId=${encodeURIComponent(
            editCampaignId
          )}&connectionId=${encodeURIComponent(activeConnectionId)}`
        );
      } catch (error) {
        setError("root.server", {
          type: "server",
          message:
            error?.data?.message ||
            error?.data?.detail ||
            error?.message ||
            "Failed to update the ad group.",
        });
      }
      return;
    }
    const context = getCampaignWizardContext();

    const payload = {
      connectionId: context.activeConnectionId,

      tenantId:
        authContext?.tenantId ||
        user?.userData?.user?.tenantId ||
        user?.userData?.tenantId,

      entityId:
        authContext?.entityId ||
        user?.userData?.user?.entityId ||
        user?.userData?.entityId ||
        user?.selectedEntityId,
      createdByUserId:
        authContext?.userId || user?.userData?.user?.id || user?.userData?.id,
      customerId: context.customerId,
      loginCustomerId: context.loginCustomerId,
      campaignResourceName: context.campaignResourceName,
      adGroupName: data.adGroupName,
      status: data.status,
      cpcBidMicros: Number(data.cpcBidMicros),
      keywords: data.keywords.map(({ text, matchType, status }) => ({
        text,
        matchType,
        status,
      })),
    };

    try {
      if (
        !payload.connectionId ||
        !payload.tenantId ||
        !payload.entityId ||
        !payload.createdByUserId ||
        !payload.customerId ||
        !payload.campaignResourceName
      ) {
        throw new Error(
          "Campaign or login details are missing. Please return to campaign creation and check your Google Ads connection."
        );
      }

      const response = await createAdGroup(payload).unwrap();
      if (response?.success === false) {
        throw new Error(response.message || "Failed to create the ad group.");
      }

      const result = response?.data ?? response;
      setCampaignWizardContext({
        adGroupResourceName: result?.adGroupResourceName ?? null,
      });
      setSubmitSuccess(response?.message || "Ad group created successfully.");
      router.push(
        `/crm/dashboard/campaigns/allCampaigns/create/googleAdsCampagnsStep3`
      );
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error?.data?.message ||
          error?.data?.detail ||
          error?.message ||
          "Failed to create the ad group. Please try again.",
      });
    }
  };

  const keywordSelect = (name, options) => (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <Select
          disabled={name.endsWith(".status") || (name === "status" && !isEdit)}
          options={options.map((v) => ({
            label: v,
            value: v,
          }))}
          value={field.value}
          onChange={field.onChange}
        />
      )}
    />
  );

  if (isEdit && isFetchingDetails) {
    return <CampaignDetailsLoader />;
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <div className="xl:col-span-2">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-xl border border-gray-200 bg-white shadow-sm"
        >
          {isEdit && isFetchingDetails && (
            <p role="status" className="p-6">
              Loading Google Ads details...
            </p>
          )}
          {isEdit && isDetailsError && (
            <div role="alert" className="p-6">
              Unable to load Google Ads details.{" "}
              <Button type="button" onClick={() => refetch()}>
                Retry
              </Button>
            </div>
          )}
          <div className="border-b border-gray-100 p-6">
            <h2 className="text-lg font-semibold text-gray-900">
              Configure the Google Ad
            </h2>
          </div>

          <fieldset
            disabled={
              isSubmitting ||
              isLoading ||
              isUpdateLoading ||
              (isEdit && isFetchingDetails)
            }
            className="min-w-0 space-y-6 p-6"
          >
            {/* Ad Group Name */}
            <Field
              label="Ad group name"
              tip="Enter a name to identify this group of related ads and keywords within the campaign."
              error={errors.adGroupName}
            >
              <Input
                placeholder="Enter ad group name"
                {...register("adGroupName")}
              />
            </Field>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <Field
                label="Status"
                optional
                tip="Controls whether this ad set is active or paused."
                error={errors.status}
              >
                {keywordSelect("status", STATUS_OPTIONS)}
              </Field>

              <Field
                label="CPC bid (micros)"
                optional
                tip="1,000,000 micros = 1 currency unit."
                // error={errors.cpcBidMicros}
              >
                <Input
                  type="number"
                  placeholder="e.g., 1500000"
                  {...register("cpcBidMicros")}
                />
              </Field>
            </div>

            <fieldset disabled={isEdit} className="min-w-0 space-y-6">
              {/* Keywords */}
              <div className="space-y-3">
                <p className="flex items-center gap-1 text-sm font-medium text-gray-900">
                  Keywords
                  <span className="font-normal text-gray-500">(Optional)</span>
                  <InfoTooltip text="Enter words or phrases related to your products or services. Choose a match type for each keyword to control which searches can trigger your ads." />
                </p>

                {fields.map((f, i) => (
                  <div
                    key={f.id}
                    className="grid grid-cols-1 items-start gap-3 md:grid-cols-[2fr_1fr_1fr_auto]"
                  >
                    <div>
                      <Input
                        placeholder="Keyword"
                        {...register(`keywords.${i}.text`)}
                      />

                      {errors.keywords?.[i]?.text && (
                        <p className="mt-1 text-xs text-red-500">
                          {errors.keywords[i].text.message}
                        </p>
                      )}
                    </div>

                    {keywordSelect(`keywords.${i}.matchType`, MATCH_TYPES)}

                    {keywordSelect(`keywords.${i}.status`, STATUS_OPTIONS)}

                    <Button
                      type="button"
                      variant="secondaryOutline"
                      onClick={() => remove(i)}
                      disabled={fields.length === 1}
                    >
                      Remove
                    </Button>
                  </div>
                ))}

                {(errors.keywords?.message ||
                  errors.keywords?.root?.message) && (
                  <p className="text-xs text-red-500">
                    {errors.keywords.message || errors.keywords.root.message}
                  </p>
                )}

                <Button
                  type="button"
                  variant="secondaryOutline"
                  onClick={() =>
                    append({ ...newKeyword, status: campaignStatus })
                  }
                >
                  + Add keyword
                </Button>
              </div>
            </fieldset>
          </fieldset>

          {/* Server Error */}
          {errors.root?.server && (
            <p role="alert" className="px-6 pb-4 text-sm text-red-500">
              {errors.root.server.message}
            </p>
          )}

          {/* Success */}
          {submitSuccess && (
            <p role="status" className="px-6 pb-4 text-sm text-green-600">
              {submitSuccess}
            </p>
          )}

          {/* Buttons */}
          <div className="flex gap-3 border-t border-gray-100 p-6">
            <Button type="button" variant="secondaryOutline">
              Cancel
            </Button>

            <Button
              type="submit"
              variant="danger"
              disabled={
                isSubmitting ||
                isLoading ||
                isUpdateLoading ||
                (isEdit && isFetchingDetails)
              }
            >
              {isSubmitting || isLoading || isUpdateLoading
                ? "Saving..."
                : isEdit
                ? "Update & Continue"
                : "Save & Continue"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
