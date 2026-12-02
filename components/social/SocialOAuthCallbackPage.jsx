"use client";

import { useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { ArrowLeft, Check, Instagram, Loader2 } from "lucide-react";
import { FaFacebookF, FaSnapchatGhost } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import { useRouter } from "next/navigation";
import {
  SOCIAL_ACCOUNTS_PATH,
  SOCIAL_STORAGE,
  getFacebookAccountName,
  getInstagramAccountName,
  getSnapchatAccountName,
  getGoogleAdsName,
} from "@/components/social/socialAccountConfig";
import { leadApi } from "@/features/api/leadApi";

export default function SocialOAuthCallbackPage({
  platform,
  connect,
  configuredRedirectUri,
}) {
  const router = useRouter();
  const isInstagram = platform === "instagram";
  const isSnapchat = platform === "snapchat";
  const isGoogleAds = platform === "googleAds";
  const platformLabel = isGoogleAds
    ? "Google Ads"
    : isSnapchat
    ? "Snapchat"
    : isInstagram
    ? "Instagram"
    : "Facebook";
  const redirectUri = isGoogleAds
    ? configuredRedirectUri
    : isSnapchat
    ? process.env.NEXT_PUBLIC_SNAP_REDIRECT_URI
    : isInstagram
    ? process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI
    : process.env.NEXT_PUBLIC_META_REDIRECT_URI;
  const extractAccountName = isGoogleAds
    ? getGoogleAdsName
    : isSnapchat
    ? getSnapchatAccountName
    : isInstagram
    ? getInstagramAccountName
    : getFacebookAccountName;
  const dispatch = useDispatch();
  const authContext = getAuthContext();
  const { user } = useAuth();

  const [status, setStatus] = useState("working");
  const [isReturning, setIsReturning] = useState(false);
  const returnStarted = useRef(false);
  const [message, setMessage] = useState(
    `Verifying your ${platformLabel} authorization...`
  );
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    function fail(message) {
      setStatus("error");
      setMessage(message);
    }

    async function completeConnection() {
      const params = new URLSearchParams(window.location.search);
      const oauthError = params.get("error");
      const errorDescription = params.get("error_description");
      const code = params.get("code");
      const returnedState = params.get("state");

      window.history.replaceState({}, "", window.location.pathname);

      const stateKey = SOCIAL_STORAGE[platform]?.oauthState;
      const expectedState = stateKey ? sessionStorage.getItem(stateKey) : null;
      if (stateKey) sessionStorage.removeItem(stateKey);

      if (oauthError) {
        fail(
          oauthError === "access_denied"
            ? `${platformLabel} login was cancelled. No account was connected.`
            : errorDescription || `${platformLabel} access was not approved.`
        );
        return;
      }

      if (stateKey && (!expectedState || returnedState !== expectedState)) {
        fail(
          "We couldn't verify this request. Please return and start the connection again."
        );
        return;
      }

      if (!code) {
        fail(`${platformLabel} did not return an authorization code.`);
        return;
      }

      try {
        if (!redirectUri) {
          fail(
            `${platformLabel} connection is not configured. Please contact your administrator.`
          );
          return;
        }
        setMessage(`Connecting your ${platformLabel} account...`);

        const tenantId =
          authContext?.tenantId || user?.userData?.tenantId || user?.tenantId;
        const entityId =
          authContext?.entityId ||
          user?.userData?.entityId ||
          user?.selectedEntityId;
        const userId = authContext?.userId || user?.userData?.id || user?.id;

        if (!tenantId || !entityId || !userId || !authContext?.accessToken) {
          const missing = [
            !tenantId && "tenantId",
            !entityId && "entityId",
            !userId && "userId",
            !authContext?.accessToken && "accessToken",
          ]
            .filter(Boolean)
            .join(", ");

          fail(
            `Your login session is incomplete or expired. Missing: ${missing}. Please sign in again and reconnect ${platformLabel}.`
          );
          return;
        }

        const response = await connect({
          code,
          tenantId,
          entityId,
          connectedByUserId: userId,
          redirectUri,
        }).unwrap();

        const data = response?.data ?? response;

        if (response?.success === false || !data) {
          throw new Error(
            response?.message || `${platformLabel} connection failed.`
          );
        }

        const accountName = extractAccountName(data);
        dispatch(leadApi.util.invalidateTags(["SocialConnection"]));

        setStatus("success");
        setMessage(
          accountName
            ? `${platformLabel} is connected as "${accountName}".`
            : `${platformLabel} is connected.`
        );
      } catch (error) {
        fail(extractErrorMessage(error));
      }
    }

    void completeConnection();
  }, [
    authContext,
    connect,
    dispatch,
    extractAccountName,
    isInstagram,
    platform,
    platformLabel,
    redirectUri,
    user,
  ]);

  return (
    <OAuthCallbackCard
      platformLabel={`${platformLabel} connection`}
      accentColorClass={
        isSnapchat
          ? "text-slate-900"
          : isInstagram
          ? "text-pink-500"
          : "text-red-500"
      }
      status={status}
      message={message}
      isReturning={isReturning}
      onGoBack={() => {
        if (returnStarted.current) return;
        returnStarted.current = true;
        setIsReturning(true);
        router.push(SOCIAL_ACCOUNTS_PATH);
      }}
    />
  );
}

function extractErrorMessage(error) {
  const err = error || {};
  return (
    err?.data?.message ||
    err?.data?.detail ||
    err?.data?.error ||
    err?.message ||
    "The connection could not be completed."
  );
}

function OAuthCallbackCard({
  status,
  message,
  platformLabel,
  accentColorClass,
  onGoBack,
  isReturning,
}) {
  const isFacebook = platformLabel?.toLowerCase().includes("facebook");
  const isSnapchat = platformLabel?.toLowerCase().includes("snapchat");
  const isGoogleAds = platformLabel?.toLowerCase().includes("google ads");

  return (
    <main className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-live="polite"
        className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-2xl"
      >
        {status === "success" ? (
          <div
            aria-hidden="true"
            className="relative mx-auto mb-4 flex h-28 w-28 items-center justify-center rounded-full bg-emerald-50"
          >
            <div
              className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-sm ${
                isGoogleAds
                  ? "bg-white"
                  : isSnapchat
                  ? "bg-[#FFFC00]"
                  : isFacebook
                  ? "bg-[#1877F2]"
                  : "bg-[radial-gradient(circle_at_30%_105%,#ffdc80_0%,#fcaf45_25%,#f77737_38%,#e1306c_58%,#c13584_70%,#833ab4_85%,#5851db_100%)]"
              }`}
            >
              {isGoogleAds ? (
                <FcGoogle className="h-9 w-9" />
              ) : isSnapchat ? (
                <FaSnapchatGhost
                  className="h-9 w-9"
                  stroke="black"
                  strokeWidth={20}
                />
              ) : isFacebook ? (
                <FaFacebookF className="h-9 w-9" />
              ) : (
                <Instagram className="h-10 w-10" strokeWidth={2} />
              )}
            </div>
            <span className="absolute bottom-1 right-0 flex h-10 w-10 items-center justify-center rounded-full border-4 border-white bg-emerald-500 text-white shadow-sm">
              <Check className="h-5 w-5" strokeWidth={3} />
            </span>
          </div>
        ) : (
          <div
            className={`mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl font-bold ${
              status === "error"
                ? "bg-red-50 text-red-600"
                : "bg-slate-100 text-slate-500"
            }`}
          >
            {status === "error" ? (
              "!"
            ) : (
              <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-300 border-t-slate-600" />
            )}
          </div>
        )}

        <p
          className={`text-xs font-semibold uppercase tracking-wider ${accentColorClass}`}
        >
          {platformLabel}
        </p>

        <h1 className="mt-1 text-lg font-bold text-[#162d43]">
          {status === "working"
            ? "One moment, please"
            : status === "success"
            ? "Successfully Connected"
            : "Connection needs attention"}
        </h1>

        <p className="mt-2 text-sm text-slate-500">{message}</p>

        {status !== "working" && (
          <button
            type="button"
            onClick={onGoBack}
            disabled={isReturning}
            aria-busy={isReturning}
            className="mt-5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#162d43] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0f2032] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isReturning ? (
              <Loader2 size={18} className="animate-spin" aria-hidden="true" />
            ) : (
              <ArrowLeft size={18} aria-hidden="true" />
            )}
            {isReturning
              ? "Returning to Connections..."
              : "Back to Connections"}
          </button>
        )}

        {status === "working" && (
          <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-[#162d43]" />
          </div>
        )}
      </section>
    </main>
  );
}
