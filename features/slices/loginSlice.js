import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  accessToken: null,
  refreshToken: null,
  entities: [],
  isAuthenticated: false,
};

const loginSlice = createSlice({
  name: "login",
  initialState,

  reducers: {
    setLoginData: (state, action) => {
      const payload = action.payload;

      state.accessToken = payload.accessToken;
      state.refreshToken = payload.refreshToken;

      state.entities = payload.entities || [];
      state.isAuthenticated = true;
    },

    removeLoginData: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.entities = [];
      state.isAuthenticated = false;
    },
  },
});

export const {
  setLoginData,
  removeLoginData,
} = loginSlice.actions;

export default loginSlice.reducer;