import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  Camera,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { AppContext } from "../context/AppContext";
import apiClient, { getApiErrorMessage } from "../api/client";

const toFormState = (user) => ({
  name: user?.name || "",
  phone: user?.phone || "",
  line1: user?.address?.line1 || user?.address?.line || "",
  line2: user?.address?.line2 || "",
  gender: user?.gender || "Not Selected",
  dob: user?.dob && user.dob !== "Not Selected" ? user.dob : "",
});

const MyProfile = () => {
  const navigate = useNavigate();
  const {
    userData,
    setUserData,
    token,
    isDemo,
    authLoading,
    loadUserProfileData,
    loginWithDemo,
  } = useContext(AppContext);

  const [isEdit, setIsEdit] = useState(false);
  const [formState, setFormState] = useState(() => toFormState(userData));
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [saving, setSaving] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);

  // Sync local form state when userData updates while not editing
  useEffect(() => {
    if (userData && !isEdit) {
      setFormState(toFormState(userData));
    }
  }, [userData, isEdit]);

  // Properly create and revoke Blob URL to prevent memory leaks
  useEffect(() => {
    if (!imageFile) {
      setPreviewUrl(null);
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [imageFile]);

  const handleStartEdit = () => {
    setFormState(toFormState(userData));
    setImageFile(null);
    setIsEdit(true);
  };

  const handleCancelEdit = () => {
    setFormState(toFormState(userData));
    setImageFile(null);
    setIsEdit(false);
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    if (saving) return;

    if (!formState.name.trim() || !formState.phone.trim()) {
      toast.warn("Please fill in both your full name and phone number.");
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", formState.name.trim());
      formData.append("phone", formState.phone.trim());
      formData.append(
        "address",
        JSON.stringify({
          line1: formState.line1.trim(),
          line2: formState.line2.trim(),
        })
      );
      formData.append("gender", formState.gender || "Not Selected");
      formData.append("dob", formState.dob || "Not Selected");

      if (imageFile) {
        formData.append("image", imageFile);
      }

      const { data } = await apiClient.post(
        "/api/user/update-profile",
        formData
      );

      if (data.success) {
        toast.success(data.message || "Profile updated successfully!");
        if (data.userData) {
          setUserData(data.userData);
        } else {
          await loadUserProfileData();
        }
        setImageFile(null);
        setIsEdit(false);
      } else {
        toast.error(data.message || "Failed to update profile.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not update your profile."));
    } finally {
      setSaving(false);
    }
  };

  const handleDemoSignIn = async () => {
    if (demoLoading) return;
    setDemoLoading(true);
    await loginWithDemo({ silent: false });
    setDemoLoading(false);
  };

  if (authLoading) {
    return (
      <div className="py-10 max-w-2xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 animate-pulse space-y-6">
          <div className="w-28 h-28 rounded-full bg-slate-200 mx-auto" />
          <div className="h-6 w-48 bg-slate-200 rounded mx-auto" />
          <div className="h-32 bg-slate-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!token || !userData) {
    return (
      <div className="py-16">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <User className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Sign in to view your profile
          </h1>
          <p className="text-sm text-slate-500">
            Update your personal details, contact info, and profile picture.
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={handleDemoSignIn}
              disabled={demoLoading}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
            >
              {demoLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Demo Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 max-w-2xl mx-auto">
      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-slate-200/80 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">My Profile</h1>
              {isDemo && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-bold uppercase bg-teal-50 text-teal-700 border border-teal-200">
                  Demo Account
                </span>
              )}
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              Keep your contact and health details up to date for faster visits.
            </p>
          </div>

          {!isEdit && (
            <button
              type="button"
              onClick={handleStartEdit}
              className="px-4 py-2 rounded-xl border border-indigo-200 text-indigo-700 hover:bg-indigo-600 hover:text-white text-sm font-semibold transition cursor-pointer shrink-0"
            >
              Edit Profile
            </button>
          )}
        </div>

        {/* Avatar & Name */}
        <div className="flex flex-col items-center gap-3">
          {isEdit ? (
            <label
              htmlFor="profile-avatar-upload"
              className="relative cursor-pointer group"
            >
              <img
                src={previewUrl || userData.image}
                alt={formState.name || "Profile preview"}
                className="w-28 h-28 rounded-full object-cover border-2 border-indigo-500 shadow-sm group-hover:opacity-80 transition"
              />
              <span className="absolute bottom-0 right-0 p-2 rounded-full bg-indigo-600 text-white shadow-md">
                <Camera className="w-4 h-4" />
              </span>
              <input
                id="profile-avatar-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>
          ) : (
            <img
              src={userData.image}
              alt={userData.name || "Patient avatar"}
              className="w-28 h-28 rounded-full object-cover border-2 border-indigo-200 shadow-sm"
            />
          )}

          {isEdit ? (
            <div className="w-full max-w-xs">
              <label htmlFor="profile-name" className="sr-only">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                autoComplete="name"
                required
                value={formState.name}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, name: e.target.value }))
                }
                placeholder="Your Full Name"
                className="w-full text-center text-lg font-bold bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          ) : (
            <h2 className="text-xl font-bold text-slate-900">
              {userData.name}
            </h2>
          )}
        </div>

        {/* Contact Information */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Contact Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-y-3 gap-x-4 text-sm items-center">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
              <Mail className="w-4 h-4 text-slate-400" />
              Email
            </span>
            <span className="text-slate-800 break-all">{userData.email}</span>

            <label
              htmlFor="profile-phone"
              className="inline-flex items-center gap-1.5 font-semibold text-slate-600"
            >
              <Phone className="w-4 h-4 text-slate-400" />
              Phone
            </label>
            {isEdit ? (
              <input
                id="profile-phone"
                type="tel"
                autoComplete="tel"
                required
                value={formState.phone}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, phone: e.target.value }))
                }
                placeholder="+90 555 000 00 00"
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            ) : (
              <span className="text-slate-800">{userData.phone}</span>
            )}

            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 self-start sm:pt-2">
              <MapPin className="w-4 h-4 text-slate-400" />
              Address
            </span>
            {isEdit ? (
              <div className="space-y-2">
                <input
                  type="text"
                  autoComplete="address-line1"
                  value={formState.line1}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, line1: e.target.value }))
                  }
                  placeholder="Address Line 1"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
                <input
                  type="text"
                  autoComplete="address-line2"
                  value={formState.line2}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, line2: e.target.value }))
                  }
                  placeholder="City / District"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>
            ) : (
              <span className="text-slate-600">
                {userData.address?.line1 || userData.address?.line2 ? (
                  <>
                    {userData.address?.line1}
                    {userData.address?.line1 && userData.address?.line2 && (
                      <br />
                    )}
                    {userData.address?.line2}
                  </>
                ) : (
                  <span className="text-slate-400">Not Provided</span>
                )}
              </span>
            )}
          </div>
        </div>

        {/* Basic Information */}
        <div className="rounded-2xl bg-slate-50 border border-slate-200/70 p-5 space-y-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-600">
            Basic Information
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-y-3 gap-x-4 text-sm items-center">
            <label
              htmlFor="profile-gender"
              className="font-semibold text-slate-600"
            >
              Gender
            </label>
            {isEdit ? (
              <select
                id="profile-gender"
                value={formState.gender}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, gender: e.target.value }))
                }
                className="w-full max-w-[200px] bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="Not Selected">Not Selected</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            ) : (
              <span className="text-slate-700">
                {userData.gender || "Not Selected"}
              </span>
            )}

            <label
              htmlFor="profile-dob"
              className="font-semibold text-slate-600"
            >
              Birthday
            </label>
            {isEdit ? (
              <input
                id="profile-dob"
                type="date"
                value={formState.dob}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, dob: e.target.value }))
                }
                className="w-full max-w-[200px] bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              />
            ) : (
              <span className="text-slate-700">
                {userData.dob || "Not Selected"}
              </span>
            )}
          </div>
        </div>

        {/* Edit Mode Actions */}
        {isEdit && (
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleCancelEdit}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold transition cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
              <span>Cancel</span>
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition cursor-pointer disabled:cursor-not-allowed"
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
      </form>
    </div>
  );
};

export default MyProfile;
