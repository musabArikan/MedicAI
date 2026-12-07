import {
  createContext,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "react-toastify";
import apiClient, {
  BACKEND_URL,
  getApiErrorMessage,
  registerUnauthorizedHandler,
} from "../api/client";

export const AppContext = createContext();

const MANUAL_LOGOUT_KEY = "medicai_manual_logout";
const DEMO_FLAG_KEY = "medicai_is_demo";

const AppContextProvider = ({ children }) => {
  const currencySymbol = "$";
  const backendUrl = BACKEND_URL;

  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(true);
  const [doctorsError, setDoctorsError] = useState(null);
  const [serverWaking, setServerWaking] = useState(false);

  const [token, setToken] = useState(() => localStorage.getItem("token") || "");
  const [userData, setUserData] = useState(null);
  const [isDemo, setIsDemo] = useState(
    () => localStorage.getItem(DEMO_FLAG_KEY) === "true"
  );
  const [authLoading, setAuthLoading] = useState(true);

  const wakeTimerRef = useRef(null);
  const activeBootRequestsRef = useRef(0);

  const beginWakeWatch = useCallback(() => {
    activeBootRequestsRef.current += 1;
    if (!wakeTimerRef.current) {
      wakeTimerRef.current = setTimeout(() => {
        if (activeBootRequestsRef.current > 0) {
          setServerWaking(true);
        }
      }, 3000);
    }
  }, []);

  const endWakeWatch = useCallback(() => {
    activeBootRequestsRef.current = Math.max(
      0,
      activeBootRequestsRef.current - 1
    );
    if (activeBootRequestsRef.current === 0) {
      if (wakeTimerRef.current) {
        clearTimeout(wakeTimerRef.current);
        wakeTimerRef.current = null;
      }
      setServerWaking(false);
    }
  }, []);

  const clearSessionState = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem(DEMO_FLAG_KEY);
    setToken("");
    setUserData(null);
    setIsDemo(false);
  }, []);

  const completeAuthSession = useCallback(
    ({ token: nextToken, userData: nextUser, isDemo: demo = false }) => {
      if (!nextToken) return;
      localStorage.setItem("token", nextToken);
      localStorage.removeItem(MANUAL_LOGOUT_KEY);
      if (demo) {
        localStorage.setItem(DEMO_FLAG_KEY, "true");
      } else {
        localStorage.removeItem(DEMO_FLAG_KEY);
      }
      setToken(nextToken);
      setIsDemo(Boolean(demo));
      if (nextUser) {
        setUserData(nextUser);
      }
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.setItem(MANUAL_LOGOUT_KEY, "true");
    clearSessionState();
  }, [clearSessionState]);

  const getDoctorsData = useCallback(async () => {
    setDoctorsLoading(true);
    setDoctorsError(null);
    beginWakeWatch();
    try {
      const { data } = await apiClient.get("/api/doctor/list");
      if (data.success && Array.isArray(data.doctors)) {
        setDoctors(data.doctors);
      } else {
        setDoctorsError(data.message || "Failed to fetch specialists.");
      }
    } catch (error) {
      setDoctorsError(
        getApiErrorMessage(
          error,
          "Unable to reach the Medic AI server. Please try again."
        )
      );
    } finally {
      setDoctorsLoading(false);
      endWakeWatch();
    }
  }, [beginWakeWatch, endWakeWatch]);

  const loadUserProfileData = useCallback(
    async (explicitToken) => {
      const activeToken = explicitToken ?? localStorage.getItem("token");
      if (!activeToken) {
        setUserData(null);
        return null;
      }

      try {
        const { data } = await apiClient.get("/api/user/get-profile", {
          headers: {
            token: activeToken,
            Authorization: `Bearer ${activeToken}`,
          },
        });
        if (data.success && data.userData) {
          setUserData(data.userData);
          return data.userData;
        }
        clearSessionState();
        return null;
      } catch (error) {
        if (error?.response?.status === 401) {
          clearSessionState();
        }
        return null;
      }
    },
    [clearSessionState]
  );

  const loginWithDemo = useCallback(
    async ({ silent = false } = {}) => {
      beginWakeWatch();
      try {
        const { data } = await apiClient.post("/api/user/demo-login");
        if (data.success && data.token) {
          completeAuthSession({
            token: data.token,
            userData: data.userData,
            isDemo: true,
          });
          if (!silent) {
            toast.success("Signed in with Demo Patient account.");
          }
          return { success: true, data };
        }
        if (!silent) {
          toast.error(data.message || "Demo sign-in failed.");
        }
        return { success: false, message: data.message };
      } catch (error) {
        const message = getApiErrorMessage(
          error,
          "Demo sign-in is temporarily unavailable."
        );
        if (!silent) {
          toast.error(message);
        }
        return { success: false, message };
      } finally {
        endWakeWatch();
      }
    },
    [beginWakeWatch, completeAuthSession, endWakeWatch]
  );

  // Register 401 response interceptor callback
  useEffect(() => {
    const unregister = registerUnauthorizedHandler(() => {
      clearSessionState();
    });
    return unregister;
  }, [clearSessionState]);

  // Initial bootstrap: fetch doctors + verify existing token or auto-start Demo Patient session
  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      getDoctorsData();

      setAuthLoading(true);
      const savedToken = localStorage.getItem("token");
      const manualLogout = localStorage.getItem(MANUAL_LOGOUT_KEY) === "true";

      if (savedToken) {
        beginWakeWatch();
        const profile = await loadUserProfileData(savedToken);
        endWakeWatch();

        // If stale token was rejected and user never manually logged out, fall back cleanly to Demo session
        if (!profile && !manualLogout && mounted) {
          await loginWithDemo({ silent: true });
        }
      } else if (!manualLogout) {
        await loginWithDemo({ silent: true });
      }

      if (mounted) {
        setAuthLoading(false);
      }
    };

    bootstrap();

    return () => {
      mounted = false;
      if (wakeTimerRef.current) {
        clearTimeout(wakeTimerRef.current);
        wakeTimerRef.current = null;
      }
    };
  }, [
    beginWakeWatch,
    endWakeWatch,
    getDoctorsData,
    loadUserProfileData,
    loginWithDemo,
  ]);

  const value = {
    doctors,
    doctorsLoading,
    doctorsError,
    getDoctorsData,
    currencySymbol,
    token,
    setToken,
    backendUrl,
    userData,
    setUserData,
    isDemo,
    authLoading,
    serverWaking,
    loadUserProfileData,
    completeAuthSession,
    loginWithDemo,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export default AppContextProvider;
