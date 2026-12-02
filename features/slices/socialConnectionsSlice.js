import { createSlice } from "@reduxjs/toolkit";

const DEFAULT_FACEBOOK_CONNECTION_ID = "e5caf94a-a7da-4be5-b237-c17a0d5bd2f5";
const DEFAULT_SNAPCHAT_CONNECTION_ID = "7124cc7c-337d-4bf0-80ac-6efb56fce7f5";
const DEFAULT_GOOGLEADS_CONNECTION_ID = "b53459dd-95b8-4faa-b501-8d63c6138a03";

const initialState = {
  facebookName: null,
  facebookConnectionId: DEFAULT_FACEBOOK_CONNECTION_ID,
  facebookDetails: null,
  facebookAccessToken: null,
  instagramName: null,
  instagramConnectionId: null,
  instagramDetails: null,
  instagramAccessToken: null,
  snapchatName: null,
  snapchatConnectionId: DEFAULT_SNAPCHAT_CONNECTION_ID,
  snapchatDetails: null,
  snapchatAccessToken: null,
  googleAdsName: null,
  googleAdsConnectionId: DEFAULT_GOOGLEADS_CONNECTION_ID,
  googleAdsDetails: null,
  googleAdsAccessToken: null,
};

const socialConnectionsSlice = createSlice({
  name: "socialConnections",
  initialState,

  reducers: {
    clearGoogleAdsName: (state) => {
      state.googleAdsName = null;
      state.googleAdsConnectionId = null;
      state.googleAdsDetails = null;
      state.googleAdsAccessToken = null;
    },
    clearSnapchatName: (state) => {
      state.snapchatName = null;
      state.snapchatConnectionId = null;
      state.snapchatDetails = null;
      state.snapchatAccessToken = null;
    },
    setFacebookName: (state, action) => {
      state.facebookName = action.payload;
    },

    setFacebookConnectionId: (state, action) => {
      state.facebookConnectionId =
        action.payload && action.payload !== "--"
          ? action.payload
          : DEFAULT_FACEBOOK_CONNECTION_ID;
    },

    clearFacebookName: (state) => {
      state.facebookName = null;
      state.facebookConnectionId = null;
      state.facebookDetails = null;
      state.facebookAccessToken = null;
    },

    setInstagramName: (state, action) => {
      state.instagramName = action.payload;
    },

    setInstagramConnectionId: (state, action) => {
      state.instagramConnectionId =
        action.payload && action.payload !== "--" ? action.payload : null;
    },

    clearInstagramName: (state) => {
      state.instagramName = null;
      state.instagramConnectionId = null;
      state.instagramDetails = null;
      state.instagramAccessToken = null;
    },

    setSocialAccount: (state, action) => {
      const { platform, name, details, token, connectionId } =
        action.payload || {};
      if (
        !["facebook", "instagram", "snapchat", "googleAds"].includes(platform)
      )
        return;

      if (name !== undefined) state[`${platform}Name`] = name || null;
      if (details !== undefined) state[`${platform}Details`] = details ?? null;
      if (token !== undefined) state[`${platform}AccessToken`] = token || null;

      const id = connectionId ?? details?.connectionId;
      if (id && id !== "--") state[`${platform}ConnectionId`] = id;
    },
  },
});

export const {
  clearGoogleAdsName,
  clearSnapchatName,
  setFacebookName,
  setFacebookConnectionId,
  clearFacebookName,
  setInstagramName,
  setInstagramConnectionId,
  clearInstagramName,
  setSocialAccount,
} = socialConnectionsSlice.actions;

export default socialConnectionsSlice.reducer;
