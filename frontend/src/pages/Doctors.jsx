import { useContext, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  AlertCircle,
  Filter,
  RefreshCw,
  RotateCcw,
  Search,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { AppContext } from "../context/AppContext";
import { useAssistant } from "../context/AssistantContext";
import { specialityData } from "../assets/assets";
import DoctorCard from "../components/DoctorCard";
import { DoctorCardSkeleton } from "../components/Skeletons";

const normalizeSpecialtyParam = (raw) => {
  if (!raw) return "";
  try {
    return decodeURIComponent(raw).replace(/_/g, " ").trim();
  } catch {
    return String(raw).replace(/_/g, " ").trim();
  }
};

const Doctors = () => {
  const { specialty: rawSpecialty } = useParams();
  const navigate = useNavigate();
  const { doctors, doctorsLoading, doctorsError, getDoctorsData } =
    useContext(AppContext);
  const { openAssistant } = useAssistant();

  const [searchQuery, setSearchQuery] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const activeSpecialty = useMemo(
    () => normalizeSpecialtyParam(rawSpecialty),
    [rawSpecialty]
  );

  const filteredDoctors = useMemo(() => {
    const targetSpecialty = activeSpecialty.toLowerCase();
    const query = searchQuery.trim().toLowerCase();

    return doctors.filter((doc) => {
      if (targetSpecialty) {
        const docSpec = String(doc.speciality || "")
          .replace(/_/g, " ")
          .trim()
          .toLowerCase();
        if (docSpec !== targetSpecialty) return false;
      }

      if (availableOnly && !doc.available) {
        return false;
      }

      if (query) {
        const haystack = [doc.name, doc.speciality, doc.degree]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }

      return true;
    });
  }, [doctors, activeSpecialty, availableOnly, searchQuery]);

  const handleSpecialtyClick = (spec) => {
    if (activeSpecialty.toLowerCase() === spec.toLowerCase()) {
      navigate("/doctors");
    } else {
      navigate(`/doctors/${encodeURIComponent(spec)}`);
    }
    setShowMobileFilters(false);
  };

  const resetAllFilters = () => {
    setSearchQuery("");
    setAvailableOnly(false);
    navigate("/doctors");
  };

  return (
    <div className="py-8 space-y-6">
      {/* Page Header & Search Controls */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {activeSpecialty || "All Specialists"}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Browse verified specialists by department, availability, or name.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openAssistant()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-sm font-semibold transition cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Not sure? Ask AI Triage</span>
          </button>
        </div>

        {/* Search + Available Only Toggle */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <label htmlFor="doctor-search" className="sr-only">
              Search doctors by name or specialty
            </label>
            <input
              id="doctor-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by doctor name, specialty, or degree..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition"
            />
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3">
            <label className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={availableOnly}
                onChange={(e) => setAvailableOnly(e.target.checked)}
                className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
              />
              <span className="text-sm font-medium text-slate-700 whitespace-nowrap">
                Available Only
              </span>
            </label>

            <button
              type="button"
              onClick={() => setShowMobileFilters((prev) => !prev)}
              className={`sm:hidden inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-sm font-semibold transition cursor-pointer ${
                showMobileFilters
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>Specialties</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Specialty Sidebar + Results Grid */}
      <div className="flex flex-col sm:flex-row items-start gap-6">
        <aside
          aria-label="Specialty filters"
          className={`w-full sm:w-60 shrink-0 space-y-2 ${
            showMobileFilters ? "block" : "hidden sm:block"
          }`}
        >
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 pb-1">
            Departments
          </p>
          <button
            type="button"
            onClick={() => {
              navigate("/doctors");
              setShowMobileFilters(false);
            }}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
              !activeSpecialty
                ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
            }`}
          >
            All Specialties
          </button>

          {specialityData.map((item) => {
            const isActive =
              activeSpecialty.toLowerCase() === item.speciality.toLowerCase();
            return (
              <button
                key={item.speciality}
                type="button"
                onClick={() => handleSpecialtyClick(item.speciality)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                    : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Doctor Grid / States */}
        <div className="flex-1 w-full">
          {doctorsLoading ? (
            <DoctorCardSkeleton count={6} />
          ) : doctorsError ? (
            <div className="bg-white border border-rose-200 rounded-2xl p-10 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h2 className="text-base font-bold text-slate-900">
                Could not load specialists
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                {doctorsError}
              </p>
              <button
                type="button"
                onClick={getDoctorsData}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Retry</span>
              </button>
            </div>
          ) : filteredDoctors.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                <Stethoscope className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  No matching specialists found
                </h2>
                <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                  Try clearing your search query, toggling off availability
                  filtering, or browsing all departments.
                </p>
              </div>
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <>
              <p className="text-xs font-medium text-slate-500 mb-4">
                Showing{" "}
                <span className="font-bold text-slate-900">
                  {filteredDoctors.length}
                </span>{" "}
                {filteredDoctors.length === 1 ? "specialist" : "specialists"}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredDoctors.map((doctor) => (
                  <DoctorCard key={doctor._id} doctor={doctor} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Doctors;
