import { Clock, ShieldCheck, Sparkles } from "lucide-react";
import { assets } from "../assets/assets";

const VALUE_PILLARS = [
  {
    icon: Clock,
    title: "Efficiency",
    description:
      "Streamlined appointment scheduling and instant symptom pre-triage built to fit seamlessly into your daily schedule.",
  },
  {
    icon: ShieldCheck,
    title: "Convenience",
    description:
      "Direct access to a curated network of verified healthcare specialists with transparent fees and real-time slot availability.",
  },
  {
    icon: Sparkles,
    title: "Personalization",
    description:
      "Tailored clinical routing, bilingual TR/EN guidance, and visit preparation tips designed around your specific symptoms.",
  },
];

const About = () => {
  return (
    <div className="py-10 space-y-16">
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
          About Medic AI
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
          Reimagining How Patients Reach the Right Specialist
        </h1>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-5">
          <img
            className="w-full rounded-2xl object-cover shadow-sm"
            src={assets.about_image}
            alt="Medic AI physicians collaborating on digital patient care"
          />
        </div>

        <div className="md:col-span-7 space-y-5 text-sm text-slate-600 leading-relaxed">
          <p>
            Welcome to{" "}
            <strong className="text-slate-900">Medic AI</strong>, your trusted
            digital partner for navigating healthcare quickly and confidently.
            We understand how overwhelming it can be to identify the right
            medical department and secure a timely appointment.
          </p>
          <p>
            By combining structured AI clinical triage with real-time specialist
            calendars, Medic AI bridges the gap between first symptoms and
            confirmed care—whether you are booking your first check-up or
            coordinating ongoing visits.
          </p>
          <div className="pt-2">
            <h2 className="text-base font-bold text-slate-900 mb-1.5">
              Our Vision
            </h2>
            <p>
              Our vision is to build a frictionless, trustworthy healthcare
              journey for every patient—empowering informed decisions, safety-first
              urgency routing, and effortless clinic coordination.
            </p>
          </div>
        </div>
      </div>

      <section className="space-y-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-600">
            Our Standard
          </span>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            Why Choose Medic AI
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VALUE_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="bg-white border border-slate-200/80 rounded-2xl p-7 space-y-3 shadow-xs"
              >
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-bold text-slate-900">
                  {pillar.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default About;
