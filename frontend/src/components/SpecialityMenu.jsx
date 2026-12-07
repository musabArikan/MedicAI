import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { specialityData, assets } from "../assets/assets";
import { useAssistant } from "../context/AssistantContext";

const SpecialityMenu = () => {
  const { openAssistant } = useAssistant();

  return (
    <section
      id="speciality"
      className="py-16 flex flex-col items-center text-center"
    >
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-100 mb-3">
        <Sparkles className="w-3.5 h-3.5" />
        Smart Specialist Directory
      </span>

      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
        Find Your Specialist with AI
      </h2>
      <p className="max-w-xl text-sm text-slate-500 mt-2.5 leading-relaxed">
        Not sure which department you need? Let our AI assistant evaluate your
        symptoms, or choose a medical specialty below.
      </p>

      {/* AI Assistant Trigger Button — Wired to AssistantContext */}
      <button
        type="button"
        onClick={() => openAssistant()}
        aria-label="Open Medic AI Triage Assistant"
        className="mt-6 inline-flex items-center gap-3 pl-2.5 pr-5 py-2 rounded-full bg-white hover:bg-indigo-50 border border-indigo-200 shadow-sm hover:shadow-md transition-all cursor-pointer group"
      >
        <img
          src={assets.assistant_icon}
          alt="Medic AI Assistant"
          className="w-10 h-10 rounded-full bg-indigo-50 p-1 group-hover:scale-105 transition-transform"
        />
        <span className="text-sm font-semibold text-indigo-700">
          Start AI Symptom Assessment
        </span>
      </button>

      {/* Specialty Cards Grid */}
      <div className="w-full grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-10">
        {specialityData.map((item) => (
          <Link
            key={item.speciality}
            to={`/doctors/${encodeURIComponent(item.speciality)}`}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group flex flex-col items-center p-5 rounded-2xl bg-white border border-slate-200/80 hover:border-indigo-300 hover:shadow-lg hover:shadow-indigo-100/60 hover:-translate-y-1 transition-all duration-200"
          >
            <img
              src={item.image}
              alt={item.label}
              className="w-16 h-16 sm:w-20 sm:h-20 mb-3 group-hover:scale-105 transition-transform"
            />
            <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700 transition-colors">
              {item.label}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
};

export default SpecialityMenu;
