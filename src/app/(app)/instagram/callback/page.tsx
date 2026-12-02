"use client";

import { useAddInstagramConnectionMutation } from "@/features/api/leadApi";
import SocialOAuthCallbackPage from "@/components/social/SocialOAuthCallbackPage";

export default function InstagramCallbackPage() {
  const [connect] = useAddInstagramConnectionMutation();
  return <SocialOAuthCallbackPage platform="instagram" connect={connect} />;
}
