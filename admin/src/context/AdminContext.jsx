import { createContext, useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import apiClient, {
  BACKEND_URL,
  getApiErrorMessage,
  registerAdminUnauthorizedHandler,
} from "../api/client";

export const AdminContext = createContext();

const AdminContextProvider = ({ children }) => {
  const [aToken, setAToken] = useState(
    () => localStorage.getItem("aToken") || ""
  );
  const [isDemoAdmin, setIsDemoAdmin] = useState(
    () => localStorage.getItem("aIsDemo") === "true"
  );
  const [doctors, setDoctors] = useState([]);
  const [doctorsLoading, setDoctorsLoading] = useState(false);
  const [togglingDocId, setTogglingDocId] = useState(null);

  const [appointments, setAppointments] = useState([]);
  const [appointmentsLoading, setAppointmentsLoading] = useState(false);
  const [cancellingId, setCancellingId] = useState(null);

  const [dashData, setDashData] = useState(null);
  const [dashLoading, setDashLoading] = useState(false);

  const backendUrl = BACKEND_URL;

  const setAdminSession = useCallback((token, isDemo = false) => {
    if (!token) return;
    localStorage.setItem("aToken", token);
    if (isDemo) {
      localStorage.setItem("aIsDemo", "true");
    } else {
      localStorage.removeItem("aIsDemo");
    }
    setAToken(token);
    setIsDemoAdmin(Boolean(isDemo));
  }, []);

  const clearAdminSession = useCallback(() => {
    localStorage.removeItem("aToken");
    localStorage.removeItem("aIsDemo");
    setAToken("");
    setIsDemoAdmin(false);
    setDoctors([]);
    setAppointments([]);
    setDashData(null);
  }, []);

  useEffect(() => {
    return registerAdminUnauthorizedHandler(() => {
      clearAdminSession();
      toast.warn("Admin session expired. Please sign in again.");
    });
  }, [clearAdminSession]);

  const getAllDoctors = useCallback(async () => {
    setDoctorsLoading(true);
    try {
      const { data } = await apiClient.post("/api/admin/all-doctors", {});
      if (data.success && Array.isArray(data.doctors)) {
        setDoctors(data.doctors);
      } else {
        toast.error(data.message || "Failed to load doctors.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(getApiErrorMessage(error, "Failed to load doctors."));
      }
    } finally {
      setDoctorsLoading(false);
    }
  }, []);

  const getDashData = useCallback(async () => {
    setDashLoading(true);
    try {
      const { data } = await apiClient.get("/api/admin/dashboard");
      if (data.success && data.dashData) {
        setDashData(data.dashData);
      } else {
        toast.error(data.message || "Failed to load dashboard metrics.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(
          getApiErrorMessage(error, "Failed to load dashboard metrics.")
        );
      }
    } finally {
      setDashLoading(false);
    }
  }, []);

  const getAllAppointments = useCallback(async () => {
    setAppointmentsLoading(true);
    try {
      const { data } = await apiClient.get("/api/admin/appointments");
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

  const changeAvailability = useCallback(
    async (docId) => {
      if (togglingDocId) return;
      setTogglingDocId(docId);
      try {
        const { data } = await apiClient.post(
          "/api/admin/change-availability",
          { docId }
        );
        if (data.success) {
          toast.success(data.message || "Availability updated.");
          setDoctors((prev) =>
            prev.map((doc) =>
              doc._id === docId ? { ...doc, available: !doc.available } : doc
            )
          );
        } else {
          toast.error(data.message || "Could not update availability.");
        }
      } catch (error) {
        if (error?.response?.status !== 401) {
          toast.error(
            getApiErrorMessage(error, "Could not update availability.")
          );
        }
      } finally {
        setTogglingDocId(null);
      }
    },
    [togglingDocId]
  );

  const cancelAppointment = useCallback(
    async (appointmentId) => {
      if (cancellingId) return false;
      setCancellingId(appointmentId);
      try {
        const { data } = await apiClient.post("/api/admin/cancel-appointment", {
          appointmentId,
        });
        if (data.success) {
          toast.success(data.message || "Appointment cancelled.");
          await Promise.all([getAllAppointments(), getDashData()]);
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
        setCancellingId(null);
      }
    },
    [cancellingId, getAllAppointments, getDashData]
  );

  const demoLoginAdmin = useCallback(async () => {
    try {
      const { data } = await apiClient.post("/api/admin/demo-login");
      if (data.success && data.token) {
        return { success: true, token: data.token };
      }
      return { success: false, message: data.message || "Demo login failed." };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, "Demo admin login failed."),
      };
    }
  }, []);

  const value = {
    aToken,
    setAToken,
    isDemoAdmin,
    setAdminSession,
    clearAdminSession,
    demoLoginAdmin,
    backendUrl,
    doctors,
    doctorsLoading,
    togglingDocId,
    getAllDoctors,
    changeAvailability,
    getAllAppointments,
    appointments,
    appointmentsLoading,
    setAppointments,
    cancellingId,
    cancelAppointment,
    getDashData,
    dashData,
    dashLoading,
  };

  return (
    <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
  );
};

export default AdminContextProvider;
