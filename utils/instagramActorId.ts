export function getInstagramActorId(...sources: any[]): string {
  const candidates = sources.flatMap((source) => [
    source,
    source?.data,
    source?.data?.data,
    source?.page,
    source?.data?.page,
    source?.instantForm,
    source?.data?.instantForm,
    source?.adSet,
    source?.data?.adSet,
    source?.campaign,
    source?.data?.campaign,
  ]);

  for (const candidate of candidates) {
    const actorId =
      candidate?.instagram_actor_id ??
      candidate?.instagramActorId ??
      candidate?.instagramAccountId ??
      candidate?.instagramBusinessAccountId ??
      candidate?.instagram_business_account?.id ??
      candidate?.instagramBusinessAccount?.id ??
      candidate?.instagram_account?.id ??
      candidate?.instagramAccount?.id ??
      candidate?.instagramAccounts?.[0]?.id ??
      candidate?.instagram_accounts?.[0]?.id;

    if (actorId !== undefined && actorId !== null && String(actorId).trim()) {
      return String(actorId);
    }
  }

  return "";
}
