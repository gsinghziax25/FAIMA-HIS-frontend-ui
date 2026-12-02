"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, Lock } from "lucide-react";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import {
  useGetCampaignsDetailsByIdQuery,
  useSnapchatCampaignDetailsQuery,
} from "@/features/api/leadApi";
import { getCampaignWizardContext } from "@/utils/campaignWizardContext";
import { useT } from "@/lib/i18n/useT";

export default function CampaignLayout({ children }: { children: any }) {
  const t = useT("crm");
  const STEPS = [
    { id: 1, title: t("campaignsC.wizard.steps.instantForm") },
    { id: 2, title: t("campaignsC.wizard.steps.adSet") },
    { id: 3, title: t("campaignsC.wizard.steps.adCreative") },
    { id: 4, title: t("campaignsC.wizard.steps.ad") },
  ];
  const pathname = usePathname();
  const googleAdsStep = pathname.match(/\/googleAdsCampagnsStep([1-3])\/?$/);
  const isGoogleAds = Boolean(googleAdsStep);
  const steps = isGoogleAds
    ? [
        { id: 1, title: "Create Instant Form" },
        { id: 2, title: "Configure the Google Ad" },
        { id: 3, title: "Ad Google Ads" },
      ]
    : STEPS;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const authContext = getAuthContext();
  const wizardContext = getCampaignWizardContext();
  const urlCampaignId =
    searchParams.get("campaignId") || searchParams.get("id");
  const campaignId = urlCampaignId || wizardContext.campaignId;
  const isEditParam = searchParams.get("IsEdit") || searchParams.get("isEdit");
  const isEdit =
    isEditParam !== null
      ? isEditParam === "true"
      : Boolean(urlCampaignId || wizardContext.isEdit);
  const connectionId =
    searchParams.get("connectionId") || wizardContext.activeConnectionId;
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const platform = (
    searchParams.get("platform") ||
    wizardContext.platform ||
    ""
  ).toLowerCase();
  const isSnapchat = !isGoogleAds && platform === "snapchat";
  const isMeta =
    !isGoogleAds && (platform === "facebook" || platform === "instagram");
  const { currentData: genericCampaignDetails } =
    useGetCampaignsDetailsByIdQuery(
      { campaignId, entityId, connectionId },
      {
        skip:
          !isMeta ||
          pathname.endsWith("/create") ||
          !isEdit ||
          !campaignId ||
          !entityId ||
          !connectionId,
        refetchOnMountOrArgChange: true,
      }
    );
  const { currentData: snapchatCampaignDetails } =
    useSnapchatCampaignDetailsQuery(
      { campaignId, entityId, connectionId },
      {
        skip:
          !isSnapchat ||
          pathname.endsWith("/create") ||
          !isEdit ||
          !campaignId ||
          !entityId ||
          !connectionId,
        refetchOnMountOrArgChange: true,
      }
    );
  const campaignDetailsData = isSnapchat
    ? snapchatCampaignDetails
    : genericCampaignDetails;

  if (pathname.endsWith("/create")) {
    return <>{children}</>;
  }

  const currentStep = googleAdsStep
    ? Number(googleAdsStep[1])
    : pathname.includes("campaignStep1")
    ? 1
    : pathname.includes("campaignStep2")
    ? 2
    : pathname.includes("campaignStep3")
    ? 3
    : pathname.includes("campaignStep4")
    ? 4
    : 1;

  const details = campaignDetailsData?.data;
  const savedStepRecords = [
    details?.instantForms,
    isSnapchat ? details?.adSquads : details?.adSets,
    isSnapchat ? details?.creatives : details?.adCreatives,
    details?.ads,
  ];
  const isCompleted = (id: number) => {
    if (id < currentStep) return true;
    if (!isEdit) return false;
    const records = savedStepRecords[id - 1];
    return Array.isArray(records) && records.length > 0;
  };
  const isLocked = (id: number) =>
    id !== 1 && currentStep < id && !isCompleted(id);

  return (
    <div
      className="min-h-screen bg-gray-50 px-6 py-8 font-sans text-gray-800"
      style={{ padding: "30px" }}
    >
      {/* <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#192e43] hover:text-[#111f30] transition-colors"
      >
        <FiArrowLeft className="text-[16px]" />
        <span>Back</span>
      </button> */}

      <div className="w-full">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            {t("campaignsC.wizard.title")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("campaignsC.wizard.subtitle")}
          </p>
        </div>

        {/* Stepper Navigation */}
        <div className="flex flex-wrap bg-white rounded-xl shadow-sm border border-gray-200 p-2 mb-6">
          {steps.map((step) => {
            const active = currentStep === step.id;
            const completed = isCompleted(step.id);
            const locked = isLocked(step.id);

            return (
              <div
                key={step.id}
                aria-current={active ? "step" : undefined}
                className={`flex items-center gap-3 rounded-lg px-6 py-3 min-w-max flex-1 transition-colors ${
                  active ? "bg-gray-100" : ""
                } ${locked ? "opacity-50" : ""}`}
              >
                <div
                  className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                    completed
                      ? "bg-green-600 text-white"
                      : active
                      ? "bg-[#1a2b4b] text-white"
                      : "border border-gray-300 text-gray-400"
                  }`}
                >
                  {completed ? (
                    <Check className="w-4 h-4" />
                  ) : locked ? (
                    <Lock className="w-3 h-3 text-gray-400" />
                  ) : (
                    step.id
                  )}
                </div>
                <div>
                  <p
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      active ? "text-gray-500" : "text-gray-400"
                    }`}
                  >
                    {t("campaignsC.wizard.step", { number: step.id })}
                  </p>
                  <p
                    className={`text-sm font-semibold ${
                      active ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {isSnapchat && step.id === 2
                      ? "Configure the Ad Squad"
                      : step.title}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
        {children}
      </div>
    </div>
  );
}
