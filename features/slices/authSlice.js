import { createSlice } from "@reduxjs/toolkit";
import { saveUser, clearUser } from "@/utils/jwt";
import { authApi } from "@/features/api/authApi";

const initialState = {
  user: null,
  access: null,
  refresh: null,
  isLoggedIn: false,
  loading: true, // start in loading state
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload.user || action.payload;
      state.access = action.payload.access;
      state.refresh = action.payload.refresh;
      state.isLoggedIn = true;
      state.loading = false;
      saveUser(action.payload);
    },
    logout: (state) => {
      state.user = null;
      state.access = null;
      state.refresh = null;
      state.isLoggedIn = false;
      state.loading = false;
      clearUser();
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addMatcher(
        authApi.endpoints.getPageData.matchFulfilled,
        (state, action) => {
          // Handle both { user: {...} } and { userData: {...} } response shapes
          state.user = action.payload.user || action.payload;
          state.access = action.payload.access ?? action.payload.userData?.access;
          state.refresh = action.payload.refresh ?? action.payload.userData?.refresh;
          state.isLoggedIn = true;
          state.loading = false;
          saveUser(action.payload);
        },
      )
      .addMatcher(
        authApi.endpoints.refreshToken.matchFulfilled,
        (state, action) => {
          state.access = action.payload.access;
          const stored = JSON.parse(localStorage.getItem("hisuser") || "{}");
          if (stored) {
            saveUser({ ...stored, access: action.payload.access });
          }
        },
      )
      .addMatcher(authApi.endpoints.refreshToken.matchRejected, (state) => {
        state.user = null;
        state.access = null;
        state.refresh = null;
        state.isLoggedIn = false;
        state.loading = false;
        clearUser();
      });
  },
});

export const { setUser, logout, setLoading } = authSlice.actions;
export default authSlice.reducer;
