import { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, Phone, ShieldCheck } from "lucide-react";
import { assets } from "../assets/assets";
import Modal from "./Modal";

const Footer = () => {
  const [privacyOpen, setPrivacyOpen] = useState(false);

  const scrollTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 text-sm">
          {/* Brand Description */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" onClick={scrollTop} className="inline-block">
              <img
                src={assets.logo}
                alt="Medic AI"
                className="w-36 max-h-11 object-cover"
              />
            </Link>
            <p className="text-slate-600 leading-relaxed max-w-md">
              Medic AI combines intelligent clinical symptom triage with
              seamless online appointment scheduling—helping patients reach the
              right specialist faster while keeping health management clear and
              accessible.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-slate-600">
              <li>
                <Link
                  to="/"
                  onClick={scrollTop}
                  className="hover:text-indigo-600 transition"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/doctors"
                  onClick={scrollTop}
                  className="hover:text-indigo-600 transition"
                >
                  All Doctors
                </Link>
              </li>
              <li>
                <Link
                  to="/about"
                  onClick={scrollTop}
                  className="hover:text-indigo-600 transition"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  onClick={scrollTop}
                  className="hover:text-indigo-600 transition"
                >
                  Contact
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(true)}
                  className="hover:text-indigo-600 transition cursor-pointer"
                >
                  Privacy Policy
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information — Real User Contact Details Preserved */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Get in Touch
            </h3>
            <ul className="space-y-3 text-slate-600">
              <li>
                <a
                  href="tel:+905439679712"
                  className="inline-flex items-center gap-2.5 hover:text-indigo-600 transition"
                >
                  <Phone className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>+90 (543) 967 97 12</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:arikan950@hotmail.com"
                  className="inline-flex items-center gap-2.5 hover:text-indigo-600 transition"
                >
                  <Mail className="w-4 h-4 text-indigo-600 shrink-0" />
                  <span>arikan950@hotmail.com</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>
            Copyright &copy; {new Date().getFullYear()} Medic AI — All Rights
            Reserved.
          </p>
          <p className="inline-flex items-center gap-1.5 text-slate-500">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>AI guidance is for preliminary triage, not diagnosis.</span>
          </p>
        </div>
      </div>

      {/* Privacy Policy Native Dialog Modal */}
      <Modal
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        title="Privacy Policy"
        subtitle="How Medic AI handles your account and symptom triage data"
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4 text-sm text-slate-600 leading-relaxed">
          <section>
            <h2 className="font-bold text-slate-900 mb-1">
              1. Information We Collect
            </h2>
            <p>
              We collect only the profile details you provide (name, email,
              phone number, date of birth, address, and optional profile photo)
              together with your appointment booking records so clinics can
              coordinate your care.
            </p>
          </section>

          <section>
            <h2 className="font-bold text-slate-900 mb-1">
              2. AI Symptom Triage Processing
            </h2>
            <p>
              Symptom descriptions entered into the Medic AI Triage Assistant
              are processed solely to recommend an appropriate medical
              specialty, urgency level, and visit preparation tips. AI responses
              are preliminary guidance only and do not constitute a clinical
              diagnosis.
            </p>
          </section>

          <section>
            <h2 className="font-bold text-slate-900 mb-1">
              3. Data Security &amp; Session Control
            </h2>
            <p>
              Authentication tokens are signed with expiration windows, passwords
              are hashed using bcrypt, and demo accounts are provided strictly
              for safe evaluation of the platform.
            </p>
          </section>

          <section>
            <h2 className="font-bold text-slate-900 mb-1">4. Contact</h2>
            <p>
              For privacy questions or data removal requests, email us at{" "}
              <a
                href="mailto:arikan950@hotmail.com"
                className="text-indigo-600 font-medium underline"
              >
                arikan950@hotmail.com
              </a>{" "}
              or call +90 (543) 967 97 12.
            </p>
          </section>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={() => setPrivacyOpen(false)}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer transition"
            >
              Close
            </button>
          </div>
        </div>
      </Modal>
    </footer>
  );
};

export default Footer;
