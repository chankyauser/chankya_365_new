import api from "./axios";

const CLIENT_ID = Number(import.meta.env.VITE_CLIENT_ID);
const CLIENT_CODE = import.meta.env.VITE_CLIENT_CODE;

// error मधून मराठी/सर्व्हर message काढा
export const getErrorMessage = (err) =>
  err?.response?.data?.message ||
  err?.message ||
  "काहीतरी चूक झाली. पुन्हा प्रयत्न करा.";

// API response मधून data काढा, statusCode 200 नसेल तर error द्या
const unwrap = async (request) => {
  const { data } = await request;
  if (data.statusCode !== 200) throw new Error(data.message);
  return data;
};

export const passwordLoginApi = async (mobile, password) => {
  const res = await unwrap(
    api.post("/auth/login", {
      clientCode: CLIENT_CODE,
      username: mobile,
      password,
    }),
  );
  return { ...res.data, message: res.message };
};

// type = "login" किंवा "register"
export const sendOtpApi = (mobile, type) =>
  unwrap(
    api.post("/auth/register/otp/send", { client_id: CLIENT_ID, mobile, type }),
  );

export const verifyOtpApi = (mobile, otp, type) =>
  unwrap(
    api.post("/auth/register/otp/verify", {
      client_id: CLIENT_ID,
      mobile,
      otp,
      type,
    }),
  );

export const getRolesApi = () => unwrap(api.post("/auth/roles"));

export const getAssembliesApi = () =>
  unwrap(api.post("/auth/assemblies", { client_id: CLIENT_ID }));

export const getWardsApi = () =>
  unwrap(api.post("/auth/wards", { client_id: CLIENT_ID }));

export const registerCitizenApi = (payload) => {
  if (payload instanceof FormData) {
    payload.append("client_id", String(CLIENT_ID));
    return unwrap(
      api.post("/auth/register", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
    );
  }
  return unwrap(
    api.post("/auth/register", { client_id: CLIENT_ID, ...payload }),
  );
};
