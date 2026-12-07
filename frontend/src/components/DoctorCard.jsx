import { useContext } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Award } from "lucide-react";
import { AppContext } from "../context/AppContext";

const DoctorCard = ({ doctor }) => {
  const { currencySymbol } = useContext(AppContext);

  if (!doctor) return null;

  return (
    <Link
      to={`/appointment/${doctor._id}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="group bg-white border border-slate-200/80 hover:border-indigo-300 rounded-2xl overflow-hidden shadow-xs hover:shadow-xl hover:shadow-indigo-100/60 hover:-translate-y-1 transition-all duration-200 flex flex-col"
    >
      <div className="relative bg-gradient-to-b from-indigo-50/70 to-slate-50 aspect-[4/3] overflow-hidden">
        <img
          src={doctor.image}
          alt={`${doctor.name} — ${doctor.speciality}`}
          loading="lazy"
          className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
        />
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${
            doctor.available
              ? "bg-emerald-50/95 text-emerald-700 border-emerald-200"
              : "bg-slate-100/95 text-slate-600 border-slate-200"
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              doctor.available ? "bg-emerald-500" : "bg-slate-400"
            }`}
          />
          {doctor.available ? "Available" : "Unavailable"}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
            {doctor.name}
          </h3>
          <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 shrink-0 mt-0.5 transition-colors" />
        </div>

        <p className="text-xs font-medium text-indigo-600 mt-0.5">
          {doctor.speciality}
        </p>

        <div className="mt-auto pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
            <Award className="w-3.5 h-3.5 text-teal-600" />
            {doctor.experience}
          </span>
          <span className="font-bold text-slate-900">
            {currencySymbol}
            {doctor.fees}
            <span className="font-normal text-slate-400"> / visit</span>
          </span>
        </div>
      </div>
    </Link>
  );
};

export default DoctorCard;
