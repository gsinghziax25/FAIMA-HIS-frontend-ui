"use client";

import { useAddSnapchatConnectionMutation } from "@/features/api/leadApi";
import SocialOAuthCallbackPage from "@/components/social/SocialOAuthCallbackPage";

export default function SnapchatCallbackPage() {
  const [connect] = useAddSnapchatConnectionMutation();
  return <SocialOAuthCallbackPage platform="snapchat" connect={connect} />;
}
