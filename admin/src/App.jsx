import { useContext, useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AdminContext } from "./context/AdminContext";
import { DoctorContext } from "./context/DoctorContext";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Login from "./pages/Login";
import Dashboard from "./pages/admin/Dashboard";
import AllAppointments from "./pages/admin/AllAppointments";
import AddDoctor from "./pages/admin/AddDoctor";
import DoctorsList from "./pages/admin/DoctorsList";
import DoctorDashboard from "./pages/Doctor/DoctorDashboard";
import DoctorAppointments from "./pages/Doctor/DoctorAppointments";
import DoctorProfile from "./pages/Doctor/DoctorProfile";

const AdminRoute = ({ aToken, dToken, children }) => {
  if (!aToken) {
    return <Navigate to={dToken ? "/doctor-dashboard" : "/"} replace />;
  }
  return children;
};

const DoctorRoute = ({ dToken, aToken, children }) => {
  if (!dToken) {
    return <Navigate to={aToken ? "/admin-dashboard" : "/"} replace />;
  }
  return children;
};

const App = () => {
  const { aToken } = useContext(AdminContext);
  const { dToken, clearDoctorSession } = useContext(DoctorContext);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Guard against stale cross-role dual tokens left in localStorage
  useEffect(() => {
    if (aToken && dToken) {
      clearDoctorSession();
    }
  }, [aToken, dToken, clearDoctorSession]);

  if (!aToken && !dToken) {
    return (
      <>
        <ToastContainer
          position="top-right"
          autoClose={3500}
          newestOnTop
          theme="light"
        />
        <Login />
      </>
    );
  }

  const defaultRoute = aToken ? "/admin-dashboard" : "/doctor-dashboard";

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <ToastContainer
        position="top-right"
        autoClose={3500}
        newestOnTop
        theme="light"
      />
      <Navbar
        mobileSidebarOpen={mobileSidebarOpen}
        onToggleMobileSidebar={() => setMobileSidebarOpen((prev) => !prev)}
      />
      <div className="flex flex-1 min-w-0">
        <Sidebar
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <Routes>
            <Route
              path="/"
              element={<Navigate to={defaultRoute} replace />}
            />

            {/* Hospital Admin Protected Routes */}
            <Route
              path="/admin-dashboard"
              element={
                <AdminRoute aToken={aToken} dToken={dToken}>
                  <Dashboard />
                </AdminRoute>
              }
            />
            <Route
              path="/all-appointments"
              element={
                <AdminRoute aToken={aToken} dToken={dToken}>
                  <AllAppointments />
                </AdminRoute>
              }
            />
            <Route
              path="/add-doctor"
              element={
                <AdminRoute aToken={aToken} dToken={dToken}>
                  <AddDoctor />
                </AdminRoute>
              }
            />
            <Route
              path="/doctor-list"
              element={
                <AdminRoute aToken={aToken} dToken={dToken}>
                  <DoctorsList />
                </AdminRoute>
              }
            />

            {/* Doctor Portal Protected Routes */}
            <Route
              path="/doctor-dashboard"
              element={
                <DoctorRoute dToken={dToken} aToken={aToken}>
                  <DoctorDashboard />
                </DoctorRoute>
              }
            />
            <Route
              path="/doctor-appointments"
              element={
                <DoctorRoute dToken={dToken} aToken={aToken}>
                  <DoctorAppointments />
                </DoctorRoute>
              }
            />
            <Route
              path="/doctor-profile"
              element={
                <DoctorRoute dToken={dToken} aToken={aToken}>
                  <DoctorProfile />
                </DoctorRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default App;
