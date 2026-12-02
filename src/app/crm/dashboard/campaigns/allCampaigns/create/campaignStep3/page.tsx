"use client";

import CampaignDetailsLoader from "../CampaignDetailsLoader";
import { useSnapchatImage } from "./useSnapchatImage";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useSelector } from "react-redux";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import { useRouter, useSearchParams } from "next/navigation";
import {
  isActiveCampaignReadOnly,
  setCampaignWizardContext,
} from "@/utils/campaignWizardContext";
import {
  useCreateAdCreativeMutation,
  useUpdateAdCreativeCampaignMutation,
  useGetInstagramAccountDetailsQuery,
  useUploadCampaignImageMutation,
  useSnapchatAdCreativeMutation,
  useSnapchatPublicProfileQuery,
  useSnapchatMediaTypeMutation,
  useSnapchatUploadMediaMutation,
  useSnapchatCampaignDetailsQuery,
  useUpdateSnapchatCreativesMutation,
} from "@/features/api/leadApi";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import {
  createCreativeSchema,
  CreativeFormState,
  InfoTooltip,
  MEDIA_TYPE,
} from "../../constants";

export default function CreateAdSetCreativeStep3() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wizardContext = useSelector((state: any) => state.campaignWizard);
  const organizationId = wizardContext?.organizationId;
  const { user } = useAuth();
  const authContext = getAuthContext();
  const activeConnectionId =
    searchParams.get("connectionId") || wizardContext.activeConnectionId;
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const editCampaignId =
    searchParams.get("campaignId") ||
    searchParams.get("id") ||
    wizardContext.campaignId;
  const isEditParam = searchParams.get("IsEdit") || searchParams.get("isEdit");
  const isEdit =
    isEditParam !== null
      ? isEditParam === "true"
      : Boolean(wizardContext.isEdit);
  const { adAccountId, pageId } = wizardContext;
  const platform = searchParams.get("platform") || wizardContext.platform;
  const isSnapchat = platform?.toLowerCase() === "snapchat";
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
    ? snapchatCampaignDetails.currentData?.data?.creatives
    : wizardContext.campaignDetails?.adCreatives;
  const shouldUpdate =
    isEdit && Array.isArray(detailRecords) && detailRecords.length > 0;
  const isReadOnly =
    !isSnapchat && shouldUpdate && isActiveCampaignReadOnly(wizardContext);
  const existingCreative = isEdit ? detailRecords?.[0] : null;
  const story = existingCreative?.object_story_spec;
  const linkData = story?.link_data || story?.video_data;
  const isDraft = wizardContext.isDraft;
  const leadFormId = isSnapchat
    ? wizardContext.leadGenerationFormId
    : wizardContext.leadFormId ??
      wizardContext.formId ??
      wizardContext.form_id ??
      wizardContext.lead_gen_form_id;
  const [
    addSnapchatAdCreativeCampaign,
    { isLoading: isCreatingSnapchatCreative },
  ] = useSnapchatAdCreativeMutation();

  const isInstagramCampaign = ["instagram", "instagramads"].includes(
    String(platform).toLowerCase()
  );

  const [createSnapchatMedia] = useSnapchatMediaTypeMutation();
  const [uploadSnapchatMedia] = useSnapchatUploadMediaMutation();
  const pendingSnapchatMedia = useRef<{ key: string; id: string } | null>(null);
  const snapchatPreviewUrl = useRef("");
  useEffect(
    () => () => {
      if (snapchatPreviewUrl.current)
        URL.revokeObjectURL(snapchatPreviewUrl.current);
    },
    []
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { prepareImage, cropDialog } = useSnapchatImage(
    isSnapchat
      ? undefined
      : {
          width: 1080,
          height: isInstagramCampaign ? 1920 : 1080,
          maxBytes: 4 * 1024 * 1024,
          allowWebp: true,
          minSourceSize: 1,
        }
  );
  const uploadInProgress = useRef(false);

  const {
    register,
    control,
    watch,
    getValues,
    setValue,
    trigger,
    setError,
    clearErrors,
    reset,
    formState: { errors },
  } = useForm<CreativeFormState>({
    mode: "onChange",
    reValidateMode: "onChange",
    resolver: yupResolver(
      createCreativeSchema({
        isSnapchat,
        isInstagramCampaign,
        shouldUpdate,
        originalImageHash:
          wizardContext.creativeDraft?.imageHash ??
          existingCreative?.image_hash ??
          linkData?.image_hash ??
          "",
      }),
      undefined,
      { raw: true }
    ),
    defaultValues: {
      instagramActorId: wizardContext.instagramActorId || "",
      mediaType: "",
      brandName: "",
      properties: "",
      topSnapMediaId: wizardContext.topSnapMediaId || "",
      profileId: "",
      creativeName: "",
      imageHash: "",
      imageFileName: null,
      imagePreviewUrl: "",
      primaryMessage: "",
      headline: "",
      destinationLink: "",
      callToAction: "",
      ...(existingCreative
        ? {
            creativeName: existingCreative?.name,
            instagramActorId:
              existingCreative.instagram_actor_id ||
              story?.instagram_actor_id ||
              wizardContext.instagramActorId ||
              "",
            imageHash:
              existingCreative.image_hash || linkData?.image_hash || "",
            imagePreviewUrl:
              existingCreative.image_url ||
              linkData?.picture ||
              existingCreative.thumbnail_url ||
              "",
            primaryMessage:
              linkData?.message ||
              existingCreative.body ||
              existingCreative.message ||
              "",
            headline:
              linkData?.name || linkData?.title || existingCreative.title || "",
            destinationLink:
              linkData?.link || existingCreative.object_url || "",
            callToAction:
              linkData?.call_to_action?.type ||
              existingCreative.call_to_action_type ||
              "SIGN_UP",
          }
        : {}),
      ...wizardContext.creativeDraft,
    },
  });
  const form = watch();
  // Uploads and account lookups can update several form values together.
  const setForm = useCallback(
    (update: React.SetStateAction<CreativeFormState>) => {
      const previous = getValues();
      const next = typeof update === "function" ? update(previous) : update;
      (Object.keys(next) as (keyof CreativeFormState)[]).forEach((key) => {
        if (next[key] !== previous[key]) {
          setValue(key, next[key], { shouldDirty: true, shouldValidate: true });
        }
      });
    },
    [getValues, setValue]
  );
  const fieldError = (name: keyof CreativeFormState) =>
    errors[name] && (
      <p
        id={`${name}-error`}
        role="alert"
        className="mt-1 text-md text-red-500"
      >
        {errors[name]?.message}
      </p>
    );

  const savedForm = useRef<CreativeFormState | null>(
    existingCreative || wizardContext.creativeDraft ? form : null
  );
  useEffect(() => {
    if (!isSnapchat || !isEdit || !existingCreative) return;
    const media = existingCreative.top_snap_media;
    reset({
      ...getValues(),
      creativeName: existingCreative.name || "",
      mediaType: existingCreative.media_type || media?.type || "",
      topSnapMediaId: existingCreative.top_snap_media_id || media?.id || "",
      imagePreviewUrl:
        existingCreative.image_url ||
        existingCreative.thumbnail_url ||
        media?.media_url ||
        "",
      headline: existingCreative.headline || "",
      brandName: existingCreative.brand_name || "",
      callToAction: existingCreative.call_to_action || "",
      profileId: existingCreative.profile_id || "",
      properties:
        typeof existingCreative.properties === "string"
          ? existingCreative.properties
          : "",
    });
    setCampaignWizardContext({ creativeId: existingCreative.id });
  }, [isSnapchat, isEdit, existingCreative, getValues, reset]);
  const [isHashing, setIsHashing] = useState(false);
  const [imageError, setImageError] = useState("");
  const submitError = errors.root?.server?.message;
  const setSubmitError = (message: string) => {
    if (message) setError("root.server", { type: "server", message });
    else clearErrors("root.server");
  };
  const [submitSuccess, setSubmitSuccess] = useState("");
  const canLoadPublicProfiles = Boolean(
    isSnapchat && !isEdit && organizationId && activeConnectionId && entityId
  );
  const {
    currentData: publicProfilesResponse,
    isFetching: isLoadingPublicProfiles,
    error: publicProfilesError,
    refetch: reloadPublicProfiles,
  } = useSnapchatPublicProfileQuery(
    { organizationId, connectionId: activeConnectionId, entityId },
    { skip: !canLoadPublicProfiles, refetchOnMountOrArgChange: true }
  );
  const [publicProfiles, setPublicProfiles] = useState<
    { id: string; displayName?: string; snapUserName?: string }[]
  >([]);
  const [profileError, setProfileError] = useState("");
  useEffect(() => {
    if (!isSnapchat || isEdit) return;
    const response = publicProfilesResponse;
    const error = publicProfilesError as
      | { data?: { message?: string }; message?: string }
      | undefined;
    const profiles =
      canLoadPublicProfiles && !error && response?.success !== false
        ? (response?.data?.publicProfiles || []).filter(
            (profile: { id?: string }) => profile.id
          )
        : [];
    setPublicProfiles(profiles);
    setForm((previous) => ({
      ...previous,
      profileId: profiles[0]?.id || "",
    }));
    setProfileError(
      !canLoadPublicProfiles
        ? "Organization or connection details are missing. Please reopen campaign creation."
        : error
        ? error.data?.message ||
          error.message ||
          "Unable to load public profiles."
        : response?.success === false
        ? response.message || "Unable to load public profiles."
        : response && !profiles.length
        ? "No Snapchat public profiles were returned for this organization."
        : ""
    );
  }, [
    isSnapchat,
    isEdit,
    canLoadPublicProfiles,
    publicProfilesResponse,
    publicProfilesError,
    setForm,
  ]);

  const {
    currentData: instagramAccountDetails,
    isFetching: isFetchingInstagramAccount,
    isError: isInstagramAccountError,
  } = useGetInstagramAccountDetailsQuery(
    { entityId, connectionId: activeConnectionId, pageId },
    {
      skip:
        shouldUpdate ||
        !isInstagramCampaign ||
        !entityId ||
        !activeConnectionId ||
        !pageId,
    }
  );
  const fetchedInstagramActorId =
    instagramAccountDetails?.data?.instagramBusinessAccount?.instagramActorId;

  useEffect(() => {
    if (!fetchedInstagramActorId) return;

    const instagramActorId = String(fetchedInstagramActorId);
    setForm((prev) => ({ ...prev, instagramActorId }));
    setCampaignWizardContext({ instagramActorId });
  }, [fetchedInstagramActorId, setForm]);

  const [createAdCreative, { isLoading: isCreatingCreative }] =
    useCreateAdCreativeMutation();
  const [updateAdCreative, { isLoading: isUpdatingCreative }] =
    useUpdateAdCreativeCampaignMutation();
  const [uploadCampaignImage] = useUploadCampaignImageMutation();
  const [updateSnapchatCreatives, { isLoading: isUpdatingSnapchatCreative }] =
    useUpdateSnapchatCreativesMutation();

  const handleReplaceClick = () => {
    fileInputRef.current?.click();
  };

  const ensureSnapchatMedia = async (mediaType: string) => {
    const context = {
      connectionId: activeConnectionId,
      tenantId: authContext?.tenantId || user?.userData?.tenantId,
      entityId,
      createdByUserId:
        authContext?.userId || user?.userData?.user?.id || user?.userData?.id,
      adAccountId,
    };
    if (Object.values(context).some((value) => !value))
      throw new Error(
        "Campaign or login details are missing. Please reopen the campaign."
      );
    if (!form.creativeName.trim() || !mediaType)
      throw new Error(
        "Please enter the creative name and select a media type."
      );
    const key = JSON.stringify({
      ...context,
      name: form.creativeName.trim(),
      type: mediaType,
    });
    if (pendingSnapchatMedia.current?.key === key)
      return pendingSnapchatMedia.current.id;
    pendingSnapchatMedia.current = null;
    const created = await createSnapchatMedia({
      ...context,
      name: form.creativeName.trim(),
      type: mediaType,
    }).unwrap();
    const mediaData = created?.data?.data;
    const mediaEntry = mediaData?.media?.[0];
    if (
      created?.success === false ||
      mediaData?.request_status === "ERROR" ||
      mediaEntry?.sub_request_status === "ERROR"
    ) {
      throw new Error(created?.message || "Failed to create Snapchat media.");
    }
    const mediaId = mediaEntry?.media?.id;
    if (!mediaId)
      throw new Error("Create media response did not contain a media ID.");

    pendingSnapchatMedia.current = { key, id: mediaId };
    return mediaId;
  };

  const handleMediaTypeChange = async (mediaType: string) => {
    if (isHashing) return;
    clearImage();
    pendingSnapchatMedia.current = null;
    setForm((previous) => ({ ...previous, mediaType }));
    if (!(await trigger(["creativeName", "mediaType"], { shouldFocus: true })))
      return;
    setIsHashing(true);
    try {
      await ensureSnapchatMedia(mediaType);
    } catch (error: any) {
      setImageError(
        error?.data?.message ||
          error?.message ||
          "Failed to create Snapchat media."
      );
    } finally {
      setIsHashing(false);
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;
    if (isHashing || uploadInProgress.current) return;
    if (isSnapchat) {
      uploadInProgress.current = true;
      if (
        !(await trigger(["creativeName", "mediaType"], { shouldFocus: true }))
      ) {
        e.target.value = "";
        uploadInProgress.current = false;
        return;
      }
      setImageError("");
      setSubmitError("");
      setSubmitSuccess("");
      setIsHashing(true);
      try {
        const context = {
          connectionId: activeConnectionId,
          tenantId: authContext?.tenantId || user?.userData?.tenantId,
          entityId,
          createdByUserId:
            authContext?.userId ||
            user?.userData?.user?.id ||
            user?.userData?.id,
          adAccountId,
        };
        if (Object.values(context).some((value) => !value))
          throw new Error(
            "Campaign or login details are missing. Please reopen the campaign."
          );
        if (!form.creativeName.trim() || !form.mediaType)
          throw new Error(
            "Please enter the creative name and select a media type before uploading."
          );
        let uploadFile = file;
        if (form.mediaType === "IMAGE") {
          const prepared = await prepareImage(file);
          if (!prepared) return;
          uploadFile = prepared;
        }
        if (form.mediaType === "VIDEO" && !file.type.startsWith("video/"))
          throw new Error("Please select a video for VIDEO media.");
        setForm((previous) => ({
          ...previous,
          topSnapMediaId: "",
          imageFileName: null,
          imagePreviewUrl: "",
        }));
        setCampaignWizardContext({ topSnapMediaId: null });
        const mediaId = await ensureSnapchatMedia(form.mediaType);
        const formData = new FormData();
        formData.append("ConnectionId", activeConnectionId);
        formData.append("entityId", entityId);
        formData.append("File", uploadFile);
        pendingSnapchatMedia.current = null;
        const uploaded = await uploadSnapchatMedia({
          mediaId,
          formData,
        }).unwrap();
        const uploadData = uploaded?.data?.data;
        const result = uploadData?.result;
        if (
          uploaded?.success === false ||
          uploadData?.request_status === "ERROR" ||
          result?.media_status !== "READY" ||
          !result?.id
        ) {
          throw new Error(
            uploaded?.success === false
              ? uploaded.message
              : "Snapchat media upload did not return a ready media ID. Please try again."
          );
        }
        if (snapchatPreviewUrl.current)
          URL.revokeObjectURL(snapchatPreviewUrl.current);
        snapchatPreviewUrl.current = uploadFile.type.startsWith("image/")
          ? URL.createObjectURL(uploadFile)
          : "";
        setForm((previous) => ({
          ...previous,
          topSnapMediaId: result.id,
          imageFileName: uploadFile.name,
          imagePreviewUrl: snapchatPreviewUrl.current,
        }));
        setCampaignWizardContext({ topSnapMediaId: result.id });
      } catch (error: any) {
        setImageError(
          error?.data?.message ||
            error?.message ||
            "Failed to upload Snapchat media."
        );
      } finally {
        uploadInProgress.current = false;
        setIsHashing(false);
        e.target.value = "";
      }
      return;
    }

    setSubmitError("");
    setImageError("");
    setSubmitSuccess("");
    setIsHashing(true);

    try {
      const processedFile = await prepareImage(file);
      if (!processedFile) return;

      const formData = new FormData();

      if (activeConnectionId) {
        formData.append("ConnectionId", activeConnectionId);
      }

      const entityId = authContext?.entityId || user?.userData?.entityId;

      if (entityId) {
        formData.append("EntityId", entityId);
      }

      if (adAccountId) {
        formData.append("AdAccountId", adAccountId.replace(/^act_/, ""));
      }

      formData.append("Image", processedFile);

      const response = await uploadCampaignImage(formData).unwrap();

      if (!response?.data?.imageHash) {
        throw new Error(
          "Image upload did not return an image hash. Please try again."
        );
      }

      setForm((prev) => ({
        ...prev,
        imageHash: response.data.imageHash,
        imagePreviewUrl: response.data.url || "",
        imageFileName: processedFile.name,
      }));
    } catch (err: any) {
      setImageError(
        err?.data?.message ||
          err?.data?.detail ||
          err?.message ||
          "Failed to upload the selected image. Please try again."
      );
    } finally {
      setIsHashing(false);

      // Reset input so selecting the same file
      // again triggers onChange
      e.target.value = "";
    }
  };
  const clearImage = () => {
    setImageError("");
    if (isSnapchat) {
      setCampaignWizardContext({ topSnapMediaId: null });
      if (snapchatPreviewUrl.current)
        URL.revokeObjectURL(snapchatPreviewUrl.current);
      snapchatPreviewUrl.current = "";
    }
    setForm((prev) => ({
      ...prev,
      ...(isSnapchat ? { topSnapMediaId: "" } : {}),
      imageFileName: null,
      imageHash: "",
      imagePreviewUrl: "",
    }));
  };
  const handleCreateAdCreative = async () => {
    if (
      isCreatingCreative ||
      isUpdatingCreative ||
      isUpdatingSnapchatCreative ||
      isCreatingSnapchatCreative ||
      isHashing
    )
      return;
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
      router.push(
        `/crm/dashboard/campaigns/allCampaigns/create/campaignStep4?IsEdit=${isEdit}`
      );
      return;
    }
    if (isReadOnly) {
      router.push(
        "/crm/dashboard/campaigns/allCampaigns/create/campaignStep4?IsEdit=true"
      );
      return;
    }
    setSubmitError("");
    if (isSnapchat && isEdit) {
      if (
        snapchatCampaignDetails.isFetching ||
        snapchatCampaignDetails.isError ||
        !existingCreative?.id
      ) {
        return setSubmitError(
          "Snapchat creative details are unavailable. Please wait or reload the campaign."
        );
      }
      if (!(await trigger("creativeName", { shouldFocus: true }))) return;
      const modifiedByUserId =
        authContext?.userId || user?.userData?.user?.id || user?.userData?.id;
      if (!activeConnectionId || !entityId || !modifiedByUserId) {
        return setSubmitError(
          "Connection or user details are missing. Please reopen the campaign."
        );
      }
      try {
        const response = await updateSnapchatCreatives({
          connectionId: activeConnectionId,
          entityId,
          creativeId: existingCreative.id,
          name: form.creativeName.trim(),
          modifiedByUserId,
        }).unwrap();
        if (response?.success === false)
          throw new Error(
            response.message || "Failed to update the Snapchat creative."
          );
        setCampaignWizardContext({
          creativeId: existingCreative.id,
          creativeDraft: form,
        });
        savedForm.current = form;
        router.push(
          "/crm/dashboard/campaigns/allCampaigns/create/campaignStep4?IsEdit=true"
        );
      } catch (error: any) {
        setSubmitError(
          error?.data?.message ||
            error?.data?.detail ||
            error?.message ||
            "Failed to update the Snapchat creative. Please try again."
        );
      }
      return;
    }
    if (!(await trigger(undefined, { shouldFocus: true }))) return;
    if (isSnapchat) {
      const context = {
        connectionId: activeConnectionId,
        tenantId: authContext?.tenantId || user?.userData?.tenantId,
        entityId,
        createdByUserId:
          authContext?.userId || user?.userData?.user?.id || user?.userData?.id,
        adAccountId,
      };
      if (
        Object.values(context).some((value) => !value) ||
        !leadFormId ||
        !wizardContext.objectiveV2Type
      ) {
        setSubmitError(
          "Campaign or lead form details are missing. Please complete the previous steps."
        );
        return;
      }
      if (
        isLoadingPublicProfiles ||
        !publicProfiles.some((profile) => profile.id === form.profileId)
      ) {
        setSubmitError(
          profileError ||
            "Please select a Snapchat public profile after profiles finish loading."
        );
        return;
      }
      const topSnapMediaId = form.topSnapMediaId;
      try {
        const response = await addSnapchatAdCreativeCampaign({
          ...context,
          name: form.creativeName.trim(),
          type: "LEAD_GENERATION",
          topSnapMediaId,
          headline: form.headline.trim(),
          brandName: form.brandName.trim(),
          callToAction: form.callToAction,
          profileId: form.profileId,
          leadGenerationFormId: leadFormId,
          properties: form.properties,
        }).unwrap();
        if (response?.success === false)
          throw new Error(
            response.message || "Failed to create the Snapchat creative."
          );
        const data = response?.data ?? response;
        const creativeId =
          data?.creativeId ??
          data?.id ??
          data?.data?.creatives?.[0]?.creative?.id;
        if (!creativeId)
          throw new Error(
            "Creative was created but no creative ID was returned."
          );
        setCampaignWizardContext({
          creativeId,
          creativeDraft: form,
          profileId: form.profileId,
        });
        savedForm.current = form;
        router.push(
          "/crm/dashboard/campaigns/allCampaigns/create/campaignStep4"
        );
      } catch (error: any) {
        setSubmitError(
          error?.data?.message ||
            error?.message ||
            "Failed to create the Snapchat creative."
        );
      }
      return;
    }
    if (shouldUpdate) {
      if (isUpdatingCreative) return;
      setSubmitError("");
      const creativeId = existingCreative?.id || wizardContext.creativeId;
      if (!creativeId || !activeConnectionId || !entityId) {
        setSubmitError(
          "Creative, connection or entity ID is missing. Please reopen the campaign."
        );
        return;
      }
      const imageChanged = form.imageHash !== savedForm.current?.imageHash;
      if (imageChanged && !form.imageHash) {
        setImageError("Please upload a replacement image before saving.");
        return;
      }
      try {
        await updateAdCreative({
          creativeId,
          connectionId: activeConnectionId,
          entityId,
          name: form.creativeName.trim(),
          ...(imageChanged ? { imageHash: form.imageHash } : {}),
          modifiedByUserId:
            authContext?.userId ||
            user?.userData?.user?.id ||
            user?.userData?.id,
        }).unwrap();
        setCampaignWizardContext({ creativeId, creativeDraft: form });
        savedForm.current = form;
        router.push(
          "/crm/dashboard/campaigns/allCampaigns/create/campaignStep4?IsEdit=true"
        );
      } catch (error: any) {
        setSubmitError(
          error?.data?.message ||
            error?.data?.detail ||
            "Failed to update the creative. Please try again."
        );
      }
      return;
    }
    setSubmitError("");
    setSubmitSuccess("");

    if (!leadFormId) {
      setSubmitError(
        "Lead form ID is missing. Please return to Step 1 and create the instant form again."
      );
      return;
    }

    const payload = {
      connectionId: activeConnectionId,
      tenantId: authContext?.tenantId || user?.userData?.tenantId,
      entityId: authContext?.entityId || user?.userData?.entityId,
      createdByUserId: authContext?.userId || user?.userData?.id,
      leadGenFormId: leadFormId,
      platform: platform,
      name: form.creativeName,
      pageId: pageId,
      adAccountId: adAccountId?.replace(/^act_/, ""),
      ...(isInstagramCampaign && form.instagramActorId
        ? { instagramActorId: form.instagramActorId }
        : {}),
      imageHash: form.imageHash,
      message: form.primaryMessage,
      headline: form.headline,
      link: form.destinationLink,
      callToActionType: form.callToAction,
    };

    try {
      const response = await createAdCreative(payload).unwrap();

      savedForm.current = form;
      setCampaignWizardContext({
        creativeDraft: form,
        creativeId:
          response?.data?.creativeId ||
          response?.creativeId ||
          response?.id ||
          response?.creative_id,
      });

      setSubmitSuccess("Ad creative created successfully.");
      router.push("/crm/dashboard/campaigns/allCampaigns/create/campaignStep4");
    } catch (error: any) {
      setSubmitError(
        error?.data?.message ||
          error?.data?.detail ||
          "Failed to create the ad creative. Please try again."
      );
    }
  };

  if (isEdit && isSnapchat && snapchatCampaignDetails.isFetching) {
    return <CampaignDetailsLoader />;
  }

  return (
    <>
      {cropDialog}
      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Main form card */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex gap-4">
              <div className="flex items-center justify-center w-8 h-8 rounded bg-gray-100 text-gray-600 text-sm font-medium shrink-0 mt-1">
                3
              </div>
              <div>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                  Step 3 of 4
                </p>
                <h2 className="text-lg font-semibold text-gray-900">
                  Create the Ad Creative
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Combine the lead form, copy and image into the customer-facing
                  ad.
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
              {!isSnapchat && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                      <span className="text-red-500">*</span>
                      Ad account ID
                      <InfoTooltip text="The ID of the selected Facebook Ad Account used for this campaign" />
                    </label>
                    <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 select-all h-[42px] flex items-center truncate">
                      {adAccountId || "Not set"}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Autofilled from the campaign shell.
                    </p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-900 mb-1">
                      Page ID
                    </label>
                    <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 select-all h-[42px] flex items-center truncate">
                      {pageId || "Not set"}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Filled from step 2.
                    </p>
                  </div>
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                      <span className="text-red-500">*</span>
                      Lead form ID
                      <InfoTooltip text="The unique ID of the lead form associated with this campaign" />
                    </label>
                    <div className="w-full border border-gray-200 rounded-lg p-2.5 text-sm bg-gray-50 text-gray-500 select-all h-[42px] flex items-center truncate">
                      {leadFormId || "Not set"}
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Returned by step 1 API response.
                    </p>
                  </div>
                </div>
              )}

              {/* Instagram account */}
              {isInstagramCampaign && (
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Instagram actor ID
                    <InfoTooltip text="The ID of the Instagram account used to represent the ad" />
                  </label>
                  <Input
                    type="text"
                    {...register("instagramActorId")}
                    aria-invalid={Boolean(errors.instagramActorId)}
                    aria-describedby="instagramActorId-error"
                    placeholder="17841400000000000"
                    disabled={shouldUpdate || isFetchingInstagramAccount}
                  />
                  {fieldError("instagramActorId")}
                  <p className="text-xs text-gray-500 mt-1">
                    {isFetchingInstagramAccount
                      ? "Loading the linked Instagram account..."
                      : isInstagramAccountError
                      ? "Could not load the linked Instagram account. Enter the actor ID manually."
                      : "Autofilled from the Instagram account linked to the selected page."}
                  </p>
                </div>
              )}

              {/* Creative name & image hash */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Creative name
                    <InfoTooltip text="Enter a name to easily identify and manage the ad creative." />
                  </label>
                  <Input
                    type="text"
                    {...register("creativeName")}
                    aria-invalid={Boolean(errors.creativeName)}
                    aria-describedby="creativeName-error"
                    placeholder="e.g., Cardiology Consultation Ad"
                  />
                  {fieldError("creativeName")}
                </div>
                {isSnapchat && (
                  <div>
                    <div className="flex items-center gap-1.5 mb-0">
                      <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                        <span className="text-red-500">*</span>
                        Select Media Type
                        <InfoTooltip text="Choose the type of file to upload for your Snapchat ad." />
                      </label>
                    </div>

                    <Controller
                      name="mediaType"
                      control={control}
                      render={({ field }) => (
                        <Select
                          options={MEDIA_TYPE.map((type) => ({
                            label: type.trim(),
                            value: type.trim(),
                          }))}
                          value={field.value}
                          disabled={
                            isHashing || isReadOnly || (isSnapchat && isEdit)
                          }
                          onChange={handleMediaTypeChange}
                        />
                      )}
                    />
                    {fieldError("mediaType")}
                  </div>
                )}

                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    {isSnapchat ? "Upload ad media" : "Upload ad image"}
                    <InfoTooltip text="Upload the image that will be displayed in your advertisement." />
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="hidden"
                      {...register(isSnapchat ? "topSnapMediaId" : "imageHash")}
                    />
                    <input
                      ref={fileInputRef}
                      type="file"
                      // disabled={shouldUpdate}
                      accept={
                        isSnapchat
                          ? form.mediaType === "IMAGE"
                            ? "image/jpeg,image/png"
                            : form.mediaType === "VIDEO"
                            ? "video/*"
                            : undefined
                          : "image/jpeg,image/png,image/webp"
                      }
                      onChange={handleImageSelect}
                      disabled={isSnapchat && isEdit}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={handleReplaceClick}
                      disabled={
                        isReadOnly || isHashing || (isSnapchat && isEdit)
                      }
                      aria-describedby={
                        imageError
                          ? "ad-image-help ad-image-error"
                          : "ad-image-help"
                      }
                      className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-md bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors h-[42px] disabled:opacity-60"
                    >
                      <Upload className="w-4 h-4" />
                      {isHashing
                        ? "Processing..."
                        : form.imageFileName
                        ? "Replace"
                        : "Upload"}
                    </button>
                    {form.imageFileName && (
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600 truncate max-w-[140px]">
                          {form.imageFileName}
                        </span>
                        <button
                          type="button"
                          onClick={clearImage}
                          disabled={isHashing || isUpdatingCreative}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  <p id="ad-image-help" className="text-xs text-gray-500 mt-1">
                    {isSnapchat
                      ? form.mediaType === "IMAGE"
                        ? "PNG or JPEG, maximum 5 MB. 9:16 images: minimum 720 x 1280 px. Landscape or square images: minimum 720 px on each side. Fit the full image with white space, or choose crop to fill. Output: 1080 x 1920 px without stretching."
                        : "Select a file matching your media type."
                      : String(platform).toLowerCase() === "facebook"
                      ? "JPG, PNG or WEBP. Maximum 4 MB. Fit or crop to 1080 x 1080 px (1:1)."
                      : "JPG, PNG or WEBP. Maximum 4 MB. Fit or crop to 1080 x 1920 px (9:16)."}
                  </p>
                  {imageError && (
                    <p
                      id="ad-image-error"
                      role="alert"
                      className="mt-2 text-sm text-red-700"
                    >
                      {imageError}
                    </p>
                  )}
                  {!imageError &&
                    fieldError(isSnapchat ? "topSnapMediaId" : "imageHash")}
                </div>
              </div>

              {/* Image hash */}
              {!isSnapchat && (
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Image hash
                    <InfoTooltip text="The unique identifier of the uploaded ad image used by Meta." />
                  </label>
                  <Input
                    type="text"
                    disabled
                    readOnly
                    value={form.imageHash}
                    placeholder="Generated after you upload an image"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Generated automatically from the selected image. Not
                    editable.
                  </p>
                </div>
              )}

              {/* Primary message */}
              {!isSnapchat && (
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Primary message
                    <InfoTooltip text="The main text displayed with your ad to engage your audience" />
                  </label>

                  <textarea
                    {...register("primaryMessage")}
                    aria-invalid={Boolean(errors.primaryMessage)}
                    aria-describedby="primaryMessage-error"
                    disabled={shouldUpdate}
                    rows={4}
                    maxLength={500}
                    placeholder="e.g., Book an appointment with our specialist today."
                    className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-[#1a2b4b] focus:border-[#1a2b4b] outline-none resize-none"
                  />
                  {fieldError("primaryMessage")}
                  <p className="text-xs text-gray-500 mt-1">
                    {form.primaryMessage.length}/500 characters
                  </p>
                </div>
              )}

              {/* Headline & Link */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Headline
                    <InfoTooltip text="The main title displayed with your ad." />
                  </label>

                  <Input
                    type="text"
                    {...register("headline")}
                    aria-invalid={Boolean(errors.headline)}
                    aria-describedby="headline-error"
                    disabled={shouldUpdate}
                    placeholder="e.g., Book Your Specialist Appointment"
                  />
                  {fieldError("headline")}
                </div>
                {isSnapchat && (
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                      {/* <span className="text-red-500">*</span> */}
                      Brand Name
                      <span className="font-normal text-gray-500">
                        (Optional)
                      </span>
                      <InfoTooltip text="The brand name displayed on the Snapchat ad." />
                    </label>

                    <Input
                      type="text"
                      {...register("brandName")}
                      aria-invalid={Boolean(errors.brandName)}
                      aria-describedby="brandName-error"
                      disabled={shouldUpdate}
                      placeholder="Enter Brand Name"
                    />
                    {fieldError("brandName")}
                  </div>
                )}

                {!isSnapchat && (
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                      <span className="text-red-500">*</span>
                      Destination link
                      <InfoTooltip text="The URL where users are redirected after clicking the ad." />
                    </label>

                    <Input
                      type="text"
                      {...register("destinationLink")}
                      aria-invalid={Boolean(errors.destinationLink)}
                      aria-describedby="destinationLink-error"
                      disabled={shouldUpdate}
                      placeholder="https://example.com/book-appointment"
                    />
                    {fieldError("destinationLink")}
                  </div>
                )}
              </div>

              {/* Call to action */}
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  {/* <span className="text-red-500">*</span> */}
                  Call to action
                  <span className="text-red-500">*</span>
                  <InfoTooltip text="The action button shown on the ad, such as Learn More, Sign Up, or Contact Us." />
                </label>

                <Controller
                  name="callToAction"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={[
                        { value: "SIGN_UP", label: "Sign Up" },
                        { value: "LEARN_MORE", label: "Learn More" },
                        { value: "GET_QUOTE", label: "Get Quote" },
                        { value: "APPLY_NOW", label: "Apply Now" },
                        { value: "SUBSCRIBE", label: "Subscribe" },
                        { value: "DOWNLOAD", label: "Download" },
                        { value: "GET_OFFER", label: "Get Offer" },
                      ]}
                      value={field.value}
                      disabled={shouldUpdate}
                      onChange={(value: string) => {
                        field.onChange(value);
                        void trigger("callToAction");
                      }}
                    />
                  )}
                />
                {fieldError("callToAction")}
              </div>
              {isSnapchat && (
                <div className="border-t border-gray-100 ">
                  <label
                    htmlFor="snapchat-properties"
                    className="mb-1 block text-sm font-medium text-gray-900"
                  >
                    Properties{" "}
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
              )}

              {isSnapchat && isEdit && snapchatCampaignDetails.isFetching && (
                <p role="status" className="text-sm text-gray-500">
                  Loading Snapchat creative...
                </p>
              )}
              {isSnapchat && isEdit && snapchatCampaignDetails.isError && (
                <div role="alert" className="text-sm text-red-600">
                  <p>Unable to load the Snapchat creative.</p>
                  <Button onClick={() => snapchatCampaignDetails.refetch()}>
                    Retry
                  </Button>
                </div>
              )}
              {isSnapchat && !isEdit && profileError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {profileError}
                  {canLoadPublicProfiles && (
                    <Button
                      type="button"
                      onClick={() => reloadPublicProfiles()}
                      disabled={isLoadingPublicProfiles}
                    >
                      Retry
                    </Button>
                  )}
                </div>
              )}
              {submitError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {submitError}
                </div>
              )}
              {submitSuccess && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                  {submitSuccess}
                </div>
              )}
            </fieldset>

            {/* Actions */}
            <div className="p-6 border-t border-gray-100 flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="dangerOutline"
                onClick={() => router.push("/crm/dashboard/campaigns")}
              >
                Cancel
              </Button>

              {isDraft && !isReadOnly ? (
                <Button
                  type="button"
                  onClick={handleCreateAdCreative}
                  disabled={
                    isCreatingCreative ||
                    isCreatingSnapchatCreative ||
                    isUpdatingCreative ||
                    isUpdatingSnapchatCreative ||
                    (isSnapchat &&
                      isEdit &&
                      snapchatCampaignDetails.isFetching) ||
                    isHashing ||
                    isFetchingInstagramAccount
                  }
                  variant="dangerOutline"
                >
                  {isCreatingCreative ||
                  isCreatingSnapchatCreative ||
                  isUpdatingCreative ||
                  isUpdatingSnapchatCreative
                    ? "Saving..."
                    : isEdit
                    ? "Next"
                    : "Save Draft"}
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={handleCreateAdCreative}
                  disabled={
                    isCreatingCreative ||
                    isCreatingSnapchatCreative ||
                    isUpdatingCreative ||
                    isUpdatingSnapchatCreative ||
                    (isSnapchat &&
                      isEdit &&
                      snapchatCampaignDetails.isFetching) ||
                    isHashing ||
                    isFetchingInstagramAccount
                  }
                  variant="danger"
                >
                  {isCreatingCreative ||
                  isCreatingSnapchatCreative ||
                  isUpdatingCreative ||
                  isUpdatingSnapchatCreative ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {isEdit ? "Updating..." : "Creating..."}
                    </>
                  ) : isEdit ? (
                    "Next"
                  ) : (
                    "Create ad creative"
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Right Preview Panel */}
        <div className="xl:col-span-1">
          <div className="sticky top-6">
            <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 ml-1">
              LIVE AD PREVIEW
            </p>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* Header (FB/IG alike) */}
              <div className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-medium text-gray-600 shrink-0">
                  {(pageId || "AD").slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 leading-tight">
                    {pageId || "Your Page"}
                  </h4>
                  <p className="text-xs text-gray-500">Sponsored</p>
                </div>
              </div>

              {/* Primary Message */}
              <div className="px-4 pb-3 text-sm text-gray-800">
                {form.primaryMessage || "Your ad message will appear here."}
              </div>

              {/* Image Placeholder */}

              <div
                className={`w-full ${
                  isSnapchat ? "aspect-[9/16]" : "aspect-[4/3]"
                } bg-gray-200 relative overflow-hidden flex items-center justify-center text-xs text-gray-400 text-center break-all`}
              >
                {form.imagePreviewUrl ? (
                  <img
                    src={form.imagePreviewUrl}
                    alt={form.creativeName || "Ad creative preview"}
                    className={`w-full h-full ${
                      isSnapchat ? "object-contain" : "object-cover"
                    }`}
                  />
                ) : (
                  <span className="text-xs text-gray-400 px-2 text-center">
                    No image uploaded
                  </span>
                )}
              </div>

              {/* Bottom Bar (Headline & CTA) */}
              <div className="bg-gray-50 p-4 border-t border-gray-100 flex items-center justify-between">
                <div className="pr-4 overflow-hidden">
                  <p className="text-[10px] text-gray-500 uppercase font-semibold mb-0.5 truncate">
                    {form.destinationLink.replace(/^https?:\/\//i, "") ||
                      "EXAMPLE.COM"}
                  </p>
                  <h5 className="font-bold text-gray-900 text-sm truncate">
                    {form.headline || "Your headline here"}
                  </h5>
                </div>
                <button className="px-4 py-1.5 bg-[#203046] text-white text-xs font-bold rounded shrink-0">
                  {form.callToAction.replace("_", " ")}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
