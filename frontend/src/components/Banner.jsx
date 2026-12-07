import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Loader2, Sparkles } from "lucide-react";
import { assets } from "../assets/assets";
import { AppContext } from "../context/AppContext";
import { useAssistant } from "../context/AssistantContext";

const Banner = () => {
  const navigate = useNavigate();
  const { token, userData, loginWithDemo } = useContext(AppContext);
  const { openAssistant } = useAssistant();
  const [demoLoading, setDemoLoading] = useState(false);

  const isAuthenticated = Boolean(token && userData);

  const handleDemoClick = async () => {
    if (demoLoading) return;
    setDemoLoading(true);
    await loginWithDemo({ silent: false });
    setDemoLoading(false);
  };

  return (
    <section className="my-16 rounded-3xl bg-gradient-to-r from-indigo-600 via-indigo-700 to-teal-600 px-6 sm:px-10 lg:px-14 flex items-center justify-between overflow-hidden shadow-xl shadow-indigo-900/10">
      <div className="flex-1 py-10 sm:py-14 lg:py-16">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-semibold mb-4">
          <Sparkles className="w-3.5 h-3.5" />
          Fast &amp; Verified Care
        </span>
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white leading-tight max-w-lg">
          Book Your Next Consultation With Trusted Specialists
        </h2>
        <p className="text-sm text-indigo-100 mt-3 max-w-md leading-relaxed">
          Skip waiting rooms. Match with the right department via AI triage and
          confirm your time slot in under a minute.
        </p>

        <div className="flex flex-wrap items-center gap-3 mt-7">
          {isAuthenticated ? (
            <>
              <button
                type="button"
                onClick={() => {
                  navigate("/doctors");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 text-sm font-bold px-6 py-3 rounded-full shadow-sm transition cursor-pointer"
              >
                <span>Book Appointment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => openAssistant()}
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 text-sm font-semibold px-6 py-3 rounded-full transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Start AI Triage</span>
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  navigate("/login");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="inline-flex items-center gap-2 bg-white text-slate-900 hover:bg-slate-100 text-sm font-bold px-6 py-3 rounded-full shadow-sm transition cursor-pointer"
              >
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDemoClick}
                disabled={demoLoading}
                className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/25 text-sm font-semibold px-6 py-3 rounded-full transition cursor-pointer disabled:opacity-60"
              >
                {demoLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>Try Demo Account</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="hidden md:block md:w-2/5 lg:w-[340px] relative self-end">
        <img
          className="w-full max-w-sm ml-auto object-contain"
          src={assets.appointment_img}
          alt="Medic AI specialist doctor ready for online appointment"
        />
      </div>
    </section>
  );
};

export default Banner;
