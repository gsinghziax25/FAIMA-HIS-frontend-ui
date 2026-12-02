import GoogleOAuthCallbackPage from "@/components/social/GoogleOAuthCallbackPage";

export default function GoogleCallbackPage() {
  return <GoogleOAuthCallbackPage redirectUri={process.env.GOOGLE_REDIRECT_URI?.trim()} />;
}
