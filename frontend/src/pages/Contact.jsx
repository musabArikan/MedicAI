import { useState } from "react";
import { toast } from "react-toastify";
import {
  Briefcase,
  CheckCircle2,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { assets } from "../assets/assets";
import Modal from "../components/Modal";

const OPEN_POSITIONS = [
  {
    id: "fullstack-eng",
    title: "Senior Full-Stack Engineer (HealthTech)",
    location: "Istanbul / Hybrid",
    type: "Full-Time",
    summary:
      "Build scalable patient portals, real-time appointment engines, and AI triage integrations using React, Node.js, and MongoDB.",
  },
  {
    id: "clinical-ai-designer",
    title: "Clinical AI Product Designer",
    location: "Remote / Europe",
    type: "Full-Time",
    summary:
      "Design accessible, high-trust clinical triage workflows, patient dashboards, and mobile-first healthcare experiences.",
  },
  {
    id: "clinic-ops",
    title: "Healthcare Operations & Onboarding Specialist",
    location: "Istanbul, Turkey",
    type: "Full-Time",
    summary:
      "Partner with clinics and specialists to streamline scheduling standards, quality assurance, and patient support.",
  },
];

const Contact = () => {
  const [careersOpen, setCareersOpen] = useState(false);
  const [appliedIds, setAppliedIds] = useState([]);

  const handleDemoApply = (job) => {
    if (!appliedIds.includes(job.id)) {
      setAppliedIds((prev) => [...prev, job.id]);
    }
    toast.success(
      `Demo application submitted for "${job.title}". Our team will reach out via arikan950@hotmail.com.`
    );
  };

  return (
    <div className="py-10 space-y-12">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          Contact Us
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
          We&apos;re Here to Help
        </h1>
        <p className="text-sm text-slate-500 mt-2">
          Have a question about Medic AI, clinic partnerships, or careers? Reach
          our team directly.
        </p>
      </div>

      <div className="max-w-5xl mx-auto bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5">
          <img
            src={assets.contact_image}
            alt="Medic AI medical team ready to assist patients"
            className="w-full rounded-2xl object-cover shadow-sm"
          />
        </div>

        <div className="md:col-span-7 space-y-6">
          <div className="space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Our Office</h2>
            <p className="flex items-start gap-2.5 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <span>
                Adnan Kahveci Neighborhood <br />
                Beylikduzu/Istanbul/Turkey
              </span>
            </p>
            <div className="space-y-2 text-sm text-slate-600">
              <p>
                <a
                  href="tel:+905439679712"
                  className="inline-flex items-center gap-2.5 hover:text-indigo-600 transition"
                >
                  <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Tel: +90 (543) 967 97 12</span>
                </a>
              </p>
              <p>
                <a
                  href="mailto:arikan950@hotmail.com"
                  className="inline-flex items-center gap-2.5 hover:text-indigo-600 transition"
                >
                  <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>Email: arikan950@hotmail.com</span>
                </a>
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Briefcase className="w-5 h-5 text-teal-600" />
              <span>Careers at Medic AI</span>
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Learn more about our engineering, clinical design, and healthcare
              operations teams.
            </p>
            <button
              type="button"
              onClick={() => setCareersOpen(true)}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
            >
              <span>Explore Jobs</span>
            </button>
          </div>
        </div>
      </div>

      {/* Careers / Open Positions Native Dialog Modal */}
      <Modal
        open={careersOpen}
        onClose={() => setCareersOpen(false)}
        title="Open Positions at Medic AI"
        subtitle="Join our mission to make clinical triage faster and more accessible"
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          {OPEN_POSITIONS.map((job) => {
            const hasApplied = appliedIds.includes(job.id);
            return (
              <div
                key={job.id}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">
                      {job.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {job.location} • {job.type}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={hasApplied}
                    onClick={() => handleDemoApply(job)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                      hasApplied
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                        : "bg-indigo-600 hover:bg-indigo-700 text-white"
                    }`}
                  >
                    {hasApplied ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Applied</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Quick Apply (Demo)</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {job.summary}
                </p>
              </div>
            );
          })}
        </div>
      </Modal>
    </div>
  );
};

export default Contact;
