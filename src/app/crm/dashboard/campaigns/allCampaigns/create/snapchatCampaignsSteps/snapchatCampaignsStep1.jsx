"use client";
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
} from "react";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { snapchatInstantFormSchema } from "./snapchatInstantFormSchema";
import { ShieldCheck, ClipboardCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import Select from "@/components/ui/Select";
import { useAddSnapchatCampaignInstantFormMutation } from "@/features/api/leadApi";
import { InfoTooltip, toApiQuestion } from "../../constants";
import QuestionsEditor from "../campaignStep1/QuestionsEditor";
import { useSpecialityMasterQuery } from "@/features/api/serviceMaster";

const specialtyQuestion = "Select your speciality";
const fallbackChoice = "None of the above";
const legacyFallbackChoice = "None of these specialities";

const getCustomProperties = (field) =>
  field.custom_form_field_properties ?? field.customFormFieldProperties;

const isSpecialtyField = (field) =>
  field.type === "CUSTOM" &&
  getCustomProperties(field)?.description === specialtyQuestion;

export function buildSnapchatFormFields(formFields, specialty) {
  const choices =
    specialty.length === 1 ? [...specialty, fallbackChoice] : specialty;

  return [
    ...formFields
      .filter((question) => question.checked)
      .map((question) => ({
        ...toApiQuestion(question),
        type: question.type === "PHONE" ? "PHONE_NUMBER" : question.type,
        isRequired: Boolean(question.required),
      })),
    {
      type: "CUSTOM",
      isRequired: true,
      customFormFieldProperties: {
        type: "MULTIPLE_CHOICE_SINGLE_SELECTION",
        description: specialtyQuestion,
        multipleChoiceOptions: choices.map((choiceDescription) => ({
          choiceDescription,
        })),
      },
    },
  ];
}

const SnapchatCampaignsStep1 = forwardRef((props, ref) => {
  const [addSnapchatInstantForm] = useAddSnapchatCampaignInstantFormMutation();
  const { data: specialityMasterData, isFetching: isLoadingSpecialties } =
    useSpecialityMasterQuery({});

  const {
    register,
    control,
    trigger,
    getValues,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    mode: "onChange",
    reValidateMode: "onChange",
    resolver: yupResolver(snapchatInstantFormSchema),
    defaultValues: {
      specialty: [],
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
          required: false,
        },
      ],
      properties: "",
      formName: "",
      title: "",
      description: "",
      privacyPolicyUrl: "",

      legalDisclosures: {
        title: "",
        description: "",
      },
      defaultEndPage: {
        headline: "",
        description: "",
        endPageProperties: [
          {
            callToAction: "",
            url: "",
          },
        ],
      },
    },
  });

  useEffect(() => {
    const form = props.initialForm;
    if (!form) return;
    const defaults = getValues();
    const formFields = form.form_fields ?? form.formFields;
    const fields = Array.isArray(formFields) ? formFields : null;
    const specialtyField = fields?.find(isSpecialtyField);
    const specialtyProperties =
      specialtyField && getCustomProperties(specialtyField);
    const choices =
      specialtyProperties?.multiple_choice_options ??
      specialtyProperties?.multipleChoiceOptions;
    const specialty = Array.isArray(choices)
      ? choices
          .map((choice) =>
            (choice.choice_description ?? choice.choiceDescription)?.trim()
          )
          .filter(
            (name) =>
              name && name !== fallbackChoice && name !== legacyFallbackChoice
          )
      : [];
    const questions = fields?.filter((field) => !isSpecialtyField(field));
    const endPage = form.default_end_page || form.defaultEndPage;
    const endPageProperties =
      endPage?.end_page_properties ??
      endPage?.endPageProperties ??
      form.end_page_properties;
    reset({
      ...defaults,
      specialty: [...new Set(specialty)],
      formName: form.name || "",
      title: form.title || "",
      description: form.description || "",
      privacyPolicyUrl: form.privacy_policy_url || "",
      properties:
        typeof form.properties === "string"
          ? form.properties
          : form.properties
          ? JSON.stringify(form.properties)
          : "",
      formFields: questions
        ? questions.map((field, index) => {
            const type = field.type === "PHONE_NUMBER" ? "PHONE" : field.type;
            const defaultField = defaults.formFields.find(
              (item) => item.type === type
            );
            return {
              ...defaultField,
              id: String(field.id || `snapchat-field-${index}`),
              type,
              label: field.label || defaultField?.label || type,
              checked: true,
              required:
                field.is_required ??
                field.isRequired ??
                defaultField?.required ??
                false,
            };
          })
        : defaults.formFields,
      legalDisclosures: {
        title: form.legal_disclosures?.title || "",
        description: form.legal_disclosures?.description || "",
      },
      defaultEndPage: {
        headline: endPage?.headline || "",
        description: endPage?.description || "",
        endPageProperties:
          Array.isArray(endPageProperties) && endPageProperties.length
            ? endPageProperties.map((property) => ({
                callToAction:
                  property.call_to_action ?? property.callToAction ?? "",
                url: property.url || "",
              }))
            : defaults.defaultEndPage.endPageProperties,
      },
    });
  }, [props.initialForm, getValues, reset]);

  useImperativeHandle(ref, () => ({
    validate: async () => {
      return await trigger(undefined, { shouldFocus: true });
    },

    getValues,

    submit: async (context) => {
      const { formName, formFields, specialty, ...values } = getValues();
      return addSnapchatInstantForm({
        connectionId: context.connectionId,
        tenantId: context.tenantId,
        entityId: context.entityId,
        createdByUserId: context.createdByUserId,
        adAccountId: context.adAccountId,
        ...values,
        name: formName,
        formFields: buildSnapchatFormFields(formFields, specialty),
      }).unwrap();
    },

    setValue: (name, value) => {
      setValue(name, value, { shouldValidate: true, shouldDirty: true });
    },

    reset: (values) => {
      reset(values);
    },
  }));

  const inputClass =
    "border-gray-300 p-2.5 text-sm focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]";

  const errorClass = "mt-1 text-xs text-red-500";

  const specialtyOptions = useMemo(() => {
    const data = specialityMasterData?.data;

    if (!Array.isArray(data)) return [];

    const names = data
      .map((item) => item.specialityName?.trim())
      .filter(Boolean);

    return [...new Set(names)].map((name) => ({
      label: name,
      value: name,
    }));
  }, [specialityMasterData]);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        props.onSubmit?.();
      }}
    >
      <fieldset
        disabled={props.isReadOnly}
        className="min-w-0 space-y-6 p-6 disabled:opacity-60 "
      >
        {/* Form Name */}
        <div>
          <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
            <span className="text-red-500">*</span>
            Form name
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

        {/* Title */}
        <div>
          <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
            <span className="text-red-500">*</span>
            Title
            <InfoTooltip text="Title displayed on the form" />
          </label>

          <Input
            type="text"
            placeholder="e.g., Get early access"
            className={inputClass}
            {...register("title")}
          />

          {errors.title && <p className={errorClass}>{errors.title.message}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="mb-0 flex items-center gap-1 text-sm font-medium text-gray-900">
            <span className="text-red-500">*</span>
            Description
            {/* <span className="text-gray-500 font-normal">(Optional)</span> */}
            <InfoTooltip text="Description displayed on the form" />
          </label>

          <textarea
            rows={3}
            placeholder="e.g., Sign up to receive early access and special discounts..."
            className="w-full rounded-md border border-gray-300 p-2.5 text-sm outline-none focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
            {...register("description")}
          />

          {errors.description && (
            <p className={errorClass}>{errors.description.message}</p>
          )}
        </div>
        <div>
          <label className="mb-0 flex items-center gap-1 text-sm font-medium text-gray-900">
            <span className="text-red-500">*</span>
            Specialty
            <InfoTooltip text="Select the specialties available to customers on this lead form." />
          </label>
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
                // disabled={isReadOnly}
                placeholder="Select specialties"
              />
            )}
          />
          {errors.specialty && (
            <p className={errorClass}>{errors.specialty.message}</p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            Select at least one speciality. If you select one, the lead form
            also offers “{fallbackChoice}”.
          </p>
        </div>
        {/* Questions */}
        <Controller
          name="formFields"
          control={control}
          render={({ field }) => (
            <div onBlur={field.onBlur}>
              <QuestionsEditor
                questions={field.value}
                onChange={field.onChange}
              />
            </div>
          )}
        />
        {errors.formFields && (
          <p className={errorClass}>{errors.formFields.message}</p>
        )}

        {/* Privacy Policy */}
        <div className="border-t border-gray-100 pt-4">
          <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
            {/* <span className="text-red-500">*</span> */}
            Privacy policy URL
            <span className="text-gray-500 font-normal">(Optional)</span>
            <InfoTooltip text="Link to your business's privacy policy." />
          </label>

          <Input
            type="url"
            {...register("privacyPolicyUrl")}
            placeholder="https://example.com/privacy-policy (optional)"
            className="border-gray-300 p-2.5 text-sm focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
          />

          {errors.privacyPolicyUrl && (
            <p className={errorClass}>{errors.privacyPolicyUrl.message}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 md:grid-cols-2">
          {/* Legal Disclosures */}
          <div className="space-y-5 rounded-lg border border-gray-200 p-4">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50">
                <ShieldCheck className="h-4.5 w-4.5 text-[#162a3e]" />
              </span>

              <div>
                <h3 className="text-sm font-semibold text-[#162a3e]">
                  Legal Disclosures
                </h3>

                <p className="mt-0.5 text-xs text-gray-500">
                  Add the required legal information for your form.
                </p>
              </div>
            </div>

            {/* Legal Disclosure Title */}
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-[#162a3e]">
                Title
                <span className="text-gray-500 font-normal">(Optional)</span>
                <InfoTooltip text="Optional title for the legal disclosure." />
              </label>

              <Input
                type="text"
                placeholder="e.g., By submitting this form, you agree to..."
                className={inputClass}
                {...register("legalDisclosures.title")}
              />

              {errors.legalDisclosures?.title && (
                <p className={errorClass}>
                  {errors.legalDisclosures?.title.message}
                </p>
              )}
            </div>

            {/* Legal Disclosure Description */}
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                Description
                <span className="text-gray-500 font-normal">(Optional)</span>
                <InfoTooltip text="Explain the terms users agree to when submitting the form." />
              </label>

              <textarea
                rows={3}
                placeholder="By submitting this form, you agree to receive marketing communications from us. You can unsubscribe anytime."
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm outline-none focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
                {...register("legalDisclosures.description")}
              />

              {errors.legalDisclosures?.description && (
                <p className={errorClass}>
                  {errors.legalDisclosures?.description.message}
                </p>
              )}
            </div>
          </div>

          {/* Default End Page */}
          <div className="space-y-5 rounded-lg border border-gray-200 p-4">
            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-blue-50">
                <ClipboardCheck className="h-4.5 w-4.5 text-[#162a3e]" />
              </span>

              <div>
                <h3 className="text-sm font-semibold text-[#162a3e]">
                  Default End Page
                </h3>

                <p className="mt-0.5 text-xs text-gray-500">
                  Message shown after the form is submitted.
                </p>
              </div>
            </div>

            {/* Headline */}
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Headline
                <InfoTooltip text="Headline displayed after successful submission." />
              </label>

              <Input
                type="text"
                placeholder="Sent!"
                className={inputClass}
                {...register("defaultEndPage.headline")}
              />

              {errors.defaultEndPage?.headline && (
                <p className={errorClass}>
                  {errors.defaultEndPage?.headline.message}
                </p>
              )}
            </div>

            {/* End Page Description */}
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Description
                <InfoTooltip text="Message shown to the user after submitting the form." />
              </label>

              <textarea
                rows={3}
                placeholder="Thanks! We will contact you shortly."
                className="w-full rounded-md border border-gray-300 p-2.5 text-sm outline-none focus:border-[#1a2b4b] focus:ring-2 focus:ring-[#1a2b4b]"
                {...register("defaultEndPage.description")}
              />

              {errors.defaultEndPage?.description && (
                <p className={errorClass}>
                  {errors.defaultEndPage?.description.message}
                </p>
              )}
            </div>

            {/* CTA */}
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Call To Action
                <InfoTooltip text="Choose the action available on the end page." />
              </label>

              <Controller
                name="defaultEndPage.endPageProperties.0.callToAction"
                control={control}
                render={({ field }) => (
                  <Select
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={[
                      {
                        label: "View Website",
                        value: "VIEW_WEBSITE",
                      },
                    ]}
                    placeholder="Select action"
                  />
                )}
              />

              {errors.defaultEndPage?.endPageProperties?.[0]?.callToAction && (
                <p className={errorClass}>
                  {
                    errors.defaultEndPage?.endPageProperties?.[0]?.callToAction
                      .message
                  }
                </p>
              )}
            </div>

            {/* Website URL */}
            <div>
              <label className="mb-1 flex items-center gap-1 text-sm font-medium text-gray-900">
                <span className="text-red-500">*</span>
                Website URL
                <InfoTooltip text="Website users will be redirected to." />
              </label>

              <Input
                type="url"
                placeholder="https://ziax.ai/"
                className={inputClass}
                {...register("defaultEndPage.endPageProperties.0.url")}
              />

              {errors.defaultEndPage?.endPageProperties?.[0]?.url && (
                <p className={errorClass}>
                  {errors.defaultEndPage?.endPageProperties?.[0]?.url.message}
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-4">
          <label
            htmlFor="snapchat-properties"
            className="mb-1 block text-sm font-medium text-gray-900"
          >
            Properties{" "}
            <span className="font-normal text-gray-500">(Optional)</span>
          </label>
          <Input
            id="snapchat-properties"
            type="text"
            placeholder="Enter properties"
            className={inputClass}
            {...register("properties")}
          />
        </div>
      </fieldset>
    </form>
  );
});

SnapchatCampaignsStep1.displayName = "SnapchatCampaignsStep1";

export default SnapchatCampaignsStep1;
