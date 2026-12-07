import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Building2,
  Eye,
  EyeOff,
  ExternalLink,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { AdminContext } from "../context/AdminContext";
import { DoctorContext } from "../context/DoctorContext";
import { AppContext } from "../context/AppContext";
import apiClient, { getApiErrorMessage } from "../api/client";
import { assets } from "../assets/assets";

const PATIENT_SITE_URL =
  import.meta.env.VITE_FRONTEND_URL || "https://medicai-rz59.onrender.com/";

const Login = () => {
  const navigate = useNavigate();
  const { setAdminSession, clearAdminSession, demoLoginAdmin } =
    useContext(AdminContext);
  const { setDoctorSession, clearDoctorSession, demoLoginDoctor } =
    useContext(DoctorContext);
  const { serverWaking } = useContext(AppContext);

  const [role, setRole] = useState("Hospital");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoRoleLoading, setDemoRoleLoading] = useState(null);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (submitting || demoRoleLoading) return;

    setSubmitting(true);
    try {
      if (role === "Hospital") {
        const { data } = await apiClient.post("/api/admin/login", {
          email: email.trim(),
          password,
        });
        if (data.success && data.token) {
          clearDoctorSession();
          setAdminSession(data.token, false);
          toast.success("Signed in as Hospital Administrator.");
          navigate("/admin-dashboard", { replace: true });
        } else {
          toast.error(data.message || "Invalid admin credentials.");
        }
      } else {
        const { data } = await apiClient.post("/api/doctor/login", {
          email: email.trim(),
          password,
        });
        if (data.success && data.token) {
          clearAdminSession();
          setDoctorSession(data.token, false);
          toast.success("Signed in to Doctor Portal.");
          navigate("/doctor-dashboard", { replace: true });
        } else {
          toast.error(data.message || "Invalid doctor credentials.");
        }
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Sign-in failed. Please check credentials.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoAdmin = async () => {
    if (submitting || demoRoleLoading) return;
    setDemoRoleLoading("admin");
    const res = await demoLoginAdmin();
    setDemoRoleLoading(null);
    if (res.success) {
      clearDoctorSession();
      setAdminSession(res.token, true);
      toast.success("Entered Demo Hospital Admin Dashboard.");
      navigate("/admin-dashboard", { replace: true });
    } else {
      toast.error(res.message || "Demo admin login failed.");
    }
  };

  const handleDemoDoctor = async () => {
    if (submitting || demoRoleLoading) return;
    setDemoRoleLoading("doctor");
    const res = await demoLoginDoctor();
    setDemoRoleLoading(null);
    if (res.success) {
      clearAdminSession();
      setDoctorSession(res.token, true);
      toast.success(
        `Signed in as Demo Doctor${res.doctor?.name ? ` (${res.doctor.name})` : ""}.`
      );
      navigate("/doctor-dashboard", { replace: true });
    } else {
      toast.error(res.message || "Demo doctor login failed.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {serverWaking && (
        <div className="bg-indigo-600 text-white text-xs sm:text-sm py-2 px-4">
          <div className="max-w-5xl mx-auto flex items-center justify-center gap-2">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            <span>
              Connecting to Medic AI server (first load may take a few
              seconds)...
            </span>
          </div>
        </div>
      )}

      <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-3xl shadow-xl shadow-slate-200/50 p-7 sm:p-9 space-y-6 animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between gap-2">
            <img
              src={assets.admin_logo}
              alt="Medic AI Hospital Panel"
              className="w-36 max-h-11 object-cover"
            />
            <a
              href={PATIENT_SITE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              <span>Patient Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-600">
              <ShieldCheck className="w-4 h-4" />
              <span>Management &amp; Clinical Access</span>
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
              {role === "Hospital" ? "Hospital Admin Sign In" : "Doctor Sign In"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Manage appointments, clinicians, availability, and revenue metrics.
            </p>
          </div>

          {/* Role Tabs */}
          <div
            role="tablist"
            aria-label="Select portal role"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={role === "Hospital"}
              onClick={() => setRole("Hospital")}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                role === "Hospital"
                  ? "bg-white text-indigo-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Hospital Admin</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={role === "Doctor"}
              onClick={() => setRole("Doctor")}
              className={`flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-bold transition cursor-pointer ${
                role === "Doctor"
                  ? "bg-white text-teal-700 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>Doctor</span>
            </button>
          </div>

          {/* Real Credentials Form */}
          <form onSubmit={onSubmitHandler} className="space-y-4 text-sm text-slate-600">
            <div>
              <label
                htmlFor="panel-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="panel-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={
                    role === "Hospital"
                      ? "admin@medicai.com"
                      : "doctor@medicai.com"
                  }
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="panel-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="panel-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || Boolean(demoRoleLoading)}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Signing In...</span>
                </>
              ) : (
                <span>
                  Sign In as {role === "Hospital" ? "Admin" : "Doctor"}
                </span>
              )}
            </button>
          </form>

          {/* 1-Click Recruiter / Demo Access */}
          <div className="pt-4 border-t border-slate-100 space-y-2.5">
            <p className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
              <span>Instant Recruiter &amp; Demo Preview</span>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDemoAdmin}
                disabled={submitting || Boolean(demoRoleLoading)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:cursor-not-allowed"
              >
                {demoRoleLoading === "admin" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Building2 className="w-4 h-4" />
                )}
                <span>1-Click Demo Admin</span>
              </button>

              <button
                type="button"
                onClick={handleDemoDoctor}
                disabled={submitting || Boolean(demoRoleLoading)}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-xs font-bold shadow-xs transition cursor-pointer disabled:cursor-not-allowed"
              >
                {demoRoleLoading === "doctor" ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Stethoscope className="w-4 h-4" />
                )}
                <span>1-Click Demo Doctor</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
