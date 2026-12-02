"use client";

import { useAddGoogleAdsConnectionMutation } from "@/features/api/leadApi";
import SocialOAuthCallbackPage from "@/components/social/SocialOAuthCallbackPage";

export default function GoogleOAuthCallbackPage({ redirectUri }) {
  const [connect] = useAddGoogleAdsConnectionMutation();
  return (
    <SocialOAuthCallbackPage
      platform="googleAds"
      connect={connect}
      configuredRedirectUri={redirectUri}
    />
  );
}
