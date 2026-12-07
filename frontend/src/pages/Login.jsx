import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { AppContext } from "../context/AppContext";
import apiClient, { getApiErrorMessage } from "../api/client";

const Login = () => {
  const { token, userData, completeAuthSession, loginWithDemo } =
    useContext(AppContext);
  const navigate = useNavigate();

  const [mode, setMode] = useState("Login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  useEffect(() => {
    if (token && userData) {
      navigate("/", { replace: true });
    }
  }, [token, userData, navigate]);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (submitting || demoLoading) return;

    setSubmitting(true);
    try {
      if (mode === "Sign Up") {
        const { data } = await apiClient.post("/api/user/register", {
          name: name.trim(),
          email: email.trim(),
          password,
        });
        if (data.success && data.token) {
          completeAuthSession({
            token: data.token,
            userData: data.userData,
            isDemo: false,
          });
          toast.success("Account created! Welcome to Medic AI.");
          navigate("/", { replace: true });
        } else {
          toast.error(data.message || "Registration failed.");
        }
      } else {
        const { data } = await apiClient.post("/api/user/login", {
          email: email.trim(),
          password,
        });
        if (data.success && data.token) {
          completeAuthSession({
            token: data.token,
            userData: data.userData,
            isDemo: false,
          });
          toast.success("Successfully signed in!");
          navigate("/", { replace: true });
        } else {
          toast.error(data.message || "Invalid credentials.");
        }
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Authentication failed."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    if (demoLoading || submitting) return;
    setDemoLoading(true);
    const result = await loginWithDemo({ silent: false });
    setDemoLoading(false);
    if (result.success) {
      navigate("/", { replace: true });
    }
  };

  return (
    <div className="min-h-[78vh] flex items-center justify-center py-10">
      <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl shadow-xl shadow-slate-200/50 p-7 sm:p-9 animate-fade-in">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 mb-2">
          <ShieldCheck className="w-4 h-4" />
          <span>Medic AI Patient Portal</span>
        </div>

        <h1 className="text-2xl font-bold text-slate-900">
          {mode === "Sign Up" ? "Create your account" : "Welcome back"}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {mode === "Sign Up"
            ? "Join Medic AI to book specialists and track your appointments."
            : "Sign in to manage your appointments, payments, and health profile."}
        </p>

        {/* One-Click Demo Patient Access */}
        <div className="mt-6 p-4 rounded-xl bg-gradient-to-br from-indigo-50 via-white to-teal-50/70 border border-indigo-100">
          <p className="text-xs font-medium text-slate-600 mb-2.5">
            Want to explore right away without creating an account?
          </p>
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={demoLoading || submitting}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
          >
            {demoLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Starting Demo Session...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Continue as Demo Patient (1-Click)</span>
              </>
            )}
          </button>
        </div>

        <div className="relative flex items-center my-6">
          <div className="flex-grow border-t border-slate-200" />
          <span className="px-3 text-xs font-medium text-slate-400 uppercase tracking-wider">
            or with email
          </span>
          <div className="flex-grow border-t border-slate-200" />
        </div>

        <form onSubmit={onSubmitHandler} className="space-y-4">
          {mode === "Sign Up" && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-sm font-medium text-slate-700 mb-1.5"
              >
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="auth-password"
                type={showPassword ? "text" : "password"}
                autoComplete={
                  mode === "Sign Up" ? "new-password" : "current-password"
                }
                placeholder="Min. 8 characters"
                minLength={mode === "Sign Up" ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500 transition"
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
            disabled={submitting || demoLoading}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition cursor-pointer disabled:cursor-not-allowed mt-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>
                  {mode === "Sign Up" ? "Creating Account..." : "Signing In..."}
                </span>
              </>
            ) : (
              <span>{mode === "Sign Up" ? "Create Account" : "Sign In"}</span>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-slate-600 mt-6">
          {mode === "Sign Up" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setMode("Login")}
                className="text-indigo-600 font-semibold hover:underline cursor-pointer"
              >
                Sign in here
              </button>
            </>
          ) : (
            <>
              Create a new account?{" "}
              <button
                type="button"
                onClick={() => setMode("Sign Up")}
                className="text-indigo-600 font-semibold hover:underline cursor-pointer"
              >
                Sign up here
              </button>
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default Login;
