"use client";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info } from "lucide-react";
import { useT } from "@/lib/i18n/useT";

export type SpecialCategory =
  | "none"
  | "housing"
  | "financial"
  | "employment"
  | "social";
export type Option = { label: string; value: string };

export const DELIVERY_STATUSES: {
  id: "paused" | "active";
  title: string;
  description: string;
}[] = [
  { id: "paused", title: "Paused", description: "Review safely before launch" },
  {
    id: "active",
    title: "Active",
    description: "Eligible to deliver immediately",
  },
];

export type FormValues = {
  adAccount: string;
  platform: string;
  campaignName: string;
  objective: string;
  deliveryStatus: "paused" | "active";
  specialCategory: SpecialCategory;
  specialCategoryCountry: string;
};

export const COUNTRIES: Option[] = [
  { label: "India (IN)", value: "IN" },
  { label: "United States (US)", value: "US" },
  { label: "United Kingdom (GB)", value: "GB" },
  { label: "Canada (CA)", value: "CA" },
  { label: "Australia (AU)", value: "AU" },
  { label: "Saudi Arabia (SA)", value: "SA" },
  { label: "United Arab Emirates (AE)", value: "AE" },
];

export const PLATFORMS: Option[] = [
  { label: "Facebook", value: "Facebook" },
  { label: "Instagram", value: "Instagram" },
  { label: "Snapchat", value: "Snapchat" },
  { label: "Google Ads", value: "GoogleAds" },
  { label: "Instagram Ads", value: "InstagramAds" },
];

export const OBJECTIVES: Option[] = [
  { label: "Lead Generation", value: "OUTCOME_LEADS" },
];

export const SPECIAL_CATEGORIES: {
  id: SpecialCategory;
  label: string;
  value: string | null;
}[] = [
  { id: "none", label: "None", value: "NONE" },
  { id: "housing", label: "Housing", value: "HOUSING" },
  {
    id: "financial",
    label: "Financial products and services",
    value: "FINANCIAL_PRODUCTS_SERVICES",
  },
  { id: "employment", label: "Employment", value: "EMPLOYMENT" },
  {
    id: "social",
    label: "Social issues, elections or politics",
    value: "ISSUES_ELECTIONS_POLITICS",
  },
];

export const INITIAL_VALUES: FormValues = {
  adAccount: "",
  platform: PLATFORMS[0].value,
  campaignName: "",
  objective: OBJECTIVES[0].value,
  deliveryStatus: DELIVERY_STATUSES[0].id,
  specialCategory: SPECIAL_CATEGORIES[0].id,
  specialCategoryCountry: COUNTRIES[0].value,
};

export type QuestionType =
  | "FULL_NAME"
  | "FIRST_NAME"
  | "LAST_NAME"
  | "EMAIL"
  | "WORK_EMAIL"
  | "EMAIL_ALIAS"
  | "PHONE"
  | "PHONE_OTP"
  | "WORK_PHONE_NUMBER"
  | "WHATSAPP_NUMBER"
  | "USER_PROVIDED_PHONE_NUMBER"
  | "GENDER"
  | "DOB"
  | "MARITIAL_STATUS"
  | "RELATIONSHIP_STATUS"
  | "MILITARY_STATUS"
  | "EDUCATION_LEVEL"
  | "JOB_TITLE"
  | "COMPANY_NAME"
  | "WEBSITE"
  | "CITY"
  | "STATE"
  | "PROVINCE"
  | "COUNTRY"
  | "STREET_ADDRESS"
  | "ADDRESS_LINE_TWO"
  | "POST_CODE"
  | "ZIP"
  | "DATE_TIME"
  | "JOIN_CODE"
  | "VIN"
  | "LICENSE_PLATE"
  | "THREAD_LINK"
  | "MESSENGER"
  | "FACEBOOK_LEAD_ID"
  | "ID_CPF"
  | "ID_AR_DNI"
  | "ID_CL_RUT"
  | "ID_CO_CC"
  | "ID_EC_CI"
  | "ID_PE_DNI"
  | "ID_MX_RFC"
  | "LOCAL_DEALER"
  | "STORE_LOOKUP"
  | "STORE_LOOKUP_WITH_TYPEAHEAD"
  | "SLIDER"
  | "CUSTOM";

export interface Question {
  id: string;
  checked: boolean;
  label: string;
  type: QuestionType;
  required: boolean;
  customKey?: string;
  options?: string;
  min?: number;
  max?: number;
  step?: number;
  dataSource?: string;
}

export const QUESTION_TYPE_GROUPS: {
  label: string;
  options: { value: QuestionType; label: string }[];
}[] = [
  {
    label: "Standard fields",
    options: [
      { value: "FULL_NAME", label: "Full name" },
      { value: "FIRST_NAME", label: "First name" },
      { value: "LAST_NAME", label: "Last name" },
      { value: "EMAIL", label: "Email" },
      { value: "WORK_EMAIL", label: "Work email" },
      { value: "EMAIL_ALIAS", label: "Email alias" },
      { value: "PHONE", label: "Phone" },
      { value: "PHONE_OTP", label: "Phone (OTP verified)" },
      { value: "WORK_PHONE_NUMBER", label: "Work phone number" },
      { value: "WHATSAPP_NUMBER", label: "WhatsApp number" },
      {
        value: "USER_PROVIDED_PHONE_NUMBER",
        label: "User-provided phone number",
      },
      { value: "GENDER", label: "Gender" },
      { value: "DOB", label: "Date of birth" },
      { value: "MARITIAL_STATUS", label: "Marital status" },
      { value: "RELATIONSHIP_STATUS", label: "Relationship status" },
      { value: "MILITARY_STATUS", label: "Military status" },
      { value: "EDUCATION_LEVEL", label: "Education level" },
      { value: "JOB_TITLE", label: "Job title" },
      { value: "COMPANY_NAME", label: "Company name" },
      { value: "WEBSITE", label: "Website" },
      { value: "CITY", label: "City" },
      { value: "STATE", label: "State" },
      { value: "PROVINCE", label: "Province" },
      { value: "COUNTRY", label: "Country" },
      { value: "STREET_ADDRESS", label: "Street address" },
      { value: "ADDRESS_LINE_TWO", label: "Address line 2" },
      { value: "POST_CODE", label: "Postal code" },
      { value: "ZIP", label: "ZIP code" },
      { value: "DATE_TIME", label: "Date/time" },
      { value: "JOIN_CODE", label: "Join/referral code" },
      { value: "VIN", label: "Vehicle identification number" },
      { value: "LICENSE_PLATE", label: "License plate" },
      { value: "THREAD_LINK", label: "Messaging thread link" },
      { value: "MESSENGER", label: "Messenger contact" },
      { value: "FACEBOOK_LEAD_ID", label: "Facebook lead ID" },
    ],
  },
  {
    label: "National ID",
    options: [
      { value: "ID_CPF", label: "Brazil CPF" },
      { value: "ID_AR_DNI", label: "Argentina DNI" },
      { value: "ID_CL_RUT", label: "Chile RUT" },
      { value: "ID_CO_CC", label: "Colombia CC" },
      { value: "ID_EC_CI", label: "Ecuador CI" },
      { value: "ID_PE_DNI", label: "Peru DNI" },
      { value: "ID_MX_RFC", label: "Mexico RFC" },
    ],
  },
  {
    label: "Configurable fields",
    options: [
      { value: "LOCAL_DEALER", label: "Local dealer" },
      { value: "STORE_LOOKUP", label: "Store lookup" },
      {
        value: "STORE_LOOKUP_WITH_TYPEAHEAD",
        label: "Store lookup (typeahead)",
      },
      { value: "SLIDER", label: "Slider" },
      { value: "CUSTOM", label: "Custom" },
    ],
  },
];

const DATA_SOURCE_TYPES = new Set<QuestionType>([
  "LOCAL_DEALER",
  "STORE_LOOKUP",
  "STORE_LOOKUP_WITH_TYPEAHEAD",
]);

export function needsExtraConfig(type: QuestionType) {
  return type === "CUSTOM" || type === "SLIDER" || DATA_SOURCE_TYPES.has(type);
}

export function slugify(label: string) {
  return label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export function toApiQuestion(q: Question) {
  switch (q.type) {
    case "CUSTOM":
      return {
        type: "CUSTOM",
        key: q.customKey?.trim() || slugify(q.label) || q.id,
        label: q.label,
        options: (q.options || "")
          .split(",")
          .map((o) => o.trim())
          .filter(Boolean),
      };

    case "SLIDER":
      return {
        type: "SLIDER",
        min: q.min ?? 0,
        max: q.max ?? 100,
        step: q.step ?? 1,
      };

    case "LOCAL_DEALER":
    case "STORE_LOOKUP":
    case "STORE_LOOKUP_WITH_TYPEAHEAD":
      return { type: q.type, dataSource: q.dataSource?.trim() || "" };
    default:
      return { type: q.type };
  }
}

export const DEFAULT_QUESTIONS: Question[] = [
  {
    id: "1",
    checked: true,
    label: "Full Name",
    type: "FULL_NAME",
    required: true,
  },
  { id: "2", checked: true, label: "Email", type: "EMAIL", required: true },
  { id: "3", checked: true, label: "Phone", type: "PHONE", required: true },
  { id: "4", checked: true, label: "Gender", type: "GENDER", required: false },
  { id: "5", checked: true, label: "DOB", type: "DOB", required: false },
  {
    id: "6",
    checked: true,
    label: "Country",
    type: "COUNTRY",
    required: false,
  },
];

export const BID_STRATEGY_OPTIONS = [
  "LOWEST_COST_WITHOUT_CAP",
  "LOWEST_COST_WITH_BID_CAP",
  "COST_CAP",
  "LOWEST_COST_WITH_MIN_ROAS",
];

export const OPTIMIZATION_CODE_OPTIONS = [
  "LEAD_FORM_SUBMISSIONS ",
  "IMPRESSIONS ",
];

export const MEDIA_TYPE = [
  "IMAGE",
  "VIDEO",
  "LENS_PACKAGE",
  "LENS_CORE",
  "LENS_SCRIPT_LIBRARY",
  "VOICE_OVER",
  "LOTTIE",
];

export const STATUS_OPTIONS = ["PAUSED", "ACTIVE"];

export function validateAdSetAge(value: unknown, t?: any) {
  const msg = (key: string, fallback: string) => (t ? t(key) : fallback);
  if (value == null || String(value).trim() === "")
    return msg("campaignsB.validation.ageRequired", "Please enter an age.");
  const age = Number(value);
  if (Number.isFinite(age) && age < 18)
    return msg("campaignsB.validation.ageMin", "Age must be 18 or above.");
  if (!Number.isInteger(age))
    return msg(
      "campaignsB.validation.ageWhole",
      "Please enter a valid whole-number age."
    );
  if (age > 65)
    return msg("campaignsB.validation.ageMax", "Age must be 65 or below.");
  return "";
}

export function validateAdSetTargeting(
  targeting?: {
    age_min?: unknown;
    age_max?: unknown;
  },
  t?: any
) {
  const error =
    validateAdSetAge(targeting?.age_min, t) ||
    validateAdSetAge(targeting?.age_max, t);
  if (error) return error;
  return Number(targeting?.age_max) < Number(targeting?.age_min)
    ? t
      ? t("campaignsB.validation.ageRange")
      : "Maximum age must be greater than or equal to minimum age."
    : "";
}

export interface CreativeFormState {
  instagramActorId: string;
  creativeName: string;
  imageHash: string;
  imageFileName: string | null;
  imagePreviewUrl: string;
  primaryMessage: string;
  headline: string;
  destinationLink: string;
  callToAction: string;
  brandName: string;
  properties: string;
  topSnapMediaId: string;
  mediaType: string;
  profileId: string;
}

interface CreativeValidationOptions {
  isSnapchat: boolean;
  isInstagramCampaign: boolean;
  shouldUpdate: boolean;
  originalImageHash: string;
}

const text = () => yup.string().defined();
const requiredText = (message: string) =>
  text().test("required-text", message, (value) => Boolean(value?.trim()));

export function createCreativeSchema({
  isSnapchat,
  isInstagramCampaign,
  shouldUpdate,
  originalImageHash,
}: CreativeValidationOptions): yup.ObjectSchema<CreativeFormState> {
  return yup.object({
    creativeName: requiredText("Please enter a creative name."),
    instagramActorId:
      isInstagramCampaign && !shouldUpdate
        ? requiredText("Please enter an Instagram actor ID.")
        : text(),
    mediaType: isSnapchat
      ? requiredText("Please select a media type.")
      : text(),
    topSnapMediaId: isSnapchat
      ? requiredText("Please upload ad media.")
      : text(),
    imageHash: isSnapchat
      ? text()
      : text().test(
          "uploaded-image",
          "Please upload an ad image.",
          (value) =>
            Boolean(value) || (shouldUpdate && value === originalImageHash)
        ),
    primaryMessage:
      !isSnapchat && !shouldUpdate
        ? requiredText("Please enter a primary message.")
        : text(),
    headline:
      !shouldUpdate || isSnapchat
        ? requiredText("Please enter a headline.")
        : text(),

    destinationLink:
      !isSnapchat && !shouldUpdate
        ? requiredText("Please enter a destination link.").test(
            "http-url",
            "Please enter a valid HTTP or HTTPS URL.",
            (value) => {
              if (!value?.trim()) return true;
              try {
                return ["http:", "https:"].includes(new URL(value).protocol);
              } catch {
                return false;
              }
            }
          )
        : text(),
    // brandName: isSnapchat ? requiredText("Please enter a brand name.") : text(),
    brandName: text().nullable().notRequired(),
    // callToAction:
    //   !shouldUpdate || isSnapchat
    //     ? requiredText("Please select a call to action.")
    //     : text(),

    callToAction: text().nullable().notRequired(),
    properties: text(),
    imageFileName: yup.string().nullable().defined(),
    imagePreviewUrl: text(),
    profileId: text(),
  });
}

import * as yup from "yup";

export interface AdSetFormState {
  adSetName: string;
  dailyBudget: string;
  currency: string;
  countries: string[];
  status: string;
  minAge: string;
  maxAge: string;
  bidStrategy: string;
  optimizationGoal: string;
  startDateTime: string;
  endDateTime: string;
  properties: string;
}

const requiredText2 = (message: string) =>
  text().test("required-text", message, (value) => Boolean(value?.trim()));
const age = (label: string, minAge: number, maxAge: number) =>
  requiredText2(`Please enter ${label}.`).test(
    "age-range",
    `Age must be a whole number between ${minAge} and ${maxAge}.`,
    (value) =>
      !value?.trim() ||
      (Number.isInteger(Number(value)) &&
        Number(value) >= minAge &&
        Number(value) <= maxAge)
  );
const validDate = (value: string) => Number.isFinite(new Date(value).getTime());

export function createAdSetSchema({
  isSnapchat,
  shouldUpdate,
}: {
  isSnapchat: boolean;
  shouldUpdate: boolean;
}): yup.ObjectSchema<AdSetFormState> {
  return yup.object({
    adSetName: requiredText2("Please enter an ad set name."),
    dailyBudget: requiredText2("Please enter a daily budget.").test(
      "positive-budget",
      "Please enter a valid daily budget greater than 0.",
      (value) => {
        if (!value?.trim()) return true;
        const amount = Number(value);
        const micros = Math.round(amount * 1000000);
        return (
          Number.isFinite(amount) &&
          amount > 0 &&
          (!isSnapchat || (Number.isSafeInteger(micros) && micros > 0))
        );
      }
    ),
    currency: text(),
    countries: yup
      .array()
      .of(yup.string().required())
      .defined()
      .min(!shouldUpdate ? 1 : 0, "Please select at least one country."),
    status: text().oneOf(["ACTIVE", "PAUSED"], "Please select a valid status."),
    minAge:
      isSnapchat && shouldUpdate
        ? text()
        : age("a minimum age", isSnapchat ? 13 : 18, isSnapchat ? 55 : 65),
    maxAge: (isSnapchat && shouldUpdate
      ? text()
      : age("a maximum age", isSnapchat ? 13 : 18, isSnapchat ? 55 : 65)
    ).test(
      "age-order",
      "Maximum age must be greater than or equal to minimum age.",
      function (value) {
        return (
          !value?.trim() ||
          !this.parent.minAge?.trim() ||
          Number(value) >= Number(this.parent.minAge)
        );
      }
    ),
    bidStrategy: isSnapchat
      ? requiredText2("Please select a bid strategy.").oneOf(
          ["AUTO_BID"],
          "Please select AUTO_BID for Snapchat."
        )
      : requiredText2("Please select a bid strategy."),
    optimizationGoal:
      isSnapchat && !shouldUpdate
        ? requiredText2("Please select an optimization goal.")
        : text(),
    startDateTime: text()
      .nullable()
      .notRequired()
      .test(
        "valid-start",
        "Please enter a valid start date and time.",
        (value) => !value || validDate(value)
      ),

    endDateTime: text()
      .nullable()
      .notRequired()
      .test(
        "valid-end",
        "Please enter a valid end date and time.",
        (value) => !value || validDate(value)
      )
      .test(
        "date-order",
        "End date must be after the start date.",
        function (value) {
          const start = this.parent.startDateTime;
          return (
            !value ||
            !start ||
            !validDate(value) ||
            !validDate(start) ||
            new Date(value) > new Date(start)
          );
        }
      ),
    properties: text(),
  });
}

export const MATCH_TYPES = ["BROAD", "PHRASE", "EXACT"];

export const newKeyword = {
  text: "",
  matchType: "BROAD",
  status: "ENABLED",
};

export const LANGUAGE_OPTIONS = [
  { label: "English", value: "1000" },
  { label: "German", value: "1001" },
  { label: "French", value: "1002" },
  { label: "Spanish", value: "1003" },
  { label: "Italian", value: "1004" },
  { label: "Portuguese", value: "1014" },
  { label: "Dutch", value: "1010" },
  { label: "Arabic", value: "1019" },
  { label: "Hindi", value: "1023" },
  { label: "Urdu", value: "1037" },
  { label: "Bengali", value: "1056" },
  { label: "Gujarati", value: "1072" },
  { label: "Kannada", value: "1086" },
  { label: "Marathi", value: "1101" },
  { label: "Malayalam", value: "1098" },
  { label: "Punjabi", value: "1110" },
  { label: "Tamil", value: "1130" },
  { label: "Telugu", value: "1012" },
];

export const LOCATION_OPTIONS = [
  { label: "India", value: "2356" },
  { label: "United States", value: "2840" },
  { label: "Canada", value: "2124" },
  { label: "United Kingdom", value: "2826" },
  { label: "Saudi Arabia", value: "2682" },
  { label: "United Arab Emirates", value: "2784" },
  { label: "Australia", value: "2036" },
  { label: "Germany", value: "2276" },
  { label: "France", value: "2250" },
  { label: "Spain", value: "2724" },
  { label: "Italy", value: "2380" },
];
export const googleAdsStep2Schema = yup.object({
  adGroupName: yup.string().trim().required("Ad group name is required."),

  status: yup.string().trim().optional(),

  cpcBidMicros: yup
    .number()
    .transform((value, originalValue) =>
      originalValue === "" ? undefined : value
    )
    .optional(),
  keywords: yup
    .array()
    .of(
      yup.object({
        text: yup.string().trim().optional(),
        matchType: yup.string().optional(),
        status: yup.string().optional(),
      })
    )
    .optional(),

  // locationCriterionIds: yup
  //   .array()
  //   .of(yup.string())
  //   .min(1, "Select at least one location.")
  //   .required("Select at least one location."),

  // languageCriterionIds: yup
  //   .array()
  //   .of(yup.string())
  //   .min(1, "Select at least one language.")
  //   .required("Select at least one language."),
});

export const InfoTooltip = ({ text }: { text: string }) => {
  const t = useT("crm");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={t("campaignsB.tooltip.moreInfo")}
          className="rounded-full text-gray-500 hover:text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Info className="h-4 w-4" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{text}</TooltipContent>
    </Tooltip>
  );
};
