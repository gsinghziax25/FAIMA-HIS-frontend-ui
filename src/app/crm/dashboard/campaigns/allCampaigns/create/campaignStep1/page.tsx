"use client";

import CampaignDetailsLoader from "../CampaignDetailsLoader";

import { useEffect, useMemo, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import Select from "@/components/ui/Select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import {
  setCampaignWizardContext,
  getCampaignWizardContext,
} from "@/utils/campaignWizardContext";
import {
  useAddCampaignInstantFormMutation,
  useFacebookConnectionPagesQuery,
  useSubscribeLeadgenMutation,
  useSnapchatWebHookMutation,
  useGetCampaignsDetailsByIdQuery,
  useSnapchatCampaignDetailsQuery,
  useUpdateSnapchatInstantFormMutation,
} from "@/features/api/leadApi";
import QuestionsEditor from "./QuestionsEditor";
import { getInstagramActorId } from "@/utils/instagramActorId";
import {
  DEFAULT_QUESTIONS,
  InfoTooltip,
  toApiQuestion,
  type Question,
} from "../../constants";
import SnapchatCampaignsStep1, {
  buildSnapchatFormFields,
} from "../snapchatCampaignsSteps/snapchatCampaignsStep1";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";

function getCreatedLeadFormId(response: any) {
  const candidates = [
    response,
    response?.data,
    response?.data?.data,
    response?.form,
    response?.data?.form,
    response?.data?.data?.form,
    response?.instantForm,
    response?.data?.instantForm,
  ];

  for (const candidate of candidates) {
    const id =
      candidate?.leadGenerationFormId ??
      candidate?.form_id ??
      candidate?.formId ??
      candidate?.lead_gen_form_id ??
      candidate?.leadGenFormId ??
      candidate?.leadFormId ??
      candidate?.instantFormId ??
      candidate?._id ??
      candidate?.id;

    if (id !== undefined && id !== null && String(id).trim()) {
      return String(id);
    }
  }

  return null;
}

export default function CampaignIndentFormStep1() {
  const { data: specialityMasterData, isFetching: isLoadingSpecialties } =
    useSpecialityMasterQuery({});
  const specialtyOptions = useMemo(() => {
    const data = specialityMasterData?.data;
    if (!Array.isArray(data)) return [];
    const names = data
      .map((item: { specialityName?: string }) => item.specialityName?.trim())
      .filter(Boolean) as string[];
    return [...new Set(names)].map((name) => ({ label: name, value: name }));
  }, [specialityMasterData]);

  const step1Ref = useRef<{
    validate: () => Promise<boolean>;
    getValues: () => {
      formName: string;
      title: string;
      description: string;
      specialty: string[];
      formFields: { type: string; checked: boolean; required?: boolean }[];
      privacyPolicyUrl: string;
      legalDisclosures: { title: string; description: string };
      defaultEndPage: {
        headline: string;
        description: string;
        endPageProperties: { callToAction: string; url: string }[];
      };
    };
    // eslint-disable-next-line no-unused-vars -- Parameter name documents the ref method's type.
    submit: (context: Record<string, unknown>) => Promise<unknown>;
  } | null>(null);
  const [isSavingSnapchat, setIsSavingSnapchat] = useState(false);
  const pendingSnapchatForm = useRef<{ key: string; id: string } | null>(null);
  const router = useRouter();
  const { user } = useAuth();
  const authContext = getAuthContext();
  const wizardContext = getCampaignWizardContext();

  const searchParams = useSearchParams();
  const editCampaignId =
    searchParams.get("campaignId") || searchParams.get("id");
  const isEditParam = searchParams.get("IsEdit") || searchParams.get("isEdit");
  const isEdit =
    isEditParam !== null ? isEditParam === "true" : Boolean(editCampaignId);
  const activeConnectionId =
    searchParams.get("connectionId") || wizardContext.activeConnectionId;
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const [prefilledCampaign, setPrefilledCampaign] = useState<string | null>(
    null
  );
  const platform =
    searchParams.get("platform") || wizardContext.platform || "facebook";
  const isSnapchat = platform?.toLowerCase() === "snapchat";
  const isMeta = ["facebook", "instagram"].includes(platform.toLowerCase());

  const [addInstantCampaign, { isLoading: isCreatingCampaign }] =
    useAddCampaignInstantFormMutation();

  const [subscribeLeadgen, { isLoading: isSubscribeLeadgen }] =
    useSubscribeLeadgenMutation();
  const [registerSnapchatWebhook] = useSnapchatWebHookMutation();
  const [
    updateSnapchatInstantForm,
    { isLoading: isUpdatingSnapchatInstantForm },
  ] = useUpdateSnapchatInstantFormMutation();
  const isSaving =
    isCreatingCampaign ||
    isSubscribeLeadgen ||
    isSavingSnapchat ||
    isUpdatingSnapchatInstantForm;

  const {
    register,
    control,
    watch,
    getValues,
    reset,
    trigger,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    defaultValues: {
      facebookPage: "",
      formName: "",
      specialty: [] as string[],
      privacyPolicyUrl: "",
      linkText: "",
      followUpUrl: "",
      questions: DEFAULT_QUESTIONS as Question[],
    },
  });
  const formData = watch();
  const questions = formData.questions;
  const facebookPageOption = formData.facebookPage;
  const errorClass = "mt-1 text-xs text-red-500";
  const showInlineError = (message: string) => {
    setError("root.server", { type: "server", message });
  };

  const genericCampaignDetails = useGetCampaignsDetailsByIdQuery(
    { campaignId: editCampaignId, entityId, connectionId: activeConnectionId },
    {
      skip: !isMeta || !editCampaignId || !entityId || !activeConnectionId,
      refetchOnMountOrArgChange: true,
    }
  );
  const snapchatCampaignDetails = useSnapchatCampaignDetailsQuery(
    { campaignId: editCampaignId, entityId, connectionId: activeConnectionId },
    {
      skip: !isSnapchat || !editCampaignId || !entityId || !activeConnectionId,
      refetchOnMountOrArgChange: true,
    }
  );
  const {
    currentData: campaignDetailsData,
    isFetching: isLoadingCampaignDetails,
    isError: isCampaignDetailsError,
    refetch: refetchCampaignDetails,
  } = isSnapchat ? snapchatCampaignDetails : genericCampaignDetails;

  const isReadOnly = isEdit && !isSnapchat;

  useEffect(() => {
    if (campaignDetailsData?.data && isEdit) {
      const details = campaignDetailsData.data;
      setCampaignWizardContext({
        campaignDetails: details,
        campaignId: editCampaignId,
        isEdit,
        activeConnectionId,
        adSetId:
          (isSnapchat ? details.adSquads : details.adSets)?.[0]?.id || null,
        creativeId:
          (isSnapchat ? details.creatives : details.adCreatives)?.[0]?.id ||
          null,
        adId: details.ads?.[0]?.id || null,
        leadFormId: details.instantForms?.[0]?.id || null,
        adSetDraft: null,
        creativeDraft: null,
        adDraft: null,
      });
    }
  }, [
    campaignDetailsData,
    isEdit,
    editCampaignId,
    activeConnectionId,
    isSnapchat,
  ]);

  useEffect(() => {
    if (!editCampaignId || prefilledCampaign === editCampaignId) return;
    if (!campaignDetailsData?.data) return;
    if (campaignDetailsData?.data?.instantForms?.[0]) {
      const form = campaignDetailsData.data.instantForms[0];
      const pageId =
        form.page_id ||
        form.pageId ||
        campaignDetailsData.data.adSets?.[0]?.promoted_object?.page_id;
      const specialtyQuestion = form.questions?.find(
        (question: any) =>
          question.type === "CUSTOM" && question.key === "speciality"
      );
      const legacySpecialty = form.tracking_parameters?.find((parameter: any) =>
        ["speciality", "specialty"].includes(parameter.key || parameter.name)
      )?.value;
      const prev = getValues();
      const values = {
        ...prev,
        formName: form.name || prev.formName,
        privacyPolicyUrl: form.privacy_policy_url || prev.privacyPolicyUrl,
        followUpUrl: form.follow_up_action_url || prev.followUpUrl,
        linkText: form.privacy_policy_link_text || prev.linkText,
        facebookPage: pageId ? String(pageId) : prev.facebookPage,
        specialty: Array.isArray(specialtyQuestion?.options)
          ? specialtyQuestion.options
              .map((option: any) =>
                typeof option === "string" ? option : option.value
              )
              .filter(Boolean)
          : legacySpecialty
          ? [String(legacySpecialty)]
          : prev.specialty,
      };

      if (form.questions && form.questions.length > 0) {
        const updatedQuestions: Question[] = form.questions
          .filter(
            (question: any) =>
              !(question.type === "CUSTOM" && question.key === "speciality")
          )
          .map((apiQ: any, index: number) => {
            const defaults = DEFAULT_QUESTIONS.find(
              (q) => q.type === apiQ.type
            );
            return {
              ...defaults,
              id: String(apiQ.id || `api-question-${index}`),
              type: apiQ.type || "CUSTOM",
              label: apiQ.label || defaults?.label || "",
              checked: true,
              required: apiQ.required ?? defaults?.required ?? false,
              customKey: apiQ.key,
              options: Array.isArray(apiQ.options)
                ? apiQ.options.join(", ")
                : apiQ.options || "",
              min: apiQ.min,
              max: apiQ.max,
              step: apiQ.step,
              dataSource: apiQ.dataSource,
            };
          });
        values.questions = updatedQuestions;
      }
      reset(values);
    }
    setPrefilledCampaign(editCampaignId);
  }, [
    campaignDetailsData,
    editCampaignId,
    prefilledCampaign,
    getValues,
    reset,
  ]);

  const {
    data: getFacebookPageList,
    isFetching: isLoadingGetFacebookPageList,
  } = useFacebookConnectionPagesQuery(
    { entityId, connectionId: activeConnectionId },
    { skip: isSnapchat || !entityId || !activeConnectionId }
  );

  const facebookPageOptions = useMemo(() => {
    const accounts = getFacebookPageList?.data?.pages || [];
    return accounts.map((account: any) => ({
      label:
        account?.name ||
        account?.account_name ||
        account?.page_name ||
        "Unnamed account",
      value: account.id,
    }));
  }, [getFacebookPageList]);

  const selectedPageName =
    facebookPageOptions.find(
      (option: { label: string; value: string }) =>
        option.value === facebookPageOption
    )?.label || "Your Facebook Page";

  const buildApiPayload = () => {
    const pageId = facebookPageOption || formData.facebookPage;
    const hasSingleSpecialty = formData.specialty.length === 1;
    setCampaignWizardContext({ pageId });

    return {
      connectionId: activeConnectionId,
      tenantId: authContext?.tenantId || user?.userData?.tenantId,
      entityId,
      createdByUserId: authContext?.userId || user?.userData?.id,
      platform: platform.toLowerCase(),
      pageId,
      name: formData.formName,
      questions: [
        ...questions
          .filter(
            (q) =>
              q.checked &&
              !(q.type === "CUSTOM" && q.customKey === "speciality")
          )
          .map(toApiQuestion),
        ...(hasSingleSpecialty
          ? []
          : [
              {
                type: "CUSTOM",
                key: "speciality",
                label: "Select your speciality",
                options: formData.specialty.map((name) => ({
                  key: name,
                  value: name,
                })),
              },
            ]),
      ],
      ...(hasSingleSpecialty && {
        tracking_parameters: [
          { key: "speciality", value: formData.specialty[0] },
        ],
      }),
      trackingParameters: [
        {
          name: "SOURCE",
          value:
            platform === "facebook"
              ? "FACEBOOK"
              : platform === "instagram"
              ? "INSTAGRAM"
              : "",
        },
      ],
      privacyPolicyUrl: formData.privacyPolicyUrl,
      privacyPolicyLinkText: formData.linkText,
      followUpActionUrl: formData.followUpUrl,
    };
  };

  const handleSubmitStep1 = async () => {
    if (isSaving) return;
    clearErrors("root");
    if (!isEdit || isSnapchat) {
      const isValid = isSnapchat
        ? await step1Ref.current?.validate()
        : await trigger(undefined, { shouldFocus: true });
      if (!isValid) return;
    }
    const instantForms = campaignDetailsData?.data?.instantForms;
    if (isEdit && (isLoadingCampaignDetails || !campaignDetailsData?.data)) {
      return showInlineError(
        "Campaign details are not available yet. Please wait or reload the campaign."
      );
    }
    const formId = instantForms?.[0]?.id;
    if (isEdit && !formId) {
      return showInlineError(
        "No instant form is available for this campaign. Instant forms must be created during campaign creation."
      );
    }
    if (!activeConnectionId || !entityId) {
      return showInlineError(
        "Instant form, connection or entity ID is missing. Please reload the campaign."
      );
    }
    if (isEdit) {
      if (isSnapchat) {
        const values = step1Ref.current?.getValues();
        const modifiedByUserId =
          authContext?.userId || user?.userData?.user?.id || user?.userData?.id;
        if (!values || !modifiedByUserId) {
          return showInlineError(
            "Form data or user ID is missing. Please reload the campaign."
          );
        }
        try {
          const response = await updateSnapchatInstantForm({
            connectionId: activeConnectionId,
            entityId,
            formId,
            name: values.formName.trim(),
            title: values.title,
            description: values.description,
            formFields: buildSnapchatFormFields(
              values.formFields,
              values.specialty
            ),
            privacyPolicyUrl: values.privacyPolicyUrl,
            legalDisclosures: values.legalDisclosures,
            defaultEndPage: values.defaultEndPage,
            modifiedByUserId,
          }).unwrap();
          if (response?.success === false) {
            throw new Error(
              response.message || "Failed to update the Snapchat instant form."
            );
          }
        } catch (error: any) {
          return showInlineError(
            error?.data?.message ||
              error?.data?.detail ||
              error?.message ||
              "Failed to update the Snapchat instant form. Please try again."
          );
        }
      }
      setCampaignWizardContext({
        formId,
        leadFormId: formId,
        pageId: facebookPageOption || formData.facebookPage,
        activeConnectionId,
        isEdit,
      });
      const nextParams = new URLSearchParams({
        IsEdit: "true",
        connectionId: activeConnectionId,
      });
      if (editCampaignId) nextParams.set("id", editCampaignId);
      router.push(
        `/crm/dashboard/campaigns/allCampaigns/create/campaignStep2?${nextParams}`
      );
      return;
    }
    if (isSnapchat) {
      setIsSavingSnapchat(true);
      try {
        const context = {
          connectionId: activeConnectionId,
          tenantId: authContext?.tenantId || user?.userData?.tenantId,
          entityId,
          createdByUserId: authContext?.userId || user?.userData?.id,
        };
        const pendingKey = JSON.stringify([
          context,
          wizardContext.adAccountId,
          wizardContext.campaignId,
        ]);
        let createdLeadFormId =
          pendingSnapchatForm.current?.key === pendingKey
            ? pendingSnapchatForm.current.id
            : null;
        if (!createdLeadFormId) {
          const response = (await step1Ref.current?.submit({
            ...context,
            adAccountId: wizardContext.adAccountId,
          })) as
            | {
                success?: boolean;
                message?: string;
                data?: {
                  leadGenerationFormId?: string;
                  data?: {
                    lead_generation_forms?: {
                      lead_generation_form?: { id?: string };
                    }[];
                  };
                };
              }
            | undefined;
          if (response?.success === false) {
            throw new Error(
              response.message || "Failed to create the Snapchat instant form."
            );
          }
          createdLeadFormId =
            response?.data?.leadGenerationFormId ||
            response?.data?.data?.lead_generation_forms?.[0]
              ?.lead_generation_form?.id ||
            null;
          if (!createdLeadFormId) {
            throw new Error(
              "Instant form was created but no lead form ID was returned."
            );
          }
          pendingSnapchatForm.current = {
            key: pendingKey,
            id: createdLeadFormId,
          };
        }
        const webhookResponse = await registerSnapchatWebhook({
          leadGenerationId: createdLeadFormId,
          ...context,
          // webhookUrl:
          //   "https://aptitude-encrust-rosy.ngrok-free.dev/api/campaign/snapchat/lead-webhook",
          webhookUrl: `https://${
            window.location.hostname === "faima.ai" ||
            window.location.hostname === "www.faima.ai"
              ? "crm.faima.ai"
              : "crm-dev.faima.ai"
          }/api/campaign/snapchat/lead-webhook`,
        }).unwrap();
        if (webhookResponse?.success === false) {
          throw new Error(
            webhookResponse.message ||
              "Failed to register the Snapchat webhook. Please try again."
          );
        }
        setCampaignWizardContext({
          leadGenerationFormId: createdLeadFormId,
          formId: createdLeadFormId,
          leadFormId: createdLeadFormId,
          activeConnectionId,
          isEdit,
        });
        const nextParams = new URLSearchParams({
          IsEdit: "false",
          connectionId: activeConnectionId,
        });
        router.push(
          `/crm/dashboard/campaigns/allCampaigns/create/campaignStep2?${nextParams}`
        );
      } catch (error: any) {
        showInlineError(
          error?.data?.message ||
            error?.data?.detail ||
            error?.message ||
            "Failed to create the Snapchat instant form. Please try again."
        );
      } finally {
        setIsSavingSnapchat(false);
      }
      return;
    }

    try {
      const payload = buildApiPayload();
      const res = await addInstantCampaign(payload).unwrap();
      const selectedPage = (getFacebookPageList?.data?.pages || []).find(
        (page: any) => String(page?.id) === String(payload.pageId)
      );
      const instagramActorId = getInstagramActorId(selectedPage, res);
      try {
        await subscribeLeadgen({
          entityId: payload.entityId || user?.userData?.user?.entityId,
          connectionId: payload.connectionId,
          pageId: payload.pageId,
        }).unwrap();
      } catch (error: any) {
        showInlineError(
          error?.data?.message ||
            error?.data?.detail ||
            "Instant form was created, but Facebook leadgen subscription failed."
        );
        return;
      }
      const createdLeadFormId = getCreatedLeadFormId(res);

      if (!createdLeadFormId) {
        throw new Error(
          "Instant form was created but no lead form ID was returned."
        );
      }

      setCampaignWizardContext({
        formId: createdLeadFormId,
        leadFormId: createdLeadFormId,
        pageId: payload.pageId,
        activeConnectionId,
        isEdit,
        ...(instagramActorId ? { instagramActorId } : {}),
      });

      const nextParams = new URLSearchParams({
        IsEdit: String(isEdit),
        connectionId: activeConnectionId,
      });
      router.push(
        `/crm/dashboard/campaigns/allCampaigns/create/campaignStep2?${nextParams}`
      );
    } catch (error: any) {
      const message =
        error?.data?.message ||
        error?.data?.detail ||
        error?.message ||
        "Failed to create the instant form. Please try again.";
      if (/form\s+name\s+already\s+exists/i.test(message)) {
        setError(
          "formName",
          {
            type: "server",
            message: "Form Name already exists. Please enter a new one.",
          },
          { shouldFocus: true }
        );
        return;
      }
      showInlineError(message);
    }
  };

  if (isEdit && isSnapchat && isLoadingCampaignDetails) {
    return <CampaignDetailsLoader />;
  }

  if (isEdit && prefilledCampaign !== editCampaignId) {
    if (isCampaignDetailsError) {
      return (
        <div
          className="rounded-xl border border-gray-200 bg-white p-6"
          role="alert"
        >
          <p className="mb-4 text-red-600">Unable to load the instant form.</p>
          <Button
            onClick={() => refetchCampaignDetails()}
            disabled={isLoadingCampaignDetails}
          >
            Retry
          </Button>
        </div>
      );
    }

    return (
      <div
        className="rounded-xl border border-gray-200 bg-white p-6"
        role="status"
        aria-busy="true"
      >
        <p className="mb-6 text-sm text-gray-500">Loading instant form...</p>
        <div className="space-y-6" aria-hidden="true">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="space-y-2 animate-pulse">
              <div className="h-4 w-28 rounded bg-gray-100" />
              <div className="h-10 rounded bg-gray-100" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2 space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="p-6 border-b border-gray-100 flex gap-4">
            <div className="flex items-center justify-center w-8 h-8 rounded bg-gray-100 text-gray-600 text-sm font-medium shrink-0 mt-1">
              1
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Step 1 of 4
              </p>
              <h2 className="text-lg font-semibold text-gray-900">
                {isEdit ? (isSnapchat ? "Edit" : "View") : "Create"} the Instant
                Form
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {isEdit && isSnapchat
                  ? "Update the Snapchat instant form before continuing."
                  : isEdit
                  ? "Instant forms cannot be changed after creation."
                  : "Define what Facebook collects and where people go after submitting."}
              </p>
            </div>
          </div>
          {isSnapchat ? (
            <SnapchatCampaignsStep1
              ref={step1Ref}
              onSubmit={handleSubmitStep1}
              isReadOnly={isReadOnly}
              initialForm={
                isEdit
                  ? campaignDetailsData?.data?.instantForms?.[0]
                  : undefined
              }
            />
          ) : (
            <fieldset
              disabled={isReadOnly}
              inert={isReadOnly}
              className="min-w-0 p-6 space-y-6 disabled:opacity-60"
            >
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Facebook page
                  <InfoTooltip text="Select the Facebook Page where the lead form will be used." />
                </label>
                <Controller
                  name="facebookPage"
                  control={control}
                  rules={{ required: "Please select a Facebook page first." }}
                  render={({ field }) => (
                    <Select
                      options={facebookPageOptions}
                      value={field.value}
                      disabled={isReadOnly}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      placeholder="Select a Facebook page"
                      loading={isLoadingGetFacebookPageList}
                      onSearchChange={undefined}
                      isLoading={undefined}
                      isMulti={undefined}
                      loadOptions={undefined}
                      label={undefined}
                      name={field.name}
                      register={undefined}
                      error={undefined}
                    />
                  )}
                />
                {errors.facebookPage && (
                  <p className={errorClass}>{errors.facebookPage.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  The selected page will be used as the ad page.
                </p>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Form name
                  <InfoTooltip text="Enter a unique name to easily identify the lead form." />
                </label>
                <Input
                  type="text"
                  {...register("formName", {
                    required: "Please enter a form name.",
                    validate: (value) =>
                      Boolean(value.trim()) || "Please enter a form name.",
                  })}
                  placeholder="e.g., Patient Registration Form"
                  aria-invalid={Boolean(errors.formName)}
                  aria-describedby={
                    errors.formName ? "form-name-error" : undefined
                  }
                  className="border-gray-300 p-2.5 text-sm focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
                />
                {errors.formName && (
                  <p id="form-name-error" role="alert" className={errorClass}>
                    {errors.formName.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Specialty
                  <InfoTooltip text="Select the specialties available to customers on this lead form." />
                </label>
                <Controller
                  name="specialty"
                  control={control}
                  rules={{
                    validate: (value) =>
                      (value?.length ?? 0) >= 1 ||
                      "Please select at least 1 speciality.",
                  }}
                  render={({ field }) => (
                    <Select
                      multiple
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      options={specialtyOptions}
                      loading={isLoadingSpecialties}
                      disabled={isReadOnly}
                      placeholder="Select specialties"
                    />
                  )}
                />
                {errors.specialty && (
                  <p className={errorClass}>{errors.specialty.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Please select at least 1 speciality. Selected speciality will
                  appear as choices in the speciality question.
                </p>
              </div>

              <Controller
                name="questions"
                control={control}
                rules={{
                  validate: (value) => {
                    const selected = value.filter(
                      (question) => question.checked
                    );
                    if (!selected.length)
                      return "Please select at least one question.";
                    return (
                      selected.every((question) => question.label?.trim()) ||
                      "Please enter a question label."
                    );
                  },
                }}
                render={({ field }) => (
                  <div onBlur={field.onBlur}>
                    <QuestionsEditor
                      questions={field.value}
                      onChange={field.onChange}
                    />
                  </div>
                )}
              />
              {errors.questions && (
                <p className={errorClass}>{errors.questions.message}</p>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Privacy policy URL
                    <InfoTooltip text="Link to your business's privacy policy. Required by Meta for lead generation forms." />
                  </label>
                  <Input
                    type="url"
                    {...register("privacyPolicyUrl", {
                      required: "Please enter a privacy policy URL.",
                      validate: (value) =>
                        Boolean(value.trim()) ||
                        "Please enter a privacy policy URL.",
                      pattern: {
                        value: /^https?:\/\/.+/i,
                        message: "Please enter a valid URL.",
                      },
                    })}
                    placeholder="https://example.com/privacy-policy"
                    className="border-gray-300 p-2.5 text-sm focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
                  />
                  {errors.privacyPolicyUrl && (
                    <p className={errorClass}>
                      {errors.privacyPolicyUrl.message}
                    </p>
                  )}
                </div>
                <div>
                  <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    <span className="text-red-500">*</span>
                    Link text
                    <InfoTooltip text="The clickable text shown for the privacy policy link, e.g. 'Privacy Policy'." />
                  </label>
                  <Input
                    type="text"
                    {...register("linkText", {
                      required: "Please enter a link text.",
                      validate: (value) =>
                        Boolean(value.trim()) || "Please enter a link text.",
                    })}
                    placeholder="e.g., Privacy Policy"
                    className="border-gray-300 p-2.5 text-sm focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
                  />
                  {errors.linkText && (
                    <p className={errorClass}>{errors.linkText.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Follow-up URL
                  <InfoTooltip text="Where people are sent after submitting the lead form, e.g. a booking or thank-you page." />
                </label>
                <Input
                  type="url"
                  {...register("followUpUrl", {
                    required: "Please enter a follow up URL.",
                    validate: (value) =>
                      Boolean(value.trim()) || "Please enter a follow up URL.",
                    pattern: {
                      value: /^https?:\/\/.+/i,
                      message: "Please enter a valid URL.",
                    },
                  })}
                  placeholder="https://example.com/follow-up"
                  className="border-gray-300 p-2.5 text-sm focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
                />
                {errors.followUpUrl && (
                  <p className={errorClass}>{errors.followUpUrl.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Where people go after they submit the form.
                </p>
              </div>
            </fieldset>
          )}

          {errors.root?.server && (
            <p role="alert" className="px-6 pb-4 text-sm text-red-500">
              {errors.root.server.message}
            </p>
          )}
          <div className="p-6 border-t border-gray-100 flex items-center gap-3">
            {isEdit ? (
              <Button
                type="button"
                variant="dangerOutline"
                onClick={() => router.push("/crm/dashboard/campaigns")}
                disabled={isSaving}
              >
                Cancel
              </Button>
            ) : null}

            <Button
              type="button"
              onClick={handleSubmitStep1}
              disabled={isSaving}
              variant="danger"
            >
              {isSaving ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Saving...
                </>
              ) : isEdit ? (
                "Next"
              ) : (
                "Save & Continue"
              )}
              <span className="ml-2">→</span>
            </Button>
          </div>
        </div>
      </div>

      <div className="xl:col-span-1">
        <div className="sticky top-6">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 ml-1">
            Form Preview
          </p>
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-300">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-medium text-gray-900">
                {selectedPageName.split(" - ")[0]}
              </h3>
            </div>
            <div className="p-5">
              <h4 className="font-bold text-gray-900 mb-5">
                {formData.formName || "Your Form Name"}
              </h4>

              <div className="space-y-4">
                {questions
                  .filter((q) => q.checked)
                  .map((q) => (
                    <div key={q.id}>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        {q.label}{" "}
                        {q.required && <span className="text-gray-900">*</span>}
                      </label>
                      <div className="w-full h-9 border border-gray-200 rounded bg-white" />
                    </div>
                  ))}
              </div>

              {!isSnapchat && formData.specialty.length > 0 && (
                <div className="mt-4">
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Select your speciality
                  </label>
                  <select
                    disabled
                    className="w-full h-9 border border-gray-200 rounded bg-white text-sm"
                  >
                    <option value="">Select your speciality</option>
                    {formData.specialty.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <p className="text-[10px] text-gray-500 mt-6 text-center">
                By submitting you agree to our{" "}
                <a
                  href={formData.privacyPolicyUrl || undefined}
                  className="underline"
                  onClick={(event) => event.preventDefault()}
                >
                  {formData.linkText || "Privacy Policy"}
                </a>
                .
              </p>

              <button
                type="button"
                disabled
                className="mt-3 w-full rounded bg-[#8b99a9] py-2.5 text-sm font-medium text-white"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
