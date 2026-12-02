"use client";

import { useAddFacebookConnectionMutation } from "@/features/api/leadApi";
import SocialOAuthCallbackPage from "@/components/social/SocialOAuthCallbackPage";

export default function FacebookCallbackPage() {
  const [connect] = useAddFacebookConnectionMutation();
  return <SocialOAuthCallbackPage platform="facebook" connect={connect} />;
}
