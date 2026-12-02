"use client";

import { useAuth, getAuthContext } from "@/hooks/useAuth";
import { useGetProviderProfileByUserIdQuery } from "@/features/api/providerProfile";

// Resolves the logged-in doctor's user id and provider (ProviderMaster) id the
// same way IncomingReferrals / IncomingHandoffs do: provider profile looked up
// by user id, falling back to the providerMasterId stored on the session.
export function useInboxIdentity() {
  const { user } = useAuth();
  const userId = user?.userData?.user?.id || user?.userData?.user?.userId;

  const currentRole = getAuthContext()?.role ?? null;
  const isDoctor = currentRole?.toLowerCase() === "doctor";

  const { data: profileResponse, isLoading } = useGetProviderProfileByUserIdQuery(
    userId,
    { skip: !userId || !isDoctor }
  );
  const profile = profileResponse?.data ?? profileResponse;
  const profileProviderId =
    profile?.providerMasterId ?? profile?.providerId ?? profile?.id;

  const ctx = typeof window !== "undefined" ? getAuthContext() : {};
  const providerId = profileProviderId || ctx?.providerMasterId || null;

  return {
    userId: userId || ctx?.userId || null,
    providerId,
    isResolving: isLoading,
  };
}
