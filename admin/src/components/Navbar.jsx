import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ArrowLeftRight,
  ExternalLink,
  Loader2,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { assets } from "../assets/assets";
import { AdminContext } from "../context/AdminContext";
import { DoctorContext } from "../context/DoctorContext";
import { AppContext } from "../context/AppContext";

const PATIENT_SITE_URL =
  import.meta.env.VITE_FRONTEND_URL || "https://medicai-rz59.onrender.com/";

const Navbar = ({ mobileSidebarOpen, onToggleMobileSidebar }) => {
  const navigate = useNavigate();
  const {
    aToken,
    isDemoAdmin,
    setAdminSession,
    clearAdminSession,
    demoLoginAdmin,
  } = useContext(AdminContext);
  const {
    isDemoDoctor,
    setDoctorSession,
    clearDoctorSession,
    demoLoginDoctor,
  } = useContext(DoctorContext);
  const { serverWaking } = useContext(AppContext);

  const [switching, setSwitching] = useState(false);

  const isAdmin = Boolean(aToken);
  const isDemo = isAdmin ? isDemoAdmin : isDemoDoctor;
  const homePath = isAdmin ? "/admin-dashboard" : "/doctor-dashboard";

  const handleLogout = () => {
    clearAdminSession();
    clearDoctorSession();
    navigate("/", { replace: true });
  };

  const handleRoleSwitch = async () => {
    if (switching) return;
    setSwitching(true);
    try {
      if (isAdmin) {
        const res = await demoLoginDoctor();
        if (res.success) {
          clearAdminSession();
          setDoctorSession(res.token, true);
          toast.success(
            `Switched to Doctor Portal${res.doctor?.name ? ` (${res.doctor.name})` : ""}.`
          );
          navigate("/doctor-dashboard", { replace: true });
        } else {
          toast.error(res.message || "Could not switch to Doctor Portal.");
        }
      } else {
        const res = await demoLoginAdmin();
        if (res.success) {
          clearDoctorSession();
          setAdminSession(res.token, true);
          toast.success("Switched to Hospital Admin Dashboard.");
          navigate("/admin-dashboard", { replace: true });
        } else {
          toast.error(res.message || "Could not switch to Admin Dashboard.");
        }
      }
    } finally {
      setSwitching(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Left: Mobile Menu Toggle + Clickable Logo + Role Badge */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label={mobileSidebarOpen ? "Close sidebar" : "Open sidebar"}
            className="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
          >
            {mobileSidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>

          <Link to={homePath} className="flex items-center shrink-0">
            <img
              className="w-32 sm:w-38 max-h-11 object-cover cursor-pointer"
              src={assets.admin_logo}
              alt="Medic AI Dashboard Home"
            />
          </Link>

          <span
            className={`hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${
              isAdmin
                ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                : "bg-teal-50 text-teal-700 border-teal-200"
            }`}
          >
            {isAdmin ? "Hospital Admin" : "Doctor Portal"}
          </span>

          {isDemo && (
            <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200">
              Demo
            </span>
          )}
        </div>

        {/* Right: 1-Click Role Switcher, Patient Site Link, Logout */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={handleRoleSwitch}
            disabled={switching}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition cursor-pointer disabled:opacity-60"
            title={
              isAdmin
                ? "Switch instantly to Demo Doctor Portal"
                : "Switch instantly to Demo Admin Dashboard"
            }
          >
            {switching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <ArrowLeftRight className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {isAdmin ? "Switch to Doctor" : "Switch to Admin"}
            </span>
            <span className="sm:hidden">{isAdmin ? "Doctor" : "Admin"}</span>
          </button>

          <a
            href={PATIENT_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition"
          >
            <span>Patient Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl bg-slate-900 hover:bg-rose-600 text-white text-xs sm:text-sm font-semibold transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Render Cold-Start Banner */}
      {serverWaking && (
        <div className="bg-indigo-600 text-white text-xs py-1.5 px-4">
          <div className="flex items-center justify-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>
              Connecting to Medic AI server (first load may take a few
              seconds)...
            </span>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
