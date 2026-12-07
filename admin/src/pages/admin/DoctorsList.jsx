import { useContext, useEffect, useMemo, useState } from "react";
import { Loader2, Search, Stethoscope } from "lucide-react";
import { AdminContext } from "../../context/AdminContext";
import { AppContext } from "../../context/AppContext";

const SPECIALTIES = [
  "All",
  "General physician",
  "Gynecologist",
  "Dermatologist",
  "Pediatricians",
  "Neurologist",
  "Gastroenterologist",
];

const DoctorsList = () => {
  const {
    doctors,
    doctorsLoading,
    togglingDocId,
    getAllDoctors,
    aToken,
    changeAvailability,
  } = useContext(AdminContext);
  const { currency } = useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState("");
  const [specialtyFilter, setSpecialtyFilter] = useState("All");

  useEffect(() => {
    if (aToken) {
      getAllDoctors();
    }
  }, [aToken, getAllDoctors]);

  const filteredDoctors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return doctors.filter((doc) => {
      if (specialtyFilter !== "All" && doc.speciality !== specialtyFilter) {
        return false;
      }
      if (q) {
        const hay = [doc.name, doc.speciality, doc.degree, doc.email]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [doctors, searchQuery, specialtyFilter]);

  return (
    <div className="max-w-7xl space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Doctors Directory
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage registered clinicians and toggle live booking availability.
        </p>
      </div>

      {/* Search & Specialty Filter */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="admin-doc-search" className="sr-only">
            Search doctors
          </label>
          <input
            id="admin-doc-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, specialty, or degree..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SPECIALTIES.map((spec) => {
            const active = specialtyFilter === spec;
            return (
              <button
                key={spec}
                type="button"
                onClick={() => setSpecialtyFilter(spec)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {spec}
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid / Skeleton / Empty State */}
      {doctorsLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 animate-pulse">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-72 bg-white border border-slate-200 rounded-2xl"
            />
          ))}
        </div>
      ) : filteredDoctors.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">
            No doctors found
          </h2>
          <p className="text-sm text-slate-500">
            Adjust your search or specialty filter to view clinicians.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredDoctors.map((item) => {
            const isToggling = togglingDocId === item._id;
            return (
              <div
                key={item._id}
                className="bg-white border border-slate-200/80 hover:border-indigo-300 rounded-2xl overflow-hidden shadow-xs transition flex flex-col"
              >
                <div className="aspect-[4/3] bg-indigo-50/60 overflow-hidden">
                  <img
                    className="w-full h-full object-cover object-top"
                    src={item.image}
                    alt={`${item.name} — ${item.speciality}`}
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs font-semibold text-indigo-600 mt-0.5">
                      {item.speciality}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {item.degree} • {item.experience} •{" "}
                      <strong className="text-slate-700">
                        {currency}
                        {item.fees}
                      </strong>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                    <label
                      htmlFor={`avail-${item._id}`}
                      className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer select-none"
                    >
                      <input
                        id={`avail-${item._id}`}
                        type="checkbox"
                        checked={Boolean(item.available)}
                        disabled={Boolean(togglingDocId)}
                        onChange={() => changeAvailability(item._id)}
                        className="w-4 h-4 accent-indigo-600 rounded cursor-pointer disabled:opacity-50"
                      />
                      <span
                        className={
                          item.available ? "text-emerald-700" : "text-rose-600"
                        }
                      >
                        {item.available ? "Available" : "Unavailable"}
                      </span>
                    </label>
                    {isToggling && (
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-600" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default DoctorsList;
