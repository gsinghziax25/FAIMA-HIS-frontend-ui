import * as yup from "yup";

const requiredText = (message) => yup.string().trim().required(message);
const httpUrl = () =>
  yup
    .string()
    .trim()
    .url("Please enter a valid URL.")
    .test(
      "http-url",
      "Please enter a valid URL.",
      (value) => !value || /^https?:\/\//i.test(value)
    );

export const snapchatInstantFormSchema = yup.object({
  formName: requiredText("Form name is required."),
  specialty: yup
    .array()
    .of(requiredText("Please select a valid speciality."))
    .min(1, "Please select at least 1 speciality.")
    .required("Please select at least 1 speciality."),

  title: requiredText("Title is required.").max(
    25,
    "Title can be at most 25 characters."
  ),

  description: requiredText("Description is required.").max(
    180,
    "Description can be at most 180 characters."
  ),

  privacyPolicyUrl: httpUrl(),
  properties: yup.string(),

  formFields: yup
    .array()
    .test(
      "selected-question",
      "Please select at least one question.",
      (fields) => fields?.some((question) => question.checked)
    )
    .test(
      "question-label",
      "Please enter a question label.",
      (fields) =>
        !fields ||
        fields
          .filter((question) => question.checked)
          .every((question) => question.label?.trim())
    ),

  legalDisclosures: yup.object({
    title: yup
      .string()
      .trim()
      .max(35, "Legal title can be at most 35 characters.")
      .test(
        "legal-title-required",
        "Title is required when description is filled.",
        function (value) {
          const { description } = this.parent;
          return !description?.trim() || Boolean(value?.trim());
        }
      ),
    description: yup
      .string()
      .trim()
      .max(80, "Legal description can be at most 80 characters.")
      .test(
        "legal-description-required",
        "Description is required when title is filled.",
        function (value) {
          const { title } = this.parent;
          return !title?.trim() || Boolean(value?.trim());
        }
      ),
  }),

  defaultEndPage: yup.object({
    headline: requiredText("Headline is required."),
    description: requiredText("End page description is required."),
    endPageProperties: yup.array().of(
      yup.object({
        callToAction: requiredText("Please select a call to action."),
        url: httpUrl().required("Website URL is required."),
      })
    ),
  }),
});
