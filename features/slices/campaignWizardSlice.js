import { createSlice } from "@reduxjs/toolkit";

const initialState = {};

const campaignWizardSlice = createSlice({
  name: "campaignWizard",
  initialState,
  reducers: {
    mergeCampaignWizard: (state, action) => ({
      ...state,
      ...(action.payload || {}),
    }),
    clearCampaignWizard: () => ({}),
  },
});

export const { mergeCampaignWizard, clearCampaignWizard } =
  campaignWizardSlice.actions;

export default campaignWizardSlice.reducer;
