import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

const getToken = () => JSON.parse(localStorage.getItem("auth") || "{}").accessToken;

// प्रत्येक request ला token जोडा
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.HTTP_TOKEN = token;
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// token expire झाल्यास लॉगिनला पाठवा
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const expired = err.response?.status === 401 || err.response?.data?.statusCode === 403;
    if (expired && getToken()) {
      localStorage.removeItem("auth");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
