import { useContext } from "react";
import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  ExternalLink,
  LayoutDashboard,
  UserCircle2,
  UserPlus,
  Users,
} from "lucide-react";
import { AdminContext } from "../context/AdminContext";
import { DoctorContext } from "../context/DoctorContext";

const PATIENT_SITE_URL =
  import.meta.env.VITE_FRONTEND_URL || "https://medicai-rz59.onrender.com/";

const ADMIN_LINKS = [
  { to: "/admin-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/all-appointments", label: "Appointments", icon: CalendarDays },
  { to: "/add-doctor", label: "Add Doctor", icon: UserPlus },
  { to: "/doctor-list", label: "Doctors List", icon: Users },
];

const DOCTOR_LINKS = [
  { to: "/doctor-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/doctor-appointments", label: "Appointments", icon: CalendarDays },
  { to: "/doctor-profile", label: "My Profile", icon: UserCircle2 },
];

const Sidebar = ({ mobileOpen, onCloseMobile }) => {
  const { aToken } = useContext(AdminContext);
  const { dToken } = useContext(DoctorContext);

  // Never render both menus simultaneously; Admin takes precedence if both ever exist
  const links = aToken ? ADMIN_LINKS : dToken ? DOCTOR_LINKS : [];
  const sectionLabel = aToken ? "Hospital Management" : "Doctor Workspace";

  const navContent = (
    <div className="flex flex-col h-full py-5 px-3">
      <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
        {sectionLabel}
      </p>
      <nav aria-label="Panel navigation" className="flex-1">
        <ul className="space-y-1">
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-100 shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900"
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="pt-4 mt-4 border-t border-slate-100 md:hidden">
        <a
          href={PATIENT_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition"
        >
          <span>Open Patient Site</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-white border-r border-slate-200 min-h-[calc(100vh-4rem)]">
        {navContent}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-white h-full shadow-2xl border-r border-slate-200 animate-fade-in">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
