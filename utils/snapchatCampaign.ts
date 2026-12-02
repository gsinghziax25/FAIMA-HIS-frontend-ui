export type SnapchatCampaignFields = {
  startTime: string;
  endTime: string;
  dailyBudgetMicro: string;
  lifetimeSpendCapMicro: string;
};

export function snapchatCampaignFields(fields: SnapchatCampaignFields) {
  const start = fields.startTime ? new Date(fields.startTime) : null;
  const end = fields.endTime ? new Date(fields.endTime) : null;
  if (
    (start && !Number.isFinite(start.getTime())) ||
    (end && !Number.isFinite(end.getTime()))
  ) {
    throw new Error("Please enter valid start and end dates.");
  }
  if (start && end && end <= start) {
    throw new Error("End time must be after start time.");
  }
  const dailyBudgetMicro = Number(fields.dailyBudgetMicro);
  const lifetimeSpendCapMicro = Number(fields.lifetimeSpendCapMicro);
  if (
    fields.dailyBudgetMicro.trim() &&
    (!Number.isSafeInteger(dailyBudgetMicro) || dailyBudgetMicro <= 0)
  ) {
    throw new Error(
      "Daily budget must be a positive whole number in micro units."
    );
  }
  if (
    fields.lifetimeSpendCapMicro.trim() &&
    (!Number.isSafeInteger(lifetimeSpendCapMicro) || lifetimeSpendCapMicro <= 0)
  ) {
    throw new Error(
      "Lifetime spend cap must be a positive whole number in micro units."
    );
  }
  return {
    objectiveV2Type: "LEAD_GENERATION",
    ...(start ? { startTime: start.toISOString() } : {}),
    ...(end ? { endTime: end.toISOString() } : {}),
    ...(fields.dailyBudgetMicro.trim()
      ? { dailyBudgetMicro: dailyBudgetMicro * 1000000 }
      : {}),
    ...(fields.lifetimeSpendCapMicro.trim()
      ? { lifetimeSpendCapMicro: lifetimeSpendCapMicro * 1000000 }
      : {}),
  };
}
