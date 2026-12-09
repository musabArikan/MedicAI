import { useContext, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CalendarClock,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import { useAssistant } from "../context/AssistantContext";
import { AppContext } from "../context/AppContext";
import { assets } from "../assets/assets";

const HERO_CHIPS = [
  "Başım ağrıyor ve ateşim var",
  "Cildimde sivilce ve kızarıklık",
  "Persistent migraine & dizziness",
  "Child has cough and fever",
];

const ShowcaseSkeleton = () => (
  <div className="space-y-3 animate-pulse" aria-hidden="true">
    <div className="h-9 w-72 ml-auto rounded-full bg-white/80 border border-indigo-100" />
    <div className="rounded-2xl bg-white border border-indigo-100 overflow-hidden shadow-sm">
      <div className="h-48 sm:h-52 bg-indigo-100/50" />
      <div className="p-4 flex items-center justify-between gap-3">
        <div className="space-y-2 flex-1">
          <div className="h-4 w-40 bg-slate-200 rounded" />
          <div className="h-3 w-28 bg-slate-100 rounded" />
        </div>
        <div className="h-8 w-20 bg-indigo-100 rounded-xl" />
      </div>
    </div>
    <div className="grid grid-cols-2 gap-3">
      <div className="h-16 rounded-2xl bg-white border border-slate-200/80 p-2.5 flex items-center gap-2.5">
        <div className="w-11 h-11 rounded-xl bg-indigo-100/60 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-24 bg-slate-200 rounded" />
          <div className="h-2.5 w-16 bg-slate-100 rounded" />
        </div>
      </div>
      <div className="h-16 rounded-2xl bg-white border border-slate-200/80 p-2.5 flex items-center gap-2.5">
        <div className="w-11 h-11 rounded-xl bg-indigo-100/60 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-24 bg-slate-200 rounded" />
          <div className="h-2.5 w-16 bg-slate-100 rounded" />
        </div>
      </div>
    </div>
    <div className="h-11 rounded-2xl bg-white/85 border border-indigo-100" />
  </div>
);

const Header = () => {
  const navigate = useNavigate();
  const { openAssistant } = useAssistant();
  const { doctors, doctorsLoading, currencySymbol } = useContext(AppContext);
  const [symptomText, setSymptomText] = useState("");

  const featuredDoctors = useMemo(() => {
    if (!Array.isArray(doctors) || doctors.length === 0) return [];

    const availableDocs = doctors.filter((doc) => doc.available);
    const pool = availableDocs.length > 0 ? availableDocs : doctors;

    const picked = [];
    const seenSpecialties = new Set();

    for (const doc of pool) {
      const specKey = String(doc.speciality || "").toLowerCase();
      if (!seenSpecialties.has(specKey)) {
        picked.push(doc);
        seenSpecialties.add(specKey);
      }
      if (picked.length === 3) break;
    }

    for (const doc of pool) {
      if (picked.length >= 3) break;
      if (!picked.some((item) => item._id === doc._id)) {
        picked.push(doc);
      }
    }

    return picked;
  }, [doctors]);

  const avatarStripDoctors = useMemo(() => {
    if (!Array.isArray(doctors) || doctors.length === 0) return [];
    return doctors.slice(0, 4);
  }, [doctors]);

  const clinicCount = useMemo(() => {
    if (!Array.isArray(doctors) || doctors.length === 0) return 6;
    const unique = new Set(
      doctors.map((d) => String(d.speciality || "").trim()).filter(Boolean)
    );
    return unique.size || 6;
  }, [doctors]);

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

  const primaryDoc = featuredDoctors[0] || null;
  const secondaryDocs = featuredDoctors.slice(1, 3);
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#F4F7FF] via-white to-[#EEF2FF] border border-indigo-100/90 px-6 py-8 sm:px-10 sm:py-11 lg:px-12 lg:py-12 mt-4 shadow-[0_12px_40px_-15px_rgba(79,70,229,0.12)]">
      {/* Subtle airy blue/indigo ambient light accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-indigo-200/35 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-blue-200/30 blur-3xl"
      />

      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Column: Headline + Live Embedded AI Triage Bar */}
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-xs font-semibold text-indigo-700">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>AI-Powered Clinical Triage • TR &amp; EN</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold tracking-tight leading-[1.12] text-slate-900">
              Your Health, Guided by{" "}
              <span className="bg-gradient-to-r from-[#4F46E5] to-[#2563EB] bg-clip-text text-transparent">
                Intelligent Care
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              Describe your symptoms in seconds to receive instant AI triage
              guidance, urgency assessment, and direct appointment booking with
              verified specialists.
            </p>
          </div>

          {/* Embedded Live AI Symptom Input Bar */}
          <form
            onSubmit={handleAnalyzeSubmit}
            className="bg-white border border-slate-200/90 shadow-md shadow-indigo-500/5 focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-100 p-1.5 rounded-2xl transition max-w-xl"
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
                className="flex-1 bg-transparent text-slate-900 placeholder:text-slate-400 text-sm px-3.5 py-2.5 rounded-xl focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white font-semibold text-sm transition shadow-sm shadow-indigo-500/20 cursor-pointer shrink-0"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze Symptoms</span>
              </button>
            </div>
          </form>

          {/* Quick Symptom Chips */}
          <div className="flex flex-wrap items-center gap-2 max-w-xl">
            <span className="text-xs font-semibold text-slate-400 mr-0.5">
              Try:
            </span>
            {HERO_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => openAssistant(chip)}
                className="text-xs font-medium px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 hover:bg-indigo-50/50 shadow-2xs transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Secondary Action & Micro Trust Indicators */}
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={() => {
                navigate("/doctors");
                scrollToTop();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-indigo-50/70 text-slate-800 hover:text-indigo-700 border border-slate-200/90 hover:border-indigo-300 text-sm font-semibold shadow-2xs transition cursor-pointer"
            >
              <span>Browse Specialists</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                Verified Specialists
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CalendarClock className="w-4 h-4 text-blue-600" />
                24/7 Online Booking
              </span>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Clinical Specialist Showcase */}
        <div className="lg:col-span-5">
          {doctorsLoading || !primaryDoc ? (
            <ShowcaseSkeleton />
          ) : (
            <div className="relative space-y-3">
              {/* Floating Single-Line AI Triage Match Badge */}
              <div className="flex justify-start lg:justify-end">
                <button
                  type="button"
                  onClick={() => openAssistant()}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white backdrop-blur-md border border-indigo-100/90 shadow-md shadow-indigo-500/8 text-xs font-semibold text-slate-700 transition cursor-pointer"
                >
                  <img
                    src={assets.assistant_icon}
                    alt="Medic AI"
                    className="w-5 h-5 rounded-full bg-indigo-50 p-0.5 object-contain shrink-0"
                  />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="text-slate-900">AI Triage Match</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-indigo-600">~2s</span>
                  <span className="hidden sm:inline text-slate-300">•</span>
                  <span className="hidden sm:inline text-slate-500 font-medium">
                    Direct Clinic Routing
                  </span>
                </button>
              </div>

              {/* Primary Featured Specialist Card */}
              <Link
                to={`/appointment/${primaryDoc._id}`}
                onClick={scrollToTop}
                className="group block rounded-2xl bg-white border border-indigo-100/90 hover:border-indigo-300 shadow-lg shadow-indigo-500/8 hover:shadow-xl hover:shadow-indigo-500/12 overflow-hidden transition-all"
              >
                <div className="relative h-48 sm:h-52 bg-gradient-to-b from-[#E9EEFF] via-[#F4F7FF] to-[#EEF2FF] flex items-end justify-center overflow-hidden pt-3">
                  <img
                    src={primaryDoc.image}
                    alt={`${primaryDoc.name} — ${primaryDoc.speciality}`}
                    className="h-full w-auto max-w-full object-contain object-bottom group-hover:scale-105 transition-transform duration-300"
                  />

                  <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-emerald-200 text-emerald-700 text-[11px] font-semibold shadow-2xs">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    {primaryDoc.available ? "Available Today" : "View Schedule"}
                  </span>

                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-sm border border-indigo-100 text-slate-800 text-[11px] font-bold shadow-2xs">
                    {currencySymbol}
                    {primaryDoc.fees} / visit
                  </span>
                </div>

                <div className="px-4 py-3.5 flex items-center justify-between gap-3 bg-white">
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900 group-hover:text-indigo-700 transition-colors truncate">
                      <span className="truncate">{primaryDoc.name}</span>
                      <BadgeCheck className="w-4 h-4 text-indigo-600 shrink-0" />
                    </p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      <span className="font-semibold text-indigo-600">
                        {primaryDoc.speciality}
                      </span>{" "}
                      • {primaryDoc.experience}
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-indigo-50 group-hover:bg-[#4F46E5] text-indigo-700 group-hover:text-white text-xs font-semibold shrink-0 transition-colors">
                    <span>Book</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </Link>

              {/* Two Compact Secondary Specialist Mini-Cards */}
              {secondaryDocs.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {secondaryDocs.map((doc) => (
                    <Link
                      key={doc._id}
                      to={`/appointment/${doc._id}`}
                      onClick={scrollToTop}
                      className="group flex items-center gap-2.5 p-2.5 rounded-2xl bg-white/95 hover:bg-white border border-slate-200/80 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all"
                    >
                      <div className="relative w-11 h-11 rounded-xl bg-[#EEF2FF] overflow-hidden shrink-0 flex items-end justify-center pt-1">
                        <img
                          src={doc.image}
                          alt={`${doc.name} — ${doc.speciality}`}
                          className="h-full w-auto object-contain object-bottom"
                        />
                        {doc.available && (
                          <span
                            aria-hidden="true"
                            className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-slate-900 group-hover:text-indigo-700 truncate transition-colors">
                          {doc.name}
                        </p>
                        <p className="text-[11px] font-medium text-indigo-600 truncate">
                          {doc.speciality}
                        </p>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-indigo-600 shrink-0 transition-colors" />
                    </Link>
                  ))}
                </div>
              )}

              {/* Overlapping Verified Specialist Avatar Strip */}
              <Link
                to="/doctors"
                onClick={scrollToTop}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl bg-white/90 hover:bg-white border border-indigo-100/90 hover:border-indigo-300 shadow-2xs transition"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex -space-x-2 shrink-0">
                    {avatarStripDoctors.map((doc) => (
                      <img
                        key={doc._id}
                        src={doc.image}
                        alt={doc.name}
                        className="w-7 h-7 rounded-full object-cover object-top bg-[#EEF2FF] ring-2 ring-white"
                      />
                    ))}
                  </div>
                  <p className="text-xs font-semibold text-slate-700 truncate">
                    <span className="text-indigo-700 font-bold">
                      {doctors.length >= 12 ? "12+" : doctors.length} Verified
                      Specialists
                    </span>{" "}
                    Across {clinicCount} Clinics
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Header;
