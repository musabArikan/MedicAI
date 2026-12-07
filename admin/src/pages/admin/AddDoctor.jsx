import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Loader2, Upload, UserPlus } from "lucide-react";
import { assets } from "../../assets/assets";
import apiClient, { getApiErrorMessage } from "../../api/client";

const SPECIALTIES = [
  "General physician",
  "Gynecologist",
  "Dermatologist",
  "Pediatricians",
  "Neurologist",
  "Gastroenterologist",
];

const EXPERIENCE_OPTIONS = [
  "1 Year",
  "2 Years",
  "3 Years",
  "4 Years",
  "5 Years",
  "6 Years",
  "7 Years",
  "8 Years",
  "9 Years",
  "10 Years",
  "10+ Years",
];

const AddDoctor = () => {
  const [docImg, setDocImg] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [experience, setExperience] = useState("1 Year");
  const [fees, setFees] = useState("");
  const [about, setAbout] = useState("");
  const [speciality, setSpeciality] = useState("General physician");
  const [degree, setDegree] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Prevent URL.createObjectURL memory leak
  useEffect(() => {
    if (!docImg) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(docImg);
    setPreviewUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [docImg]);

  const onSubmitHandler = async (event) => {
    event.preventDefault();
    if (submitting) return;

    if (!docImg) {
      toast.error("Please upload a doctor profile photo.");
      return;
    }

    if (password.length < 8) {
      toast.error("Password must be at least 8 characters long.");
      return;
    }

    const numericFees = Number(fees);
    if (!Number.isFinite(numericFees) || numericFees <= 0) {
      toast.error("Consultation fee must be a valid positive number.");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("image", docImg);
      formData.append("name", name.trim());
      formData.append("email", email.trim());
      formData.append("password", password);
      formData.append("experience", experience);
      formData.append("fees", String(numericFees));
      formData.append("about", about.trim());
      formData.append("speciality", speciality);
      formData.append("degree", degree.trim());
      formData.append(
        "address",
        JSON.stringify({ line1: address1.trim(), line2: address2.trim() })
      );

      const { data } = await apiClient.post("/api/admin/add-doctor", formData);

      if (data.success) {
        toast.success(data.message || "Doctor added successfully!");
        setDocImg(null);
        setName("");
        setEmail("");
        setPassword("");
        setFees("");
        setAbout("");
        setDegree("");
        setAddress1("");
        setAddress2("");
        setExperience("1 Year");
        setSpeciality("General physician");
      } else {
        toast.error(data.message || "Could not add doctor.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(getApiErrorMessage(error, "Failed to add doctor."));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={onSubmitHandler}
      className="max-w-4xl space-y-5 animate-fade-in"
    >
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Add New Doctor
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Register a specialist to make them discoverable by patients and AI
          triage.
        </p>
      </div>

      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">
        {/* Image Uploader */}
        <div className="flex items-center gap-4">
          <label
            htmlFor="doc-img"
            className="relative cursor-pointer group shrink-0"
          >
            <img
              className="w-20 h-20 rounded-2xl object-cover bg-slate-100 border border-slate-200 group-hover:opacity-80 transition"
              src={previewUrl || assets.upload_area}
              alt="Doctor portrait preview"
            />
            <span className="absolute -bottom-1.5 -right-1.5 p-1.5 rounded-full bg-indigo-600 text-white shadow">
              <Upload className="w-3.5 h-3.5" />
            </span>
          </label>
          <input
            type="file"
            id="doc-img"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(e) => setDocImg(e.target.files?.[0] || null)}
          />
          <div>
            <p className="text-sm font-bold text-slate-900">
              Upload Doctor Portrait
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              JPEG, PNG, or WebP up to 5 MB.
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-sm text-slate-700">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="doc-name"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Doctor Name
              </label>
              <input
                id="doc-name"
                type="text"
                required
                placeholder="Dr. Jane Smith"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="doc-email"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Doctor Email
              </label>
              <input
                id="doc-email"
                type="email"
                required
                placeholder="doctor@medicai.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="doc-password"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Account Password
              </label>
              <input
                id="doc-password"
                type="password"
                required
                minLength={8}
                placeholder="Min. 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="doc-experience"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  Experience
                </label>
                <select
                  id="doc-experience"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                >
                  {EXPERIENCE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="doc-fees"
                  className="block text-xs font-semibold text-slate-600 mb-1.5"
                >
                  Consultation Fee ($)
                </label>
                <input
                  id="doc-fees"
                  type="number"
                  min="1"
                  step="1"
                  required
                  placeholder="60"
                  value={fees}
                  onChange={(e) => setFees(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label
                htmlFor="doc-speciality"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Speciality
              </label>
              <select
                id="doc-speciality"
                value={speciality}
                onChange={(e) => setSpeciality(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
              >
                {SPECIALTIES.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="doc-degree"
                className="block text-xs font-semibold text-slate-600 mb-1.5"
              >
                Education / Degree
              </label>
              <input
                id="doc-degree"
                type="text"
                required
                placeholder="MD, Internal Medicine"
                value={degree}
                onChange={(e) => setDegree(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2.5">
              <label
                htmlFor="doc-addr1"
                className="block text-xs font-semibold text-slate-600"
              >
                Clinic Address
              </label>
              <input
                id="doc-addr1"
                type="text"
                required
                placeholder="Address Line 1 (Clinic / Building)"
                value={address1}
                onChange={(e) => setAddress1(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
              <input
                id="doc-addr2"
                type="text"
                required
                placeholder="Address Line 2 (District, City)"
                value={address2}
                onChange={(e) => setAddress2(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="doc-about"
            className="block text-xs font-semibold text-slate-600 mb-1.5"
          >
            About Doctor
          </label>
          <textarea
            id="doc-about"
            rows={4}
            required
            placeholder="Write a concise clinical biography describing specialization and patient care approach..."
            value={about}
            onChange={(e) => setAbout(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none text-sm"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Adding Doctor...</span>
              </>
            ) : (
              <>
                <UserPlus className="w-4 h-4" />
                <span>Add Doctor</span>
              </>
            )}
          </button>
        </div>
      </div>
    </form>
  );
};

export default AddDoctor;
