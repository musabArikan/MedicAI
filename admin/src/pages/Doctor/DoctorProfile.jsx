import { useContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  BadgeCheck,
  Loader2,
  MapPin,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { DoctorContext } from "../../context/DoctorContext";
import { AppContext } from "../../context/AppContext";
import apiClient, { getApiErrorMessage } from "../../api/client";

const toLocalForm = (profile) => ({
  fees: profile?.fees ?? "",
  line1: profile?.address?.line1 || profile?.address?.line || "",
  line2: profile?.address?.line2 || "",
  available: Boolean(profile?.available),
});

const DoctorProfile = () => {
  const {
    dToken,
    getProfileData,
    profileData,
    profileLoading,
    setProfileData,
  } = useContext(DoctorContext);
  const { currency } = useContext(AppContext);

  const [isEdit, setIsEdit] = useState(false);
  const [formState, setFormState] = useState(() => toLocalForm(profileData));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (dToken) {
      getProfileData();
    }
  }, [dToken, getProfileData]);

  useEffect(() => {
    if (profileData && !isEdit) {
      setFormState(toLocalForm(profileData));
    }
  }, [profileData, isEdit]);

  const handleStartEdit = () => {
    setFormState(toLocalForm(profileData));
    setIsEdit(true);
  };

  const handleCancelEdit = () => {
    setFormState(toLocalForm(profileData));
    setIsEdit(false);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (saving) return;

    const numericFees = Number(formState.fees);
    if (!Number.isFinite(numericFees) || numericFees <= 0) {
      toast.error("Appointment fee must be a valid positive number.");
      return;
    }

    setSaving(true);
    try {
      const updateData = {
        fees: numericFees,
        address: {
          line1: formState.line1.trim(),
          line2: formState.line2.trim(),
        },
        available: Boolean(formState.available),
      };

      const { data } = await apiClient.post(
        "/api/doctor/update-profile",
        updateData
      );

      if (data.success) {
        toast.success(data.message || "Profile updated!");
        if (data.profileData) {
          setProfileData(data.profileData);
        } else {
          await getProfileData();
        }
        setIsEdit(false);
      } else {
        toast.error(data.message || "Could not update profile.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(getApiErrorMessage(error, "Failed to update profile."));
      }
    } finally {
      setSaving(false);
    }
  };

  if (profileLoading && !profileData) {
    return (
      <div className="max-w-4xl bg-white border border-slate-200 rounded-2xl p-8 animate-pulse flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-64 h-64 rounded-2xl bg-slate-200" />
        <div className="flex-1 space-y-4">
          <div className="h-7 w-56 bg-slate-200 rounded" />
          <div className="h-4 w-40 bg-slate-100 rounded" />
          <div className="h-20 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!profileData) {
    return (
      <div className="max-w-4xl bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
        <p className="text-sm text-slate-600">Could not load doctor profile.</p>
        <button
          type="button"
          onClick={getProfileData}
          className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Doctor Profile
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Update your consultation fee, clinic location, and live booking
          status.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200/80 rounded-2xl shadow-xs p-6 sm:p-8 flex flex-col md:flex-row gap-6"
      >
        <div className="w-full md:w-64 shrink-0">
          <img
            className="w-full aspect-square md:aspect-[4/5] object-cover object-top rounded-2xl bg-indigo-50 border border-slate-200"
            src={profileData.image}
            alt={profileData.name}
          />
        </div>

        <div className="flex-1 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-900">
                <span>{profileData.name}</span>
                <BadgeCheck className="w-5 h-5 text-teal-600" />
              </h2>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-sm text-slate-600">
                <span className="font-semibold text-indigo-600">
                  {profileData.speciality}
                </span>
                <span className="text-slate-300">•</span>
                <span>{profileData.degree}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                  {profileData.experience}
                </span>
              </div>
            </div>

            {!isEdit && (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white text-xs font-bold transition cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
            )}
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">
              About
            </p>
            <p className="text-sm text-slate-600 max-w-[700px] leading-relaxed">
              {profileData.about}
            </p>
          </div>

          <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-4 space-y-4 text-sm">
            {/* Fee */}
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="doctor-fee-input"
                className="font-semibold text-slate-700 w-36"
              >
                Appointment Fee:
              </label>
              {isEdit ? (
                <div className="inline-flex items-center gap-1.5">
                  <span className="font-bold text-slate-600">{currency}</span>
                  <input
                    id="doctor-fee-input"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={formState.fees}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        fees: e.target.value,
                      }))
                    }
                    className="w-28 px-3 py-1.5 rounded-xl border border-indigo-300 bg-white text-slate-900 font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              ) : (
                <span className="font-bold text-slate-900">
                  {currency}
                  {profileData.fees}
                </span>
              )}
            </div>

            {/* Address */}
            <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-3">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 w-36 sm:pt-1.5">
                <MapPin className="w-4 h-4 text-slate-400" />
                <span>Address:</span>
              </span>
              {isEdit ? (
                <div className="flex-1 space-y-2 max-w-sm">
                  <input
                    type="text"
                    value={formState.line1}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        line1: e.target.value,
                      }))
                    }
                    placeholder="Address Line 1"
                    className="w-full px-3 py-1.5 rounded-xl border border-indigo-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                  <input
                    type="text"
                    value={formState.line2}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        line2: e.target.value,
                      }))
                    }
                    placeholder="Address Line 2"
                    className="w-full px-3 py-1.5 rounded-xl border border-indigo-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  />
                </div>
              ) : (
                <div className="text-slate-600">
                  <p>{profileData.address?.line1 || profileData.address?.line}</p>
                  <p>{profileData.address?.line2}</p>
                </div>
              )}
            </div>

            {/* Availability Toggle */}
            <div className="flex items-center gap-3 pt-1">
              <input
                id="doctor-available-toggle"
                type="checkbox"
                disabled={!isEdit}
                checked={
                  isEdit ? formState.available : Boolean(profileData.available)
                }
                onChange={(e) =>
                  setFormState((prev) => ({
                    ...prev,
                    available: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-teal-600 rounded cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
              />
              <label
                htmlFor="doctor-available-toggle"
                className={`text-sm font-semibold ${
                  isEdit ? "text-slate-800 cursor-pointer" : "text-slate-600"
                }`}
              >
                Available for new online appointments
              </label>
            </div>
          </div>

          {isEdit && (
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleCancelEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white text-sm font-bold shadow-xs transition cursor-pointer"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default DoctorProfile;
