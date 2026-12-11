import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { passwordLoginApi, verifyOtpApi, getErrorMessage } from "../api/authApi";

const saved = JSON.parse(localStorage.getItem("auth") || "{}");

const initialState = {
  user: saved.user || null,
  accessToken: saved.accessToken || null,
  refreshToken: saved.refreshToken || null,
  loading: false,
};

// पासवर्ड लॉगिन
export const loginWithPassword = createAsyncThunk(
  "auth/loginWithPassword",
  async ({ mobile, password }, { rejectWithValue }) => {
    try {
      return await passwordLoginApi(mobile, password);
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

// OTP लॉगिन
export const loginWithOtp = createAsyncThunk(
  "auth/loginWithOtp",
  async ({ mobile, otp }, { rejectWithValue }) => {
    try {
      const res = await verifyOtpApi(mobile, otp, "login");
      return { ...res.data, message: res.message };
    } catch (err) {
      return rejectWithValue(getErrorMessage(err));
    }
  }
);

const saveLogin = (state, { payload }) => {
  state.loading = false;
  state.user = payload.user;
  state.accessToken = payload.access_token;
  state.refreshToken = payload.refresh_token;
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
    },
  },
  extraReducers: (builder) => {
    [loginWithPassword, loginWithOtp].forEach((thunk) => {
      builder
        .addCase(thunk.pending, (state) => { state.loading = true; })
        .addCase(thunk.fulfilled, saveLogin)
        .addCase(thunk.rejected, (state) => { state.loading = false; });
    });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
