import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, ArrowRight, RefreshCw } from "lucide-react";
import { AppContext } from "../context/AppContext";
import DoctorCard from "./DoctorCard";
import { DoctorCardSkeleton } from "./Skeletons";

const TopDoctors = () => {
  const navigate = useNavigate();
  const { doctors, doctorsLoading, doctorsError, getDoctorsData } =
    useContext(AppContext);

  return (
    <section className="py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
            Trusted Care Network
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mt-1">
            Top Specialists to Book
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            Browse verified doctors across specialties and reserve a time slot
            online.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            navigate("/doctors");
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer shrink-0"
        >
          <span>View All Doctors</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {doctorsLoading ? (
        <DoctorCardSkeleton count={8} />
      ) : doctorsError ? (
        <div className="rounded-2xl border border-rose-200 bg-white p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-slate-900">{doctorsError}</p>
          <button
            type="button"
            onClick={getDoctorsData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      ) : doctors.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
          <p className="text-sm font-medium text-slate-600">
            No specialists are listed right now. Please check back shortly.
          </p>
        </div>
      ) : (
        <>
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {doctors.slice(0, 8).map((doctor) => (
              <DoctorCard key={doctor._id} doctor={doctor} />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => {
                navigate("/doctors");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-800 hover:text-indigo-700 text-sm font-semibold shadow-xs transition cursor-pointer"
            >
              <span>Explore All Specialists</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </>
      )}
    </section>
  );
};

export default TopDoctors;
