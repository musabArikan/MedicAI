import axios from "axios";

const rawBaseUrl =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

export const BACKEND_URL = rawBaseUrl.trim().replace(/\/+$/, "");

let unauthorizedHandler = null;

export const registerUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
};

const apiClient = axios.create({
  baseURL: BACKEND_URL,
  timeout: 30000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers = config.headers || {};
      if (!config.headers.token) {
        config.headers.token = token;
      }
      if (!config.headers.Authorization) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const AUTH_PUBLIC_ENDPOINTS = [
  "/api/user/login",
  "/api/user/register",
  "/api/user/demo-login",
];

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || "");
    const isPublicAuthRequest = AUTH_PUBLIC_ENDPOINTS.some((path) =>
      requestUrl.includes(path)
    );

    if (status === 401 && !isPublicAuthRequest) {
      localStorage.removeItem("token");
      localStorage.removeItem("medicai_is_demo");
      if (typeof unauthorizedHandler === "function") {
        unauthorizedHandler();
      }
    }

    return Promise.reject(error);
  }
);

export const getApiErrorMessage = (error, fallback = "An error occurred.") =>
  error?.response?.data?.message || error?.message || fallback;

export default apiClient;
