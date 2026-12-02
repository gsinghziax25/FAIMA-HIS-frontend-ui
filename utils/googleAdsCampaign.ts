// Static customer IDs requested for the initial Google Ads integration.
export const GOOGLE_ADS_CUSTOMER_ID = "string";
export const GOOGLE_ADS_LOGIN_CUSTOMER_ID = "string";

export type GoogleAdsCampaignFields = {
  budgetName: string;
  amountMicros: string;
};

export function googleAdsCampaignPayload(
  context: {
    connectionId: string;
    tenantId: string;
    entityId: string;
    createdByUserId: string;
  },
  fields: GoogleAdsCampaignFields & {
    campaignName: string;
    deliveryStatus: "active" | "paused";
    startTime: string;
    endTime: string;
  }
) {
  return {
    connectionId: context.connectionId,
    tenantId: context.tenantId,
    entityId: context.entityId,
    createdByUserId: context.createdByUserId,
    customerId: GOOGLE_ADS_CUSTOMER_ID,
    loginCustomerId: GOOGLE_ADS_LOGIN_CUSTOMER_ID,
    budgetName: fields.budgetName.trim(),
    amountMicros: Number(fields.amountMicros),
    campaignName: fields.campaignName.trim(),
    status: fields.deliveryStatus === "active" ? "ACTIVE" : "PAUSED",
    ...(fields.startTime && {
      startDateTime: new Date(fields.startTime).toISOString(),
    }),
    ...(fields.endTime && {
      endDateTime: new Date(fields.endTime).toISOString(),
    }),
  };
}
