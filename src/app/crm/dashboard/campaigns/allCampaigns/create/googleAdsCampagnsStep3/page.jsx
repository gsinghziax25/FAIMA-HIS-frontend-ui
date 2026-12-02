"use client";

import CampaignDetailsLoader from "../CampaignDetailsLoader";

import React, { useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import { Button } from "@/components/ui/button";
import { InfoTooltip, STATUS_OPTIONS } from "../../constants";
import {
  useGoogleAdsAdGroupAdsCreationMutation,
  useUpdateGoogleAdsMutation,
  useGoogloeAdsCampaignDetailsQuery,
} from "@/features/api/leadApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { useSelector } from "react-redux";
import { getCampaignWizardContext } from "@/utils/campaignWizardContext";
import { useRouter, useSearchParams } from "next/navigation";

const list = (label, min, max, maxLen) =>
  yup
    .array()
    .of(
      yup.object({
        value: yup
          .string()
          .trim()
          .required(`${label} is required.`)
          .max(maxLen, `Max ${maxLen} characters.`),
      })
    )
    .min(min, `Add at least ${min} ${label.toLowerCase()}s.`)
    .max(max, `Max ${max} ${label.toLowerCase()}s.`);

const schema = yup.object({
  status: yup.string().required("Status is required."),
  finalUrl: yup
    .string()
    .trim()
    .url("Enter a valid URL.")
    .required("Final URL is required."),
  headlines: list("Headline", 3, 15, 30),
  descriptions: list("Description", 2, 4, 90),
});

const ReadOnly = ({ label, tip, value }) => (
  <div>
    <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
      {label}
      <InfoTooltip text={tip} />
    </label>
    <div className="w-full h-[42px] flex items-center border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 select-all">
      {value || "Not set"}
    </div>
  </div>
);

const Err = ({ e }) =>
  e ? <p className="mt-1 text-xs text-red-500">{e.message}</p> : null;

const TextList = ({
  name,
  label,
  tip,
  control,
  register,
  errors,
  max,
  readOnly,
}) => {
  const { fields, append, remove } = useFieldArray({ control, name });
  return (
    <div className="space-y-2">
      <p className="flex items-center gap-1 text-sm font-medium text-gray-900">
        <span className="text-red-500">*</span> {label}s
        <InfoTooltip text={tip} />
      </p>
      {fields.map((f, i) => (
        <div key={f.id} className="flex gap-2 items-start">
          <div className="flex-1">
            <Input
              readOnly={readOnly}
              placeholder={`${label} ${i + 1}`}
              {...register(`${name}.${i}.value`)}
            />
            <Err e={errors[name]?.[i]?.value} />
          </div>
          {!readOnly && (
            <Button
              type="button"
              variant="secondaryOutline"
              onClick={() => remove(i)}
            >
              Remove
            </Button>
          )}
        </div>
      ))}
      {(errors[name]?.message || errors[name]?.root?.message) && (
        <p className="text-xs text-red-500">
          {errors[name].message || errors[name].root.message}
        </p>
      )}
      {!readOnly && fields.length < max && (
        <Button
          type="button"
          variant="secondaryOutline"
          onClick={() => append({ value: "" })}
        >
          + Add {label.toLowerCase()}
        </Button>
      )}
    </div>
  );
};

export default function GoogleAdsCampaignStep3() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const storedWizardContext = getCampaignWizardContext();
  const reduxWizardContext = useSelector((state) => state.campaignWizard);
  const wizardContext = { ...storedWizardContext, ...reduxWizardContext };
  const authContext = getAuthContext();
  const editParam = searchParams.get("IsEdit") || searchParams.get("isEdit");
  const isEdit =
    editParam !== null ? editParam === "true" : Boolean(wizardContext.isEdit);
  const editCampaignId =
    searchParams.get("campaignId") ||
    searchParams.get("id") ||
    wizardContext.campaignId;
  const googleAdsConnectionId =
    searchParams.get("connectionId") || wizardContext.activeConnectionId;
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId ||
    user?.selectedEntityId;
  const campaignStatus =
    String(wizardContext?.deliveryStatus || "").toUpperCase() === "ACTIVE"
      ? "ACTIVE"
      : "PAUSED";
  const { customerId } = wizardContext || {};
  const connectionId = googleAdsConnectionId;
  const campaignId = editCampaignId;
  const [createAdGroupAd, { isLoading }] =
    useGoogleAdsAdGroupAdsCreationMutation();
  const [updateAdGroupAds, { isLoading: isUpdateLoading }] =
    useUpdateGoogleAdsMutation();
  const {
    currentData: googleAdscampaignDetails,
    isFetching: isFetchingGoogleAdsCampaignDetails,
    isError: isDetailsError,
  } = useGoogloeAdsCampaignDetailsQuery(
    {
      campaignId: editCampaignId,
      connectionId: googleAdsConnectionId,
      entityId,
    },
    {
      skip: !isEdit || !editCampaignId || !entityId || !googleAdsConnectionId,
      refetchOnMountOrArgChange: true,
    }
  );
  const existingAd = isEdit ? googleAdscampaignDetails?.data?.ads?.[0] : null;
  const [created, setCreated] = useState(false);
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
    resolver: yupResolver(isEdit ? schema.pick(["status"]) : schema),
    defaultValues: {
      status: campaignStatus,
      finalUrl: "",
      headlines: [{ value: "" }, { value: "" }, { value: "" }],
      descriptions: [{ value: "" }, { value: "" }],
    },
  });

  React.useEffect(() => {
    if (isEdit) return;
    setValue("status", campaignStatus);
  }, [campaignStatus, setValue, isEdit]);

  React.useEffect(() => {
    if (!existingAd) return;
    const ad = existingAd.ad;
    reset({
      status: existingAd.status || "PAUSED",
      finalUrl: ad?.finalUrls?.[0] || "",
      headlines: (ad?.responsiveSearchAd?.headlines || []).map((item) => ({
        value: item.text || "",
      })),
      descriptions: (ad?.responsiveSearchAd?.descriptions || []).map(
        (item) => ({ value: item.text || "" })
      ),
    });
  }, [existingAd, reset]);

  const onSubmit = async ({ status, finalUrl, headlines, descriptions }) => {
    if (isLoading || isUpdateLoading) return;
    clearErrors("root.server");
    setCreated(false);
    if (isEdit) {
      try {
        const adId =
          existingAd?.ad?.id || existingAd?.ad?.resourceName?.split("/").pop();
        const modifiedByUserId =
          getAuthContext()?.userId ||
          user?.userData?.user?.id ||
          user?.userData?.id;
        if (
          isFetchingGoogleAdsCampaignDetails ||
          isDetailsError ||
          !adId ||
          !connectionId ||
          !entityId ||
          !modifiedByUserId
        ) {
          throw new Error(
            "Ad or login details are unavailable. Please reload the campaign."
          );
        }
        const response = await updateAdGroupAds({
          connectionId,
          entityId,
          adId: String(adId),
          status,
          modifiedByUserId,
        }).unwrap();
        if (response?.success === false)
          throw new Error(response.message || "Failed to update the ad.");
        router.push("/crm/dashboard/campaigns/allCampaigns");
      } catch (error) {
        setError("root.server", {
          type: "server",
          message:
            error?.data?.message ||
            error?.data?.detail ||
            error?.message ||
            "Failed to update the ad. Please try again.",
        });
      }
      return;
    }
    const context = getCampaignWizardContext();
    const authContext = getAuthContext();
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
      customerId: String(context.customerId ?? ""),
      loginCustomerId: String(context.loginCustomerId ?? ""),
      campaignId: String(context.campaignId ?? ""),
      adGroupResourceName: context.adGroupResourceName,
      status,
      finalUrl,
      ad: {
        headlines: headlines.map((h) => h.value),
        descriptions: descriptions.map((d) => d.value),
      },
    };
    try {
      if (
        !payload.connectionId ||
        !payload.tenantId ||
        !payload.entityId ||
        !payload.createdByUserId ||
        !payload.customerId ||
        !payload.campaignId ||
        !payload.adGroupResourceName
      ) {
        throw new Error(
          "Campaign, ad group, or login details are missing. Please complete the previous Google Ads campaign steps before creating the ad."
        );
      }
      const response = await createAdGroupAd(payload).unwrap();
      if (response?.success === false) {
        throw new Error(response.message || "Failed to create the ad.");
      }
      setCreated(true);
      router.push(`/crm/dashboard/campaigns/allCampaigns`);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error?.data?.message ||
          error?.data?.detail ||
          error?.message ||
          "Failed to create the ad. Please try again.",
      });
    }
  };

  if (isEdit && isFetchingGoogleAdsCampaignDetails) {
    return <CampaignDetailsLoader />;
  }

  return (
    <>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white rounded-xl shadow-sm border border-gray-200 max-w-full"
      >
        <fieldset
          disabled={
            isSubmitting ||
            isLoading ||
            isUpdateLoading ||
            (isEdit && isFetchingGoogleAdsCampaignDetails)
          }
          className="min-w-0 p-6 space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ReadOnly
              label="Connection ID"
              tip="The connected Google Ads account link."
              value={connectionId}
            />
            <ReadOnly
              label="Campaign ID"
              tip="The unique ID of the selected campaign."
              value={campaignId}
            />
            <ReadOnly
              label="Customer ID"
              tip="The Google Ads customer account ID."
              value={googleAdscampaignDetails?.data?.customerId || customerId}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Status
                <InfoTooltip text="Paused is recommended for review before delivery." />
              </label>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <Select
                    disabled={!isEdit}
                    options={(isEdit
                      ? ["ENABLED", "PAUSED", "REMOVED"]
                      : STATUS_OPTIONS
                    ).map((value) => ({
                      label: value,
                      value,
                    }))}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
              <Err e={errors.status} />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Final URL
                <InfoTooltip text="The page people land on after clicking the ad." />
              </label>
              <Input
                readOnly={isEdit}
                type="url"
                placeholder="https://example.com/cardiology"
                {...register("finalUrl")}
              />
              <Err e={errors.finalUrl} />
            </div>
          </div>

          <TextList
            name="headlines"
            label="Headline"
            tip="Enter the short titles shown in your ad. Add 3 to 15 headlines, up to 30 characters each, so different combinations can be displayed."
            max={15}
            readOnly={isEdit}
            {...{ control, register, errors }}
          />
          <TextList
            name="descriptions"
            label="Description"
            tip="Enter supporting ad text describing your offer or service. Add 2 to 4 descriptions, up to 90 characters each, so different combinations can be displayed."
            max={4}
            readOnly={isEdit}
            {...{ control, register, errors }}
          />
        </fieldset>

        {isEdit && isFetchingGoogleAdsCampaignDetails && (
          <p role="status" className="px-6 pb-4 text-sm text-gray-500">
            Loading ad details...
          </p>
        )}
        {isEdit &&
          !isFetchingGoogleAdsCampaignDetails &&
          (isDetailsError || !existingAd) && (
            <p role="alert" className="px-6 pb-4 text-sm text-red-500">
              {isDetailsError
                ? "Failed to load ad details. Please reload the campaign."
                : "No ad was found for this campaign."}
            </p>
          )}

        {errors.root?.server && (
          <p role="alert" className="px-6 pb-4 text-sm text-red-500">
            {errors.root.server.message}
          </p>
        )}
        <div className="p-6 border-t border-gray-100 flex flex-wrap items-center gap-3">
          <Button type="button" variant="dangerOutline">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="danger"
            disabled={
              isSubmitting ||
              isLoading ||
              isUpdateLoading ||
              (isEdit &&
                (isFetchingGoogleAdsCampaignDetails ||
                  isDetailsError ||
                  !existingAd))
            }
          >
            {isSubmitting || isLoading || isUpdateLoading
              ? isEdit
                ? "Updating..."
                : "Creating..."
              : isEdit
              ? "Update ad"
              : "Create ad"}
          </Button>
        </div>
      </form>

      {created && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-[400px] shadow-lg text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-green-100 mb-4">
              <Check className="h-6 w-6 text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Ad created</h3>
            <p className="text-sm text-gray-500 mb-6">
              Your ad has been created.
            </p>
            <Button
              type="button"
              variant="danger"
              onClick={() => setCreated(false)}
            >
              Done
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
