import { createContext, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import apiClient, {
  BACKEND_URL,
  getApiErrorMessage,
  registerDoctorUnauthorizedHandler,
} from "../api/client";

export const DoctorContext = createContext();

const DoctorContextProvider = ({ children }) => {
  const backendUrl = BACKEND_URL;

  const [dToken, setDToken] = useState(
    () => localStorage.getItem("dToken") || ""
  );
  const [isDemoDoctor, setIsDemoDoctor] = useState(
    () => localStorage.getItem("dIsDemo") === "true"
  );
  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const [dashData, setDashData] = useState(null);
  const [dashLoading, setDashLoading] = useState(false);

  const [profileData, setProfileData] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const setDoctorSession = useCallback((token, isDemo = false) => {
    if (!token) return;
    localStorage.setItem("dToken", token);
    if (isDemo) {
      localStorage.setItem("dIsDemo", "true");
    } else {
      localStorage.removeItem("dIsDemo");
    }
    setDToken(token);
    setIsDemoDoctor(Boolean(isDemo));
  }, []);

  const clearDoctorSession = useCallback(() => {
    localStorage.removeItem("dToken");
    localStorage.removeItem("dIsDemo");
    setDToken("");
    setIsDemoDoctor(false);
    setAppointments([]);
    setDashData(null);
    setProfileData(null);
  }, []);

  useEffect(() => {
    return registerDoctorUnauthorizedHandler(() => {
      clearDoctorSession();
      toast.warn("Doctor session expired. Please sign in again.");
    });
  }, [clearDoctorSession]);

  const getAppointments = useCallback(async () => {
    setAppointmentsLoading(true);
    try {
      const { data } = await apiClient.get("/api/doctor/appointments");
      if (data.success && Array.isArray(data.appointments)) {
        setAppointments(data.appointments);
      } else {
        toast.error(data.message || "Failed to load appointments.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(getApiErrorMessage(error, "Failed to load appointments."));
      }
    } finally {
      setAppointmentsLoading(false);
    }
  }, []);

  const getDashData = useCallback(async () => {
    setDashLoading(true);
    try {
      const { data } = await apiClient.get("/api/doctor/dashboard");
      if (data.success && data.dashData) {
        setDashData(data.dashData);
      } else {
        toast.error(data.message || "Failed to load dashboard data.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(
          getApiErrorMessage(error, "Failed to load dashboard data.")
        );
      }
    } finally {
      setDashLoading(false);
    }
  }, []);

  const getProfileData = useCallback(async () => {
    setProfileLoading(true);
    try {
      const { data } = await apiClient.get("/api/doctor/profile");
      if (data.success && data.profileData) {
        setProfileData(data.profileData);
      } else {
        toast.error(data.message || "Failed to load profile.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(getApiErrorMessage(error, "Failed to load profile."));
      }
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const cancelAppointment = useCallback(
    async (appointmentId) => {
      if (actionLoadingId) return false;
      setActionLoadingId(appointmentId);
      try {
        const { data } = await apiClient.post(
          "/api/doctor/cancel-appointment",
          { appointmentId }
        );
        if (data.success) {
          toast.success(data.message || "Appointment cancelled.");
          await Promise.all([getAppointments(), getDashData()]);
          return true;
        }
        toast.error(data.message || "Could not cancel appointment.");
        return false;
      } catch (error) {
        if (error?.response?.status !== 401) {
          toast.error(
            getApiErrorMessage(error, "Could not cancel appointment.")
          );
        }
        return false;
      } finally {
        setActionLoadingId(null);
      }
    },
    [actionLoadingId, getAppointments, getDashData]
  );

  const completeAppointment = useCallback(
    async (appointmentId) => {
      if (actionLoadingId) return false;
      setActionLoadingId(appointmentId);
      try {
        const { data } = await apiClient.post(
          "/api/doctor/complete-appointment",
          { appointmentId }
        );
        if (data.success) {
          toast.success(data.message || "Appointment completed.");
          await Promise.all([getAppointments(), getDashData()]);
          return true;
        }
        toast.error(data.message || "Could not complete appointment.");
        return false;
      } catch (error) {
        if (error?.response?.status !== 401) {
          toast.error(
            getApiErrorMessage(error, "Could not complete appointment.")
          );
        }
        return false;
      } finally {
        setActionLoadingId(null);
      }
    },
    [actionLoadingId, getAppointments, getDashData]
  );

  const demoLoginDoctor = useCallback(async () => {
    try {
      const { data } = await apiClient.post("/api/doctor/demo-login");
      if (data.success && data.token) {
        return { success: true, token: data.token, doctor: data.doctor };
      }
      return { success: false, message: data.message || "Demo login failed." };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, "Demo doctor login failed."),
      };
    }
  }, []);

  const value = {
    dToken,
    setDToken,
    isDemoDoctor,
    setDoctorSession,
    clearDoctorSession,
    demoLoginDoctor,
    backendUrl,
    appointments,
    appointmentsLoading,
    actionLoadingId,
    setAppointments,
    getAppointments,
    cancelAppointment,
    completeAppointment,
    dashData,
    dashLoading,
    setDashData,
    getDashData,
    getProfileData,
    profileData,
    profileLoading,
    setProfileData,
  };

  return (
    <DoctorContext.Provider value={value}>{children}</DoctorContext.Provider>
  );
};

export default DoctorContextProvider;
