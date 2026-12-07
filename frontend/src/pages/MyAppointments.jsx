import { useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertTriangle,
  Calendar,
  CalendarX2,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  Receipt,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { AppContext } from "../context/AppContext";
import apiClient, { getApiErrorMessage } from "../api/client";
import Modal from "../components/Modal";
import { AppointmentRowSkeleton } from "../components/Skeletons";

const MONTHS = [
  "",
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const formatSlotDate = (slotDate) => {
  if (!slotDate || typeof slotDate !== "string") return "—";
  const parts = slotDate.split("_");
  if (parts.length !== 3) return slotDate;
  return `${parts[0]} ${MONTHS[Number(parts[1])] || parts[1]} ${parts[2]}`;
};

const isPaid = (item) => item.payment === true || item.payment === "true";

const MyAppointments = () => {
  const navigate = useNavigate();
  const {
    token,
    userData,
    authLoading,
    currencySymbol,
    getDoctorsData,
    loginWithDemo,
  } = useContext(AppContext);

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [demoLoading, setDemoLoading] = useState(false);

  // Payment modal state
  const [payTarget, setPayTarget] = useState(null);
  const [paying, setPaying] = useState(false);
  const [cardHolder, setCardHolder] = useState("Demo Patient");
  const [cardNumber, setCardNumber] = useState("4242 4242 4242 4242");
  const [cardExpiry, setCardExpiry] = useState("12/28");
  const [cardCvc, setCardCvc] = useState("424");

  // Cancel confirmation modal state
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const { data } = await apiClient.get("/api/user/appointments");
      if (data.success && Array.isArray(data.appointments)) {
        setAppointments(data.appointments);
      } else {
        toast.error(data.message || "Failed to load appointments.");
      }
    } catch (error) {
      if (error?.response?.status !== 401) {
        toast.error(
          getApiErrorMessage(error, "Could not fetch your appointments.")
        );
      }
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (token) {
      fetchAppointments();
    } else {
      setAppointments([]);
    }
  }, [token, fetchAppointments]);

  useEffect(() => {
    if (userData?.name) {
      setCardHolder(userData.name);
    }
  }, [userData?.name]);

  const counts = useMemo(() => {
    let upcoming = 0;
    let completed = 0;
    let cancelled = 0;
    for (const item of appointments) {
      if (item.cancelled) cancelled += 1;
      else if (item.isCompleted) completed += 1;
      else upcoming += 1;
    }
    return {
      all: appointments.length,
      upcoming,
      completed,
      cancelled,
    };
  }, [appointments]);

  const filteredAppointments = useMemo(() => {
    if (activeTab === "upcoming") {
      return appointments.filter((a) => !a.cancelled && !a.isCompleted);
    }
    if (activeTab === "completed") {
      return appointments.filter((a) => !a.cancelled && a.isCompleted);
    }
    if (activeTab === "cancelled") {
      return appointments.filter((a) => a.cancelled);
    }
    return appointments;
  }, [appointments, activeTab]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancellingId) return;
    const appointmentId = cancelTarget._id;
    setCancellingId(appointmentId);
    try {
      const { data } = await apiClient.post("/api/user/cancel-appointment", {
        appointmentId,
      });
      if (data.success) {
        toast.success(data.message || "Appointment cancelled.");
        setCancelTarget(null);
        await Promise.all([fetchAppointments(), getDoctorsData()]);
      } else {
        toast.error(data.message || "Failed to cancel appointment.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Could not cancel appointment."));
    } finally {
      setCancellingId(null);
    }
  };

  const handleDemoPaySubmit = async (event) => {
    event.preventDefault();
    if (!payTarget || paying) return;

    setPaying(true);
    try {
      const { data } = await apiClient.post("/api/user/pay-appointment", {
        appointmentId: payTarget._id,
      });

      if (data.success) {
        toast.success(data.message || "Payment completed successfully!");
        const updated = data.appointment;
        setAppointments((prev) =>
          prev.map((item) =>
            item._id === payTarget._id
              ? {
                  ...item,
                  payment: true,
                  paidAt: updated?.paidAt || new Date().toISOString(),
                  transactionId: updated?.transactionId || item.transactionId,
                }
              : item
          )
        );
        setPayTarget(null);
      } else {
        toast.error(data.message || "Payment could not be processed.");
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Payment failed. Please retry."));
    } finally {
      setPaying(false);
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
      <div className="py-8 space-y-5">
        <div className="h-8 w-52 bg-slate-200 rounded animate-pulse" />
        <AppointmentRowSkeleton count={3} />
      </div>
    );
  }

  if (!token) {
    return (
      <div className="py-16">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">
            Sign in to view your appointments
          </h1>
          <p className="text-sm text-slate-500">
            Access upcoming consultations, complete demo online payments, or
            manage bookings from your account.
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

  const tabs = [
    { id: "all", label: "All", count: counts.all },
    { id: "upcoming", label: "Upcoming", count: counts.upcoming },
    { id: "completed", label: "Completed", count: counts.completed },
    { id: "cancelled", label: "Cancelled", count: counts.cancelled },
  ];

  return (
    <div className="py-8 space-y-6">
      {/* Header & Filter Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            My Appointments
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Track scheduled visits, complete online payments, or reschedule.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter appointments by status"
          className="inline-flex flex-wrap gap-1.5 p-1 rounded-xl bg-white border border-slate-200 shadow-xs"
        >
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    active
                      ? "bg-white/20 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Appointments List */}
      {loading ? (
        <AppointmentRowSkeleton count={3} />
      ) : filteredAppointments.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {activeTab === "all"
                ? "No appointments yet"
                : `No ${activeTab} appointments`}
            </h2>
            <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
              {activeTab === "all"
                ? "Browse our specialist directory or use Medic AI Triage to book your first consultation."
                : "Switch to another tab or book a new specialist consultation."}
            </p>
          </div>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
          >
            <span>Browse Doctors</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map((item) => {
            const paid = isPaid(item);
            const addressLine1 =
              item.docData?.address?.line1 || item.docData?.address?.line || "";
            const addressLine2 = item.docData?.address?.line2 || "";

            return (
              <div
                key={item._id}
                className="bg-white border border-slate-200/80 hover:border-indigo-200 rounded-2xl p-5 shadow-xs transition flex flex-col md:flex-row gap-5"
              >
                <img
                  src={item.docData?.image}
                  alt={item.docData?.name || "Doctor"}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl object-cover object-top bg-indigo-50 border border-slate-200/80 shrink-0"
                />

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                      {item.docData?.name}
                    </h2>
                    {item.cancelled ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                        Cancelled
                      </span>
                    ) : item.isCompleted ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Upcoming
                      </span>
                    )}

                    {paid && !item.cancelled && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Paid
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-indigo-600">
                    {item.docData?.speciality}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatSlotDate(item.slotDate)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {item.slotTime}
                    </span>
                    <span className="font-bold text-slate-900">
                      {currencySymbol}
                      {item.amount}
                    </span>
                  </div>

                  {/* Correct Address Order: line1 first, then line2 */}
                  {(addressLine1 || addressLine2) && (
                    <p className="flex items-start gap-1.5 text-xs text-slate-500">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                      <span>
                        {[addressLine1, addressLine2]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </p>
                  )}

                  {paid && item.transactionId && (
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-mono text-teal-700 bg-teal-50/70 border border-teal-100 px-2.5 py-1 rounded-lg">
                      <Receipt className="w-3.5 h-3.5 shrink-0" />
                      <span>Receipt: {item.transactionId}</span>
                    </p>
                  )}
                </div>

                {/* Action Controls */}
                <div className="flex flex-col justify-center gap-2.5 md:w-48 shrink-0">
                  {!item.cancelled && !item.isCompleted && !paid && (
                    <button
                      type="button"
                      onClick={() => setPayTarget(item)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4" />
                      <span>Pay Online</span>
                    </button>
                  )}

                  {!item.cancelled && !item.isCompleted && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(item)}
                      disabled={cancellingId === item._id}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 hover:border-rose-300 text-slate-700 hover:text-rose-700 hover:bg-rose-50 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                    >
                      {cancellingId === item._id ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Cancelling...</span>
                        </>
                      ) : (
                        <>
                          <CalendarX2 className="w-3.5 h-3.5" />
                          <span>Cancel Appointment</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Demo Online Payment Modal */}
      <Modal
        open={Boolean(payTarget)}
        onClose={() => !paying && setPayTarget(null)}
        title="Online Payment (Demo)"
        subtitle="Simulated secure checkout — no real card will be charged"
        maxWidthClass="max-w-md"
      >
        {payTarget && (
          <form onSubmit={handleDemoPaySubmit} className="space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Specialist</span>
                <span className="font-bold text-slate-900">
                  {payTarget.docData?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date &amp; Time</span>
                <span className="font-medium text-slate-800">
                  {formatSlotDate(payTarget.slotDate)} • {payTarget.slotTime}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between items-center">
                <span className="font-semibold text-slate-700">Total Due</span>
                <span className="text-lg font-extrabold text-indigo-700">
                  {currencySymbol}
                  {payTarget.amount}
                </span>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-lg w-full">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>Demo Test Mode: Pre-filled test card ready to submit</span>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="pay-cardholder"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Cardholder Name
                </label>
                <input
                  id="pay-cardholder"
                  type="text"
                  autoComplete="cc-name"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="pay-cardnum"
                  className="block text-xs font-semibold text-slate-600 mb-1"
                >
                  Test Card Number
                </label>
                <input
                  id="pay-cardnum"
                  type="text"
                  autoComplete="cc-number"
                  required
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="pay-expiry"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    Expiry
                  </label>
                  <input
                    id="pay-expiry"
                    type="text"
                    autoComplete="cc-exp"
                    required
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="pay-cvc"
                    className="block text-xs font-semibold text-slate-600 mb-1"
                  >
                    CVC
                  </label>
                  <input
                    id="pay-cvc"
                    type="text"
                    autoComplete="cc-csc"
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={paying}
                onClick={() => setPayTarget(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={paying}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition cursor-pointer"
              >
                {paying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>
                      Pay {currencySymbol}
                      {payTarget.amount} (Demo)
                    </span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel Appointment Confirmation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => !cancellingId && setCancelTarget(null)}
        title="Cancel Appointment?"
        subtitle="This slot will be released back to the doctor's schedule"
        maxWidthClass="max-w-md"
      >
        {cancelTarget && (
          <div className="space-y-5">
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p>
                Are you sure you want to cancel your visit with{" "}
                <span className="font-bold">{cancelTarget.docData?.name}</span>{" "}
                on{" "}
                <span className="font-semibold">
                  {formatSlotDate(cancelTarget.slotDate)} at{" "}
                  {cancelTarget.slotTime}
                </span>
                ?
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                autoFocus
                disabled={Boolean(cancellingId)}
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
              >
                Keep Appointment
              </button>
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={handleConfirmCancel}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-bold cursor-pointer transition"
              >
                {cancellingId ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Cancelling...</span>
                  </>
                ) : (
                  <span>Yes, Cancel Visit</span>
                )}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MyAppointments;
