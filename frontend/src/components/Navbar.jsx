import { useContext, useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Building2,
  CalendarDays,
  ChevronDown,
  Loader2,
  LogOut,
  Menu,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import AssistantWidget from "./AssistantWidget";

const ADMIN_PANEL_URL =
  import.meta.env.VITE_ADMIN_URL || "https://medicai-dashboard.onrender.com/";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/doctors", label: "All Doctors" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    token,
    userData,
    isDemo,
    authLoading,
    serverWaking,
    loginWithDemo,
    logout,
  } = useContext(AppContext);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const dropdownRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  // Close profile dropdown on outside click or Escape
  useEffect(() => {
    if (!profileMenuOpen) return;

    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [profileMenuOpen]);

  const handleLogout = () => {
    logout();
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
    navigate("/");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleQuickDemo = async () => {
    if (demoLoading) return;
    setDemoLoading(true);
    await loginWithDemo({ silent: false });
    setDemoLoading(false);
    setMobileMenuOpen(false);
  };

  const isAuthenticated = Boolean(token && userData);

  return (
    <>
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 rounded-xl"
          >
            <img
              className="w-36 sm:w-40 max-h-11 object-cover"
              src={assets.logo}
              alt="Medic AI Home"
            />
          </Link>

          {/* Desktop Navigation — Valid Semantic HTML: ul > li > NavLink */}
          <nav aria-label="Main navigation" className="hidden md:block">
            <ul className="flex items-center gap-1 lg:gap-2">
              {NAV_ITEMS.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={() =>
                      window.scrollTo({ top: 0, behavior: "smooth" })
                    }
                    className={({ isActive }) =>
                      `px-3.5 py-2 rounded-lg text-sm font-semibold transition-colors ${
                        isActive
                          ? "text-indigo-600 bg-indigo-50/80"
                          : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/70"
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {/* Desktop Right Controls */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href={ADMIN_PANEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/80 text-indigo-700 text-xs font-semibold transition"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Hospital Panel</span>
            </a>

            {authLoading ? (
              <div className="w-24 h-9 rounded-full bg-slate-100 animate-pulse" />
            ) : isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                  aria-expanded={profileMenuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:border-indigo-300 bg-white shadow-xs transition cursor-pointer"
                >
                  <img
                    src={userData.image}
                    alt={userData.name || "User avatar"}
                    className="w-8 h-8 rounded-full object-cover border border-indigo-100"
                  />
                  <span className="hidden sm:inline text-sm font-semibold text-slate-800 max-w-[110px] truncate">
                    {userData.name}
                  </span>
                  {isDemo && (
                    <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide bg-teal-50 text-teal-700 border border-teal-200">
                      Demo
                    </span>
                  )}
                  <ChevronDown
                    className={`w-4 h-4 text-slate-400 transition-transform ${
                      profileMenuOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {profileMenuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-200/60 p-2 z-50 animate-fade-in"
                  >
                    <div className="px-3 py-2 border-b border-slate-100 mb-1">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {userData.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {userData.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate("/my-appointments");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition cursor-pointer"
                    >
                      <CalendarDays className="w-4 h-4" />
                      <span>My Appointments</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate("/my-profile");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition cursor-pointer"
                    >
                      <User className="w-4 h-4" />
                      <span>Edit Profile</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer mt-1 border-t border-slate-100"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigate("/login");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="px-4 py-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                >
                  Sign In
                </button>
              </div>
            )}

            {/* Mobile Hamburger Button — Always Visible for BOTH Guests and Signed-In Users */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open navigation menu"}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Render Cold-Start Informative Banner (shown only if boot fetch > 3s) */}
        {serverWaking && (
          <div className="bg-indigo-600 text-white text-xs sm:text-sm py-2 px-4">
            <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>
                Connecting to Medic AI server (first load may take a few
                seconds)...
              </span>
            </div>
          </div>
        )}

        {/* Mobile Drawer Navigation (Works for Logged-in Users AND Guests) */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white shadow-lg animate-fade-in">
            <div className="px-4 py-4 space-y-4">
              {isAuthenticated && (
                <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/80">
                  <img
                    src={userData.image}
                    alt={userData.name || "User"}
                    className="w-10 h-10 rounded-full object-cover border border-indigo-200"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {userData.name}
                      </p>
                      {isDemo && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold uppercase bg-teal-50 text-teal-700 border border-teal-200">
                          Demo
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 truncate">
                      {userData.email}
                    </p>
                  </div>
                </div>
              )}

              <ul className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                          isActive
                            ? "bg-indigo-50 text-indigo-700"
                            : "text-slate-700 hover:bg-slate-50"
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </li>
                ))}
                {isAuthenticated && (
                  <>
                    <li>
                      <NavLink
                        to="/my-appointments"
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                            isActive
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-700 hover:bg-slate-50"
                          }`
                        }
                      >
                        My Appointments
                      </NavLink>
                    </li>
                    <li>
                      <NavLink
                        to="/my-profile"
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          `block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                            isActive
                              ? "bg-indigo-50 text-indigo-700"
                              : "text-slate-700 hover:bg-slate-50"
                          }`
                        }
                      >
                        Edit Profile
                      </NavLink>
                    </li>
                  </>
                )}
              </ul>

              <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                <a
                  href={ADMIN_PANEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 text-sm font-semibold"
                >
                  <Building2 className="w-4 h-4" />
                  <span>Hospital Management Panel</span>
                </a>

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        navigate("/login");
                      }}
                      className="py-2.5 px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold cursor-pointer"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={handleQuickDemo}
                      disabled={demoLoading}
                      className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{demoLoading ? "..." : "Demo"}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </header>

      <AssistantWidget />
    </>
  );
};

export default Navbar;
