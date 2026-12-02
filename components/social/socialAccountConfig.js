import { FaSnapchatGhost } from "react-icons/fa";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";

export const SOCIAL_ACCOUNTS_PATH = "/crm/dashboard/connections/socialAccounts";

export const SOCIAL_STORAGE = {
  googleAds: {
    oauthState: "google_ads_oauth_state",
  },
  snapchat: {
    oauthState: "snapchat_oauth_state",
  },
  facebook: {
    token: "facebook_access_token",
    name: "facebook_account_name",
    details: "facebook_account_details",
  },
  instagram: {
    token: "instagram_access_token",
    name: "instagram_account_name",
    details: "instagram_account_details",
    oauthState: "instagram_oauth_state",
  },
};

export const SOCIAL_ACCOUNT_DEFINITIONS = [
  {
    id: "facebook",
    name: "Facebook",
    placeholder: "Facebook page",
    // Dictionary key (module "dashboard") for the translated placeholder; consumers should
    // prefer t(placeholderKey, { defaultValue: placeholder }).
    placeholderKey: "social.accounts.placeholder.facebook",
    status: "disconnected",
    icon: FaFacebookF,
    iconClass: "border-blue-200 bg-blue-50 text-blue-600",
  },
  {
    id: "instagram",
    name: "Instagram",
    placeholder: "Instagram account",
    // Dictionary key (module "dashboard") for the translated placeholder; consumers should
    // prefer t(placeholderKey, { defaultValue: placeholder }).
    placeholderKey: "social.accounts.placeholder.instagram",
    status: "disconnected",
    icon: FaInstagram,
    iconClass: "border-pink-200 bg-pink-50 text-pink-600",
  },
  {
    id: "snapchat",
    name: "Snapchat",
    placeholder: "Snapchat account",
    status: "disconnected",
    icon: FaSnapchatGhost,
    iconClass:
      "border-[#FFFC00] bg-[#FFFC00] text-white [&_svg]:h-7 [&_svg]:w-7 [&_svg]:stroke-black [&_svg]:stroke-[20] [&_svg]:[stroke-linejoin:round]",
  },
  {
    id: "googleAds",
    name: "Google Ads",
    placeholder: "Google Ads account",
    status: "disconnected",
    icon: FcGoogle,
    iconClass: "border-gray-300 bg-white [&_svg]:h-7 [&_svg]:w-7",
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    placeholder: "ABC Properties Company Page",
    status: "expired",
    icon: FaLinkedinIn,
    iconClass: "border-sky-200 bg-sky-50 text-sky-700",
  },
  {
    id: "tiktok",
    name: "TikTok",
    placeholder: "TikTok account",
    // Dictionary key (module "dashboard") for the translated placeholder; consumers should
    // prefer t(placeholderKey, { defaultValue: placeholder }).
    placeholderKey: "social.accounts.placeholder.tiktok",
    status: "disconnected",
    icon: FaTiktok,
    iconClass: "border-slate-300 bg-slate-100 text-slate-800",
  },
  {
    id: "x",
    name: "X",
    placeholder: "X account",
    // Dictionary key (module "dashboard") for the translated placeholder; consumers should
    // prefer t(placeholderKey, { defaultValue: placeholder }).
    placeholderKey: "social.accounts.placeholder.x",
    status: "disconnected",
    icon: FaXTwitter,
    iconClass: "border-slate-300 bg-slate-100 text-slate-800",
  },
  {
    id: "youtube",
    name: "YouTube",
    placeholder: "YouTube channel",
    // Dictionary key (module "dashboard") for the translated placeholder; consumers should
    // prefer t(placeholderKey, { defaultValue: placeholder }).
    placeholderKey: "social.accounts.placeholder.youtube",
    status: "disconnected",
    icon: FaYoutube,
    iconClass: "border-red-200 bg-red-50 text-red-600",
  },
];

export function getFacebookAccountName(data) {
  return data?.name || data?.pageName || data?.facebookPageName || "";
}

export function getGoogleAdsName(data) {
  return (
    data?.userName ||
    data?.username ||
    data?.descriptiveName ||
    data?.name ||
    data?.accountName ||
    data?.customer?.descriptiveName ||
    data?.email ||
    ""
  );
}

export function getSnapchatAccountName(data) {
  return (
    data?.displayName ||
    data?.name ||
    data?.accountName ||
    data?.username ||
    data?.display_name ||
    data?.profile?.display_name ||
    data?.profile?.name ||
    data?.account?.name ||
    ""
  );
}

export function getInstagramAccountName(data) {
  return (
    data?.instagramAccounts?.[0]?.name ||
    data?.instagramAccounts?.[0]?.pageName ||
    data?.pageName ||
    data?.username ||
    data?.account_name ||
    data?.page_name ||
    data?.instagram_username ||
    data?.ig_username ||
    data?.profile?.username ||
    data?.profile?.name ||
    data?.account?.username ||
    data?.account?.name ||
    ""
  );
}
