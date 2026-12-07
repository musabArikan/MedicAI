import axios from "axios";

const rawBaseUrl =
  import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

export const BACKEND_URL = rawBaseUrl.trim().replace(/\/+$/, "");

let adminUnauthorizedHandler = null;
let doctorUnauthorizedHandler = null;

const wakeListeners = new Set();
let pendingRequests = 0;
let wakeTimer = null;
let serverWakingState = false;

const emitWakeState = (next) => {
  if (serverWakingState === next) return;
  serverWakingState = next;
  wakeListeners.forEach((fn) => fn(next));
};

const trackRequestStart = () => {
  pendingRequests += 1;
  if (!wakeTimer && !serverWakingState) {
    wakeTimer = setTimeout(() => {
      if (pendingRequests > 0) {
        emitWakeState(true);
      }
    }, 3000);
  }
};

const trackRequestEnd = () => {
  pendingRequests = Math.max(0, pendingRequests - 1);
  if (pendingRequests === 0) {
    if (wakeTimer) {
      clearTimeout(wakeTimer);
      wakeTimer = null;
    }
    emitWakeState(false);
  }
};

export const subscribeServerWaking = (listener) => {
  wakeListeners.add(listener);
  listener(serverWakingState);
  return () => {
    wakeListeners.delete(listener);
  };
};

export const registerAdminUnauthorizedHandler = (handler) => {
  adminUnauthorizedHandler = handler;
  return () => {
    if (adminUnauthorizedHandler === handler) {
      adminUnauthorizedHandler = null;
    }
  };
};

export const registerDoctorUnauthorizedHandler = (handler) => {
  doctorUnauthorizedHandler = handler;
  return () => {
    if (doctorUnauthorizedHandler === handler) {
      doctorUnauthorizedHandler = null;
    }
  };
};

const apiClient = axios.create({
  baseURL: BACKEND_URL,
  timeout: 30000,
});

const PUBLIC_PATHS = [
  "/api/admin/login",
  "/api/admin/demo-login",
  "/api/doctor/login",
  "/api/doctor/demo-login",
];

apiClient.interceptors.request.use(
  (config) => {
    trackRequestStart();
    const url = String(config.url || "");
    config.headers = config.headers || {};

    if (url.startsWith("/api/admin") && !PUBLIC_PATHS.some((p) => url.includes(p))) {
      const aToken = localStorage.getItem("aToken");
      if (aToken) {
        config.headers.aToken = aToken;
        config.headers.Authorization = `Bearer ${aToken}`;
      }
    } else if (
      url.startsWith("/api/doctor") &&
      !PUBLIC_PATHS.some((p) => url.includes(p))
    ) {
      const dToken = localStorage.getItem("dToken");
      if (dToken) {
        config.headers.dToken = dToken;
        config.headers.Authorization = `Bearer ${dToken}`;
      }
    }

    return config;
  },
  (error) => {
    trackRequestEnd();
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => {
    trackRequestEnd();
    return response;
  },
  (error) => {
    trackRequestEnd();
    const status = error?.response?.status;
    const url = String(error?.config?.url || "");
    const isPublic = PUBLIC_PATHS.some((p) => url.includes(p));

    if (status === 401 && !isPublic) {
      if (url.startsWith("/api/admin")) {
        localStorage.removeItem("aToken");
        localStorage.removeItem("aIsDemo");
        adminUnauthorizedHandler?.();
      } else if (url.startsWith("/api/doctor")) {
        localStorage.removeItem("dToken");
        localStorage.removeItem("dIsDemo");
        doctorUnauthorizedHandler?.();
      }
    }

    return Promise.reject(error);
  }
);

export const getApiErrorMessage = (error, fallback = "An error occurred.") =>
  error?.response?.data?.message || error?.message || fallback;

export default apiClient;
