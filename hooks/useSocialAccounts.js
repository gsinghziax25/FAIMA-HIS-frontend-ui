"use client";

import { useEffect, useRef, useState } from "react";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import { useT } from "@/lib/i18n/useT";
import {
  useActiveConnectedAccountsQuery,
  useDisconnectSocialAccountsMutation,
  useReconnectsSocialAccountsMutation,
} from "@/features/api/leadApi";
import {
  SOCIAL_ACCOUNT_DEFINITIONS,
  SOCIAL_STORAGE,
} from "@/components/social/socialAccountConfig";

const FACEBOOK_APP_ID = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
const FACEBOOK_CONFIGURATION_ID =
  process.env.NEXT_PUBLIC_FACEBOOK_CONFIGURATION_ID;
const FACEBOOK_REDIRECT_URI = process.env.NEXT_PUBLIC_META_REDIRECT_URI;
const FACEBOOK_SCOPES = process.env.NEXT_PUBLIC_FACEBOOK_SCOPES;
const META_GRAPH_VERSION =
  process.env.NEXT_PUBLIC_META_GRAPH_VERSION || "v25.0";
const INSTAGRAM_REDIRECT_URI = process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URI;
const INSTAGRAM_SCOPES = process.env.NEXT_PUBLIC_INSTAGRAM_SCOPES;

export function useSocialAccounts() {
  const t = useT("crm");
  const { user } = useAuth();
  const authContext = getAuthContext();
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const {
    currentData,
    isFetching: isLoadingAccounts,
    isError: isAccountsError,
  } = useActiveConnectedAccountsQuery(
    { entityId },
    { skip: !entityId, refetchOnMountOrArgChange: true }
  );
  const [disconnectSocialAccounts] = useDisconnectSocialAccountsMutation();
  const [reconnectSocialAccounts] = useReconnectsSocialAccountsMutation();
  const [pendingAccountKey, setPendingAccountKey] = useState(null);
  const actionPending = useRef(false);
  const [connectionMessage, setConnectionMessage] = useState("");
  const [redirectingPlatform, setRedirectingPlatform] = useState(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const platformIds = {
    facebook: "facebook",
    instagram: "instagram",
    instagramads: "instagram",
    snapchat: "snapchat",
    googleads: "googleAds",
  };
  const apiAccounts = (
    Array.isArray(currentData?.data) ? currentData.data : []
  ).flatMap((account) =>
    (account.platforms || []).flatMap((platform) => {
      const id = platformIds[String(platform.platform).toLowerCase()];
      const definition = SOCIAL_ACCOUNT_DEFINITIONS.find(
        (entry) => entry.id === id
      );
      if (!definition) return [];
      const connected = platform.isConnect === true;
      const expired = platform.isExpired === true || platform.isExpire === true;
      return [
        {
          ...definition,
          ...platform,
          id,
          fromApi: true,
          connectionId: platform.connectionId || account.connectionId,
          leadSourceId:
            platform.leadSourceId || platform.leadSourcesId ||
            account.leadSourceId || account.leadSourcesId,
          adAccountId: account.adAccountId,
          accountKey: JSON.stringify([
            account.adAccountId,
            platform.platform,
            platform.connectionId,
          ]),
          accountName: platform.accountName || account.accountName || definition.placeholder,
          connected,
          status: expired
            ? "expired"
            : connected
            ? "connected"
            : "disconnected",
        },
      ];
    })
  );
  const accounts = SOCIAL_ACCOUNT_DEFINITIONS.flatMap((definition) => {
    const remote = apiAccounts.filter(
      (account) => account.id === definition.id
    );
    return remote.length
      ? remote
      : [{
          ...definition,
          accountKey: definition.id,
          accountName: definition.placeholder,
          connected: false,
          status: "disconnected",
        }];
  });

  // Facebook OAuth

  function startFacebookOAuth() {
    setConnectionMessage("");

    const missingConfiguration = Object.entries({
      NEXT_PUBLIC_FACEBOOK_APP_ID: FACEBOOK_APP_ID,
      NEXT_PUBLIC_FACEBOOK_CONFIGURATION_ID: FACEBOOK_CONFIGURATION_ID,
      NEXT_PUBLIC_META_REDIRECT_URI: FACEBOOK_REDIRECT_URI,
      NEXT_PUBLIC_FACEBOOK_SCOPES: FACEBOOK_SCOPES,
    })
      .filter(([, value]) => !value?.trim())
      .map(([name]) => name);

    if (missingConfiguration.length) {
      console.error(
        `Facebook OAuth configuration missing from this build: ${missingConfiguration.join(
          ", "
        )}. Set these variables before running next build, then redeploy.`
      );
      setConnectionMessage(
        "Facebook connection is unavailable because configuration is missing. Please contact your administrator."
      );

      return;
    }

    const params = new URLSearchParams({
      client_id: FACEBOOK_APP_ID,
      redirect_uri: FACEBOOK_REDIRECT_URI,
      response_type: "code",
      scope: FACEBOOK_SCOPES,
      config_id: FACEBOOK_CONFIGURATION_ID,
      override_default_response_type: "true",
    });

    setRedirectingPlatform("facebook");

    window.location.assign(
      `https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth?${params.toString()}`
    );
  }

  // Instagram OAuth

  async function startInstagramOAuth() {
    setConnectionMessage("");

    if (!INSTAGRAM_REDIRECT_URI || !INSTAGRAM_SCOPES) {
      setConnectionMessage(
        "Instagram OAuth is not configured. Check the Instagram environment variables."
      );

      return;
    }

    const state = crypto.randomUUID();

    sessionStorage.setItem(SOCIAL_STORAGE.instagram.oauthState, state);

    setRedirectingPlatform("instagram");

    try {
      const response = await fetch("/api/instagram/oauth-url", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          state,
          redirectUri: INSTAGRAM_REDIRECT_URI,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.url) {
        throw new Error(data.error || "Unable to start Instagram OAuth.");
      }

      window.location.assign(data.url);
    } catch (error) {
      setRedirectingPlatform(null);

      setConnectionMessage(
        error instanceof Error
          ? error.message
          : "Unable to start Instagram OAuth."
      );
    }
  }

  async function startSnapchatOAuth() {
    setConnectionMessage("");
    setRedirectingPlatform("snapchat");

    try {
      const response = await fetch("/api/snapchat/oauth-url", {
        method: "POST",
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.url || !data.state) {
        throw new Error(data.error || "Unable to start Snapchat connection.");
      }

      sessionStorage.setItem(SOCIAL_STORAGE.snapchat.oauthState, data.state);
      window.location.assign(data.url);
    } catch (error) {
      setRedirectingPlatform(null);
      setConnectionMessage(
        error instanceof Error
          ? error.message
          : "Unable to start Snapchat connection."
      );
    }
  }

  async function startGoogleAdsOAuth() {
    setConnectionMessage("");
    setRedirectingPlatform("googleAds");

    try {
      const response = await fetch("/api/google/oauth-url", {
        method: "POST",
        cache: "no-store",
      });
      const data = await response.json();

      if (!response.ok || !data.url || !data.state) {
        throw new Error(data.error || "Unable to start Google Ads connection.");
      }

      sessionStorage.setItem(SOCIAL_STORAGE.googleAds.oauthState, data.state);
      window.location.assign(data.url);
    } catch (error) {
      setRedirectingPlatform(null);
      setConnectionMessage(
        error instanceof Error
          ? error.message
          : "Unable to start Google Ads connection."
      );
    }
  }

  // Disconnect account

  async function changeAccountConnection(account, reconnecting) {
    if (actionPending.current) return false;
    setConnectionMessage("");
    if (!entityId || !account.leadSourceId) {
      setConnectionMessage(t("connections.missingLeadSource"));
      return false;
    }
    actionPending.current = true;
    setPendingAccountKey(account.accountKey);
    try {
      const mutation = reconnecting
        ? reconnectSocialAccounts
        : disconnectSocialAccounts;
      const result = await mutation({
        leadSourcesId: account.leadSourceId,
        entityId,
      }).unwrap();
      if (result?.success === false) throw new Error(result.message);
      return true;
    } catch (error) {
      setConnectionMessage(
        error?.data?.message || error?.message || t("connections.actionFailed")
      );
      return false;
    } finally {
      actionPending.current = false;
      setPendingAccountKey(null);
    }
  }

  const disconnect = (account) => changeAccountConnection(account, false);
  const reconnect = (account) => changeAccountConnection(account, true);

  return {
    accounts,
    isLoadingAccounts,
    isAccountsError,
    pendingAccountKey,
    reconnect,
    connectionMessage,
    isReady,
    redirectingPlatform,
    startFacebookOAuth,
    startInstagramOAuth,
    startSnapchatOAuth,
    startGoogleAdsOAuth,
    disconnect,
  };
}
