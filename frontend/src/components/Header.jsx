import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { useAssistant } from "../context/AssistantContext";
import { assets } from "../assets/assets";

const HERO_CHIPS = [
  "Başım ağrıyor ve ateşim var",
  "Cildimde sivilce ve kızarıklık",
  "Persistent migraine & dizziness",
  "Child has cough and fever",
];

const Header = () => {
  const navigate = useNavigate();
  const { openAssistant } = useAssistant();
  const [symptomText, setSymptomText] = useState("");

  const handleAnalyzeSubmit = (event) => {
    event.preventDefault();
    const cleaned = symptomText.trim();
    if (cleaned) {
      openAssistant(cleaned);
      setSymptomText("");
    } else {
      openAssistant();
    }
  };

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white px-6 py-10 sm:px-10 sm:py-14 lg:px-14 lg:py-16 mt-4 shadow-xl shadow-slate-900/10">
      {/* Soft ambient HealthTech glow accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/25 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-teal-400/20 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left Column: Headline + Live Embedded AI Triage Input */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-sm text-xs font-semibold text-teal-200">
            <Sparkles className="w-3.5 h-3.5 text-teal-300" />
            <span>AI-Powered Clinical Triage • TR &amp; EN</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.12]">
              Your Health, Guided by{" "}
              <span className="bg-gradient-to-r from-indigo-300 via-sky-200 to-teal-300 bg-clip-text text-transparent">
                Intelligent Care
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Describe your symptoms in seconds to receive instant AI triage
              guidance, urgency assessment, and direct appointment booking with
              verified specialists.
            </p>
          </div>

          {/* Embedded Live AI Symptom Input Bar */}
          <form
            onSubmit={handleAnalyzeSubmit}
            className="bg-white/10 backdrop-blur-md border border-white/20 p-2 rounded-2xl shadow-lg max-w-2xl"
          >
            <div className="flex flex-col sm:flex-row gap-2">
              <label htmlFor="hero-symptom-input" className="sr-only">
                Describe your symptoms
              </label>
              <input
                id="hero-symptom-input"
                type="text"
                maxLength={600}
                value={symptomText}
                onChange={(e) => setSymptomText(e.target.value)}
                placeholder="Describe your symptoms (e.g., başım ağrıyor ve ateşim var)..."
                className="flex-1 bg-white text-slate-900 placeholder:text-slate-400 text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-400"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition shadow-md cursor-pointer shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze Symptoms</span>
              </button>
            </div>
          </form>

          {/* Quick Symptom Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400">Try:</span>
            {HERO_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => openAssistant(chip)}
                className="text-xs px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Secondary Action & Quick Trust Row */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => {
                navigate("/doctors");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-slate-900 hover:bg-slate-100 text-sm font-bold transition shadow-sm cursor-pointer"
            >
              <span>Browse Specialists</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-teal-400" />
                Verified Specialists
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-indigo-300" />
                24/7 Online Booking
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Clinical Triage Showcase Card */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-5 sm:p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3">
                <img
                  src={assets.assistant_icon}
                  alt="Medic AI Triage Engine"
                  className="w-11 h-11 rounded-xl bg-white p-1 object-contain"
                />
                <div>
                  <p className="text-sm font-bold text-white">
                    Live Triage Preview
                  </p>
                  <p className="text-xs text-slate-300">
                    Structured Clinical Routing
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-400/15 border border-emerald-400/30 text-emerald-200 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Online
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3">
              <div className="rounded-xl bg-white/8 border border-white/10 p-3.5 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-indigo-500/25 text-indigo-200 shrink-0">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Instant Urgency &amp; Red-Flag Check
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Detects emergency warning signs and prioritizes care level
                    automatically.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/8 border border-white/10 p-3.5 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-teal-500/25 text-teal-200 shrink-0">
                  <Stethoscope className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Matched Directly to Active Clinics
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Recommends only verified doctors currently practicing in our
                    network.
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-white/8 border border-white/10 p-3.5 flex items-start gap-3">
                <div className="p-2 rounded-lg bg-sky-500/25 text-sky-200 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">
                    Seamless Appointment &amp; Payment
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Pick a 24-hour slot, pay online, and manage visits from one
                    portal.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Header;
