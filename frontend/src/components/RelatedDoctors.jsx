import { useContext, useMemo } from "react";
import { AppContext } from "../context/AppContext";
import DoctorCard from "./DoctorCard";

const RelatedDoctors = ({ docId, speciality }) => {
  const { doctors } = useContext(AppContext);

  const relatedDoctors = useMemo(() => {
    if (!doctors.length || !docId || !speciality) return [];
    const target = speciality.toLowerCase();
    return doctors
      .filter(
        (doc) =>
          doc._id !== docId &&
          String(doc.speciality || "").toLowerCase() === target
      )
      .slice(0, 4);
  }, [doctors, docId, speciality]);

  if (relatedDoctors.length === 0) return null;

  return (
    <section className="mt-16 pt-12 border-t border-slate-200">
      <div className="mb-7">
        <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
          Same Department
        </span>
        <h2 className="text-2xl font-bold text-slate-900 mt-1">
          Related Specialists
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Other verified {speciality} specialists you can consult.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {relatedDoctors.map((doctor) => (
          <DoctorCard key={doctor._id} doctor={doctor} />
        ))}
      </div>
    </section>
  );
};

export default RelatedDoctors;
