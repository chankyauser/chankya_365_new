import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";

const store = configureStore({ reducer: { auth: authReducer } });

// auth बदलला की localStorage मध्ये जतन करा (refresh केल्यावर लॉगिन टिकते)
store.subscribe(() => {
  const { user, accessToken, refreshToken } = store.getState().auth;
  if (accessToken) localStorage.setItem("auth", JSON.stringify({ user, accessToken, refreshToken }));
  else localStorage.removeItem("auth");
});

export default store;
