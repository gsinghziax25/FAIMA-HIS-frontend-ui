import * as yup from "yup";
import type { FormValues } from "../constants";
import type { SnapchatCampaignFields } from "@/utils/snapchatCampaign";
import type { GoogleAdsCampaignFields } from "@/utils/googleAdsCampaign";

export type CampaignFormState = FormValues &
  SnapchatCampaignFields &
  GoogleAdsCampaignFields;

const text = () => yup.string().defined();
const requiredText = (message: string) =>
  text().test("required-text", message, (value) => Boolean(value?.trim()));
const validDate = (value: string) => Number.isFinite(new Date(value).getTime());
const microBudget = (label: string, required = true) =>
  (required ? requiredText(`Please enter ${label}.`) : text()).test(
    "positive-integer",
    `${label} must be a positive whole number in micro units.`,
    (value) =>
      !value?.trim() ||
      (Number.isSafeInteger(Number(value)) && Number(value) > 0)
  );

export function createCampaignSchema(
  isEdit: boolean
): yup.ObjectSchema<CampaignFormState> {
  const snapchatOnly = (schema: yup.StringSchema<string>) =>
    text().when("platform", {
      is: (platform: string) =>
        !isEdit && platform?.toLowerCase() === "snapchat",
      then: () => schema,
    });
  const googleOnly = (schema: yup.StringSchema<string>) =>
    text().when("platform", {
      is: (platform: string) => platform?.toLowerCase() === "googleads",
      then: () => schema,
    });
  const schedule = (schema: yup.StringSchema<string>) =>
    text().when("platform", {
      is: (platform: string) =>
        platform?.toLowerCase() === "googleads" ||
        (!isEdit && platform?.toLowerCase() === "snapchat"),
      then: () => schema,
    });

  return yup.object({
    platform: requiredText("Please select a connected platform."),
    adAccount: text().when("platform", {
      is: (platform: string) => platform?.toLowerCase() !== "googleads",
      then: () => requiredText("Please select an ad account."),
    }),
    campaignName: requiredText("Please enter a campaign name.").max(
      120,
      "Campaign name must be 120 characters or fewer."
    ),
    objective: text().when("platform", {
      is: (platform: string) => platform?.toLowerCase() !== "googleads",
      then: () => requiredText("Please select an objective."),
    }),
    deliveryStatus: yup
      .mixed<FormValues["deliveryStatus"]>()
      .oneOf(["paused", "active"], "Please select a delivery status.")
      .defined(),
    specialCategory: yup
      .mixed<FormValues["specialCategory"]>()
      .oneOf(
        ["none", "housing", "financial", "employment", "social"],
        "Please select a special ad category."
      )
      .defined(),
    specialCategoryCountry: text(),
    startTime: schedule(
      text()
        .when("platform", {
          is: (platform: string) => platform?.toLowerCase() === "snapchat",
          then: (schema) =>
            schema.test(
              "required-start",
              "Please select a start date and time.",
              (value) => Boolean(value?.trim())
            ),
        })
        .test(
          "valid-start",
          "Please enter a valid start date and time.",
          (value) => !value || validDate(value)
        )
    ),
    endTime: schedule(
      text()
        .test(
          "valid-end",
          "Please enter a valid end date and time.",
          (value) => !value || validDate(value)
        )
        .test(
          "date-order",
          "End time must be after start time.",
          function (value) {
            const start = this.parent.startTime;
            return (
              !value ||
              !start ||
              !validDate(value) ||
              !validDate(start) ||
              new Date(value) > new Date(start)
            );
          }
        )
    ),
    dailyBudgetMicro: snapchatOnly(microBudget("Daily budget", false)),
    budgetName: isEdit
      ? text()
      : googleOnly(requiredText("Please enter a budget name.")),
    amountMicros: googleOnly(microBudget("Budget amount")),
    lifetimeSpendCapMicro: snapchatOnly(
      microBudget("Lifetime spend cap", false)
    ),
  });
}
