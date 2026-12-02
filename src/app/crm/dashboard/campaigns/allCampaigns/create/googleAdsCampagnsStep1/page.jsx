"use client";

import React from "react";
import { useSelector } from "react-redux";
import { useForm, Controller, useFieldArray, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import {
  useGoogleAdsInstantFormsCreationMutation,
  useGoogloeAdsCampaignDetailsQuery,
  useUpdateGoogleAdsInstantMutation,
} from "@/features/api/leadApi";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";
import { InfoTooltip } from "../../constants";
import { getCampaignWizardContext } from "@/utils/campaignWizardContext";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { useRouter, useSearchParams } from "next/navigation";
import CampaignDetailsLoader from "../CampaignDetailsLoader";
import { Button } from "@/components/ui/button";

const specialtyQuestion = "Speciality";
const fallbackChoice = "None of the above";
const isSpecialtyQuestion = (question) =>
  question.customQuestionText?.trim().toLowerCase() ===
    specialtyQuestion.toLowerCase() &&
  Boolean(question.singleChoiceAnswers?.length);

function buildCustomQuestionFields(specialty = [], questions = []) {
  const customQuestions = questions
    .filter((question) => question.customQuestionText?.trim())
    .map(({ customQuestionText, answers = "" }) => {
      const singleChoiceAnswers = answers
        .split(/\r?\n/)
        .map((answer) => answer.trim())
        .filter(Boolean);
      return {
        customQuestionText: customQuestionText.trim(),
        ...(singleChoiceAnswers.length > 0 && { singleChoiceAnswers }),
      };
    });

  if (!specialty.length) return customQuestions;

  return [
    {
      customQuestionText: specialtyQuestion,
      singleChoiceAnswers:
        specialty.length === 1 ? [...specialty, fallbackChoice] : specialty,
    },
    ...customQuestions,
  ];
}

const leadFormSchema = yup.object({
  formName: yup.string().trim().required("Form name is required."),
  businessName: yup.string().trim().required("Business name is required."),
  headline: yup.string().trim().required("Headline is required."),
  description: yup.string().nullable().required("Description is required"),
  finalUrl: yup
    .string()
    .trim()
    .required("Final URL is required.")
    .url("Please enter a valid URL."),
  status: yup.string().required("Status is required."),
  callToActionType: yup.string().required("Call to action type is required."),
  callToActionDescription: yup
    .string()
    .trim()
    .nullable()
    .required("CallToAction description is a required"),
  privacyPolicyUrl: yup
    .string()
    .trim()
    .optional("Privacy policy URL is required.")
    .url("Please enter a valid privacy policy URL."),
  postSubmitHeadline: yup.string().trim().optional(),
  postSubmitDescription: yup.string().trim().optional(),
  postSubmitCallToActionType: yup.string().optional(),
  specialty: yup.array().of(yup.string().trim().required()).default([]),
  customQuestions: yup
    .array()
    .of(
      yup.object({
        customQuestionText: yup.string().trim().required("Enter a question."),
        answers: yup.string().default(""),
      })
    )
    .default([]),
  formFields: yup
    .array()
    .of(
      yup.object({
        id: yup.string().required(),
        checked: yup.boolean().default(false),
        label: yup.string().nullable(),
        type: yup.string().required(),
        required: yup.boolean().default(false),
      })
    )
    .test(
      "at-least-one-question",
      "Please select at least one question.",
      (questions) => {
        if (!questions) return false;

        return questions.some((question) => question.checked);
      }
    )
    .test("question-label", "Please enter a question label.", (questions) => {
      if (!questions) return false;

      const selectedQuestions = questions.filter(
        (question) => question.checked
      );

      return selectedQuestions.every((question) => question.label?.trim());
    }),
});

const defaultValues = {
  formName: "",
  businessName: "",
  headline: "",
  description: "",

  campaignResourceName: "",
  finalUrl: "",
  status: "",

  callToActionType: "",
  callToActionDescription: "",

  privacyPolicyUrl: "",

  postSubmitHeadline: "",
  postSubmitDescription: "",
  postSubmitCallToActionType: "",
  specialty: [],
  customQuestions: [],

  formFields: [
    {
      id: "1",
      checked: true,
      label: "First name",
      type: "FIRST_NAME",
      required: true,
    },
    {
      id: "2",
      checked: true,
      label: "Last name",
      type: "LAST_NAME",
      required: true,
    },
    {
      id: "3",
      checked: true,
      label: "Email",
      type: "EMAIL",
      required: true,
    },
    {
      id: "4",
      checked: true,
      label: "Phone",
      type: "PHONE",
      required: true,
    },
  ],
};

const GoogleAdsCampaignsStep1 = (props) => {
  const deliveryStatus = useSelector(
    (state) => state.campaignWizard?.deliveryStatus
  );
  const campaignStatus =
    String(deliveryStatus || "").toUpperCase() === "ACTIVE"
      ? "ACTIVE"
      : "PAUSED";
  const wizardContext = getCampaignWizardContext();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { customerId, loginCustomerId, campaignResourceName } = wizardContext;

  const { user } = useAuth();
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
    user?.userData?.entityId ||
    user?.selectedEntityId;
  const [addGoogleAdsInstantForm, { isLoading }] =
    useGoogleAdsInstantFormsCreationMutation();
  const { data: specialityMasterData, isFetching: isLoadingSpecialties } =
    useSpecialityMasterQuery({});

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

  const existingForm = isEdit ? campaignDetails?.data?.instantForms?.[0] : null;
  const [updateGoogleAdsInstantForm, { isLoading: isUpdateLoading }] =
    useUpdateGoogleAdsInstantMutation();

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
    resolver: yupResolver(leadFormSchema),
    defaultValues: { ...defaultValues, status: campaignStatus },
    mode: "onChange",
    reValidateMode: "onChange",
  });
  const {
    fields: customQuestions,
    append,
    remove,
  } = useFieldArray({
    control,
    name: "customQuestions",
  });

  React.useEffect(() => {
    if (isEdit) return;
    setValue("status", campaignStatus);
  }, [campaignStatus, setValue, isEdit]);

  React.useEffect(() => {
    if (!existingForm) return;
    const asset = existingForm.leadFormAsset || {};
    const savedQuestions = asset.customQuestionFields || [];
    const specialtyField = savedQuestions.find(isSpecialtyQuestion);
    reset({
      ...defaultValues,
      ...Object.fromEntries(
        [
          "businessName",
          "headline",
          "description",
          "callToActionType",
          "callToActionDescription",
          "privacyPolicyUrl",
          "postSubmitHeadline",
          "postSubmitDescription",
          "postSubmitCallToActionType",
        ].map((key) => [key, asset[key] || ""])
      ),
      formName: existingForm.name || "",
      finalUrl: existingForm.finalUrls?.[0] || "",
      status: existingForm.campaignAsset?.status || campaignStatus,
      specialty: (specialtyField?.singleChoiceAnswers || []).filter(
        (choice) => choice !== fallbackChoice
      ),
      customQuestions: savedQuestions
        .filter((question) => question !== specialtyField)
        .map(({ customQuestionText, singleChoiceAnswers }) => ({
          customQuestionText,
          answers: (singleChoiceAnswers || []).join("\n"),
        })),
      formFields: (asset.fields || []).map((field, index) => {
        const type =
          field.inputType === "PHONE_NUMBER" ? "PHONE" : field.inputType;
        const question = defaultValues.formFields.find(
          (item) => item.type === type
        );
        return {
          ...field,
          id: String(index + 1),
          type,
          checked: true,
          required: true,
          label: question?.label || String(type || "").replaceAll("_", " "),
        };
      }),
    });
  }, [existingForm, reset, campaignStatus]);

  const formData = useWatch({ control });
  const specialties = specialityMasterData?.data;
  const specialtyNames = Array.isArray(specialties)
    ? specialties.map((item) => item.specialityName?.trim()).filter(Boolean)
    : [];
  const specialtyOptions = [
    ...new Set([...specialtyNames, ...(formData.specialty || [])]),
  ].map((name) => ({ label: name, value: name }));
  const customQuestionPreview = buildCustomQuestionFields(
    formData.specialty,
    formData.customQuestions
  );

  const onSubmit = async (values) => {
    clearErrors("root");
    try {
      if (
        isEdit &&
        (isFetchingDetails ||
          isDetailsError ||
          !existingForm?.id ||
          !activeConnectionId ||
          !entityId)
      ) {
        throw new Error(
          "Instant form or campaign details are unavailable. Please reload the campaign."
        );
      }
      const payload = {
        connectionId: activeConnectionId,
        tenantId: authContext?.tenantId || user?.userData?.tenantId,
        entityId,
        createdByUserId:
          authContext?.userId || user?.userData?.user?.id || user?.userData?.id,
        customerId: campaignDetails?.data?.customerId || customerId,
        loginCustomerId:
          campaignDetails?.data?.loginCustomerId || loginCustomerId,
        campaignResourceName:
          campaignDetails?.data?.campaign?.resourceName || campaignResourceName,
        finalUrl: values.finalUrl,
        status: values.status,
        leadForm: {
          name: values.formName,
          businessName: values.businessName,
          headline: values.headline,
          description: values.description || "",
          callToActionType: values.callToActionType,
          callToActionDescription: values.callToActionDescription || "",
          privacyPolicyUrl: values.privacyPolicyUrl,
          fields: values.formFields
            .filter((question) => question.checked)
            .map((question) => ({
              ...(question.singleChoiceAnswers && {
                singleChoiceAnswers: question.singleChoiceAnswers,
              }),
              inputType:
                question.type === "PHONE" ? "PHONE_NUMBER" : question.type,
            })),
          customQuestionFields: buildCustomQuestionFields(
            values.specialty,
            values.customQuestions
          ),
          postSubmitHeadline: values.postSubmitHeadline,
          postSubmitDescription: values.postSubmitDescription,
          postSubmitCallToActionType: values.postSubmitCallToActionType,
        },
      };

      let response;
      if (isEdit) {
        const { createdByUserId, ...updatePayload } = payload;
        if (!createdByUserId)
          throw new Error(
            "User details are unavailable. Please sign in again."
          );
        response = await updateGoogleAdsInstantForm({
          ...updatePayload,
          formId: String(existingForm.id),
          modifiedByUserId: createdByUserId,
        }).unwrap();
      } else {
        response = await addGoogleAdsInstantForm(payload).unwrap();
      }
      if (response?.success === false)
        throw new Error(response.message || "Failed to save lead form.");
      router.push(
        `/crm/dashboard/campaigns/allCampaigns/create/googleAdsCampagnsStep2${
          isEdit
            ? `?IsEdit=true&campaignId=${encodeURIComponent(
                editCampaignId
              )}&connectionId=${encodeURIComponent(activeConnectionId)}`
            : ""
        }`
      );

      props.onSubmit?.(response, values);
    } catch (error) {
      setError("root.server", {
        type: "server",
        message:
          error?.data?.message ||
          error?.data?.detail ||
          error?.message ||
          "Failed to save lead form.",
      });
    }
  };

  const inputClass =
    "border-gray-300 p-2.5 text-sm focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]";

  const textareaClass =
    "w-full rounded-md border border-gray-300 p-2.5 text-sm outline-none focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]";

  const errorClass = "mt-1 text-xs text-red-500";
  const saving = isLoading || isUpdateLoading || isSubmitting;

  if (isEdit && isFetchingDetails && !campaignDetails)
    return <CampaignDetailsLoader />;
  if (isEdit && (isDetailsError || !existingForm)) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-600"
      >
        Campaign instant form details are unavailable. Please reload the
        campaign.
        {isDetailsError && (
          <button
            type="button"
            className="ml-3 underline"
            onClick={() => refetch()}
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
      <form
        noValidate
        onSubmit={handleSubmit(onSubmit)}
        className="min-w-0 rounded-xl border border-gray-200 bg-white shadow-sm xl:col-span-2"
      >
        <fieldset
          disabled={props.isReadOnly || saving || (isEdit && isFetchingDetails)}
          className="min-w-0 space-y-6 bg-white p-6 disabled:opacity-60"
        >
          <section>
            <h2 className="mb-4 text-sm font-semibold text-[#162a3e]">
              Basic Information
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Form Name */}
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Form Name
                  <InfoTooltip text="Enter a unique name to easily identify the lead form." />
                </label>

                <Input
                  type="text"
                  placeholder="e.g., Patient Registration Form"
                  className={inputClass}
                  {...register("formName")}
                />

                {errors.formName && (
                  <p className={errorClass}>{errors.formName.message}</p>
                )}
              </div>
              {/* Business Name */}
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Business Name
                  <InfoTooltip text="Name of the business associated with this lead form." />
                </label>

                <Input
                  type="text"
                  placeholder="e.g., ABC Healthcare Pvt. Ltd."
                  className={inputClass}
                  {...register("businessName")}
                />

                {errors.businessName && (
                  <p className={errorClass}>{errors.businessName.message}</p>
                )}
              </div>
              {/* Headline */}
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Headline
                  <InfoTooltip text="Headline displayed on the lead form." />
                </label>

                <Input
                  type="text"
                  placeholder="e.g., Get quality care today"
                  className={inputClass}
                  {...register("headline")}
                />

                {errors.headline && (
                  <p className={errorClass}>{errors.headline.message}</p>
                )}
              </div>
              {/* Status */}
              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Status
                  <InfoTooltip text="Current status of the lead form." />
                </label>

                <Controller
                  name="status"
                  control={control}
                  render={({ field }) => (
                    <Select
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      options={[
                        {
                          label: "Active",
                          value: "ACTIVE",
                        },
                        {
                          label: "Paused",
                          value: "PAUSED",
                        },
                      ]}
                      disabled
                      placeholder="Select status"
                    />
                  )}
                />

                {errors.status && (
                  <p className={errorClass}>{errors.status.message}</p>
                )}
              </div>
              <section className="min-w-0 space-y-4 border-t border-gray-200 pt-5 md:col-span-2">
                <div>
                  <div className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                    Speciality
                    <InfoTooltip text="Select the specialities available on this lead form." />
                  </div>
                  <Controller
                    name="specialty"
                    control={control}
                    render={({ field }) => (
                      <Select
                        multiple
                        name={field.name}
                        value={field.value}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        options={specialtyOptions}
                        loading={isLoadingSpecialties}
                        disabled={
                          props.isReadOnly ||
                          saving ||
                          (isEdit && isFetchingDetails)
                        }
                        placeholder="Select specialities"
                      />
                    )}
                  />
                </div>

                {/* {customQuestions.map((question, index) => (
                  <div
                    key={question.id}
                    className="space-y-3 rounded-lg border border-gray-200 p-3"
                  >
                    <label className="block text-sm font-medium text-gray-900">
                      Custom question
                      <Input
                        className={inputClass}
                        {...register(
                          `customQuestions.${index}.customQuestionText`
                        )}
                      />
                    </label>
                    {errors.customQuestions?.[index]?.customQuestionText && (
                      <p className={errorClass}>
                        {
                          errors.customQuestions[index].customQuestionText
                            .message
                        }
                      </p>
                    )}
                    <label className="block text-sm font-medium text-gray-900">
                      Answer choices (optional, one per line)
                      <textarea
                        rows={2}
                        className={textareaClass}
                        {...register(`customQuestions.${index}.answers`)}
                      />
                    </label>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => remove(index)}
                    >
                      Remove question
                    </Button>
                  </div>
                ))} */}
                {/* <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    append({ customQuestionText: "", answers: "" })
                  }
                >
                  Add custom question
                </Button> */}
              </section>
              {/* Description */}
              <div className="md:col-span-2">
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Description
                  <InfoTooltip text="Description displayed on the lead form." />
                </label>

                <textarea
                  rows={3}
                  placeholder="e.g., Sign up to receive early access and special discounts..."
                  className={textareaClass}
                  {...register("description")}
                />

                {errors.description && (
                  <p className={errorClass}>{errors.description.message}</p>
                )}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Privacy Policy URL
                <InfoTooltip text="Link to your business's privacy policy." />
              </label>
              <Input
                type="url"
                placeholder="https://example.com/privacy-policy"
                className={inputClass}
                {...register("privacyPolicyUrl")}
              />
              {errors.privacyPolicyUrl && (
                <p className={errorClass}>{errors.privacyPolicyUrl.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Final URL
                <InfoTooltip text="Landing page URL associated with the campaign." />
              </label>

              <Input
                type="url"
                placeholder="https://example.com/landing-page"
                className={inputClass}
                {...register("finalUrl")}
              />

              {errors.finalUrl && (
                <p className={errorClass}>{errors.finalUrl.message}</p>
              )}
            </div>
          </div>

          <section className="border-t border-gray-100 pt-5">
            <h2 className="mb-4 text-sm font-semibold text-[#162a3e]">
              Call To Action
            </h2>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* CTA TYPE */}

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Call To Action
                  <InfoTooltip text="Choose the action associated with the lead form." />
                </label>

                <Controller
                  name="callToActionType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      options={[
                        { label: "Apply Now", value: "APPLY_NOW" },
                        { label: "Book Now", value: "BOOK_NOW" },
                        { label: "Contact Us", value: "CONTACT_US" },
                        { label: "Download", value: "DOWNLOAD" },
                        { label: "Get Info", value: "GET_INFO" },
                        { label: "Get Offer", value: "GET_OFFER" },
                        { label: "Get Quote", value: "GET_QUOTE" },
                        { label: "Get Started", value: "GET_STARTED" },
                        { label: "Join Now", value: "JOIN_NOW" },
                        { label: "Learn More", value: "LEARN_MORE" },
                        { label: "Register", value: "REGISTER" },
                        { label: "Request Demo", value: "REQUEST_DEMO" },
                        { label: "Sign Up", value: "SIGN_UP" },
                        { label: "Subscribe", value: "SUBSCRIBE" },
                      ]}
                      placeholder="Select action"
                    />
                  )}
                />

                {errors.callToActionType && (
                  <p className={errorClass}>
                    {errors.callToActionType.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <span className="text-red-500">*</span>
                  Call To Action Description
                  <InfoTooltip text="Text shown for the selected call to action." />
                </label>

                <Input
                  type="text"
                  placeholder="e.g., Learn More"
                  className={inputClass}
                  {...register("callToActionDescription")}
                />

                {errors.callToActionDescription && (
                  <p className={errorClass}>
                    {errors.callToActionDescription.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="border-t border-gray-100 pt-5">
            <div className="mb-4">
              <h2 className="text-sm font-semibold text-[#162a3e]">
                Default End Page
              </h2>

              <p className="mt-0.5 text-xs text-gray-500">
                Message shown after the form is submitted.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {/* Post Submit Headline */}

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <InfoTooltip text="Headline displayed after successful submission." />
                  Headline
                  <span className="font-normal text-gray-500">(Optional)</span>
                </label>

                <Input
                  type="text"
                  placeholder="e.g., Thank you for your submission!"
                  className={inputClass}
                  {...register("postSubmitHeadline")}
                />

                {errors.postSubmitHeadline && (
                  <p className={errorClass}>
                    {errors.postSubmitHeadline.message}
                  </p>
                )}
              </div>

              {/* Post Submit CTA */}

              <div>
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <InfoTooltip text="Choose the action available after form submission." />
                  Call To Action Type
                  <span className="font-normal text-gray-500">(Optional)</span>
                </label>

                <Controller
                  name="postSubmitCallToActionType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      name={field.name}
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      options={[
                        { label: "Visit Site", value: "VISIT_SITE" },
                        { label: "Learn More", value: "LEARN_MORE" },
                        { label: "Shop Now", value: "SHOP_NOW" },
                        { label: "Download", value: "DOWNLOAD" },
                      ]}
                      placeholder="Select action"
                    />
                  )}
                />

                {errors.postSubmitCallToActionType && (
                  <p className={errorClass}>
                    {errors.postSubmitCallToActionType.message}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                  <InfoTooltip text="Message shown to the user after submitting the form." />
                  Description
                  <span className="font-normal text-gray-500">(Optional)</span>
                </label>

                <textarea
                  rows={3}
                  placeholder="e.g., We will contact you shortly."
                  className={textareaClass}
                  {...register("postSubmitDescription")}
                />

                {errors.postSubmitDescription && (
                  <p className={errorClass}>
                    {errors.postSubmitDescription.message}
                  </p>
                )}
              </div>
            </div>
          </section>

          {errors.root?.server && (
            <p role="alert" className={errorClass}>
              {errors.root.server.message}
            </p>
          )}
          <div className="flex justify-end border-t border-gray-200 bg-white pt-5">
            <Button
              type="submit"
              variant="danger"
              disabled={
                props.isReadOnly || saving || (isEdit && isFetchingDetails)
              }
            >
              {saving ? "Saving..." : "Save & Continue"}
            </Button>
          </div>
        </fieldset>
      </form>
      <aside className="min-w-0" aria-label="Form preview">
        <div className="sticky top-6">
          <h2 className="mb-3 ml-1 text-xs font-bold uppercase tracking-wider text-gray-500">
            Form Preview
          </h2>
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-100 bg-gray-50/50 p-4">
              <h3 className="break-words font-medium text-gray-900">
                {formData.businessName || "Your Business Name"}
              </h3>
            </div>
            <div className="p-5">
              <h4 className="mb-5 break-words font-bold text-gray-900">
                {formData.formName || "Your Form Name"}
              </h4>
              {formData.headline && (
                <p className="mb-2 break-words text-sm font-semibold text-gray-900">
                  {formData.headline}
                </p>
              )}
              {formData.description && (
                <p className="mb-5 whitespace-pre-wrap break-words text-sm text-gray-500">
                  {formData.description}
                </p>
              )}
              <div className="space-y-4">
                {(formData.formFields || [])
                  .filter((question) => question.checked)
                  .map((question) => (
                    <div key={question.id}>
                      <p className="mb-1 break-words text-xs font-medium text-gray-700">
                        {question.label || "Question"}
                        {question.required && <span> *</span>}
                      </p>
                      <div
                        aria-hidden="true"
                        className="h-9 w-full rounded border border-gray-200 bg-white"
                      />
                    </div>
                  ))}
                {customQuestionPreview.map((question, index) => (
                  <div key={index}>
                    <p className="mb-1 break-words text-xs font-medium text-gray-700">
                      {question.customQuestionText}
                    </p>
                    {question.singleChoiceAnswers?.length ? (
                      <ul className="space-y-1 rounded border border-gray-200 p-2 text-xs text-gray-700">
                        {question.singleChoiceAnswers.map(
                          (answer, answerIndex) => (
                            <li key={answerIndex} className="break-words">
                              {answer}
                            </li>
                          )
                        )}
                      </ul>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="h-9 w-full rounded border border-gray-200"
                      />
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-6 text-center text-[10px] text-gray-500">
                By submitting you agree to our{" "}
                <a
                  href={
                    /^https?:\/\//i.test(formData.privacyPolicyUrl || "")
                      ? formData.privacyPolicyUrl
                      : undefined
                  }
                  className="underline"
                  onClick={(event) => event.preventDefault()}
                >
                  Privacy Policy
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
      </aside>
    </div>
  );
};

GoogleAdsCampaignsStep1.displayName = "GoogleAdsCampaignsStep1";

export default GoogleAdsCampaignsStep1;
