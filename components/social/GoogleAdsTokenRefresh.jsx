"use client";

import { useEffect, useRef } from "react";
import { getAuthContext, useAuth } from "@/hooks/useAuth";
import {
  useActiveConnectedAccountsQuery,
  useGoogleAdsRefreshTokenMutation,
} from "@/features/api/leadApi";

export default function GoogleAdsTokenRefresh() {
  const { user } = useAuth();
  const authContext = getAuthContext();
  const entityId =
    authContext?.entityId ||
    user?.userData?.user?.entityId ||
    user?.userData?.entityId;
  const { currentData } = useActiveConnectedAccountsQuery(
    { entityId },
    { skip: !entityId, pollingInterval: 60000, refetchOnFocus: true }
  );
  const [refreshToken] = useGoogleAdsRefreshTokenMutation();
  const pending = useRef(false);
  const refreshedExpiries = useRef(new Map());
  const retryAfter = useRef(new Map());

  useEffect(() => {
    if (!entityId) return;
    const data = currentData?.data ?? currentData;
    const accounts = Array.isArray(data)
      ? data
      : data?.connectedAccounts || data?.accounts || [];
    const googleAccount = accounts
      .flatMap((account) =>
        (Array.isArray(account.platforms) ? account.platforms : [account]).map(
          (platform) => ({
            ...account,
            ...platform,
            connectionId: platform.connectionId || account.connectionId,
          })
        )
      )
      .find(
        (account) =>
          String(account.platform || "")
            .toLowerCase()
            .replace(/[^a-z]/g, "") === "googleads" &&
          account.isConnect === true &&
          account.connectionId
      );
    if (!googleAccount) return;
    const key = `${entityId}:${googleAccount.connectionId}`;
    const checkExpiry = async () => {
      const now = Date.now();
      const refreshedExpiry = refreshedExpiries.current.get(key);
      const expiry =
        refreshedExpiry ?? Date.parse(googleAccount.tokenExpiresAt);
      const expired = Number.isFinite(expiry)
        ? expiry <= now
        : googleAccount.isExpire === true || googleAccount.isExpired === true;
      if (
        !expired ||
        pending.current ||
        (retryAfter.current.get(key) || 0) > now
      )
        return;
      pending.current = true;
      retryAfter.current.set(key, now + 60000);
      try {
        const response = await refreshToken({
          connectionId: googleAccount.connectionId,
          entityId,
        }).unwrap();
        if (response?.success !== true) return;
        const result = response.data ?? response;
        const expiresAt = Date.parse(result.tokenExpiresAt);
        const expiresIn = Number(result.expiresIn);
        if (Number.isFinite(expiresAt) && expiresAt > Date.now()) {
          refreshedExpiries.current.set(key, expiresAt);
        } else if (expiresIn > 0) {
          refreshedExpiries.current.set(key, Date.now() + expiresIn * 1000);
        }
      } catch {
      } finally {
        pending.current = false;
      }
    };
    void checkExpiry();
    const timer = window.setInterval(checkExpiry, 1000);
    return () => window.clearInterval(timer);
  }, [currentData, entityId, refreshToken]);

  return null;
}
