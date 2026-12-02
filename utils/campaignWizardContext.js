import { store } from "@/store";
import {
  mergeCampaignWizard,
  clearCampaignWizard,
} from "@/features/slices/campaignWizardSlice";

export function isActiveCampaignReadOnly(
  context,
  details = context.campaignDetails
) {
  const campaign = details?.campaign || details;
  return (
    Boolean(context.isEdit) &&
    String(campaign?.status || context.deliveryStatus || "").toUpperCase() ===
      "ACTIVE"
  );
}

export function getCampaignWizardContext() {
  const { _persist, ...context } = store.getState().campaignWizard || {};
  return context;
}

export function setCampaignWizardContext(partial) {
  store.dispatch(mergeCampaignWizard(partial));
  return getCampaignWizardContext();
}

export function clearCampaignWizardContext() {
  store.dispatch(clearCampaignWizard());
}
