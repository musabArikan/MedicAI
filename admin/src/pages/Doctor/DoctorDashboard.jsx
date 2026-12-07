import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarCheck,
  CalendarX2,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  Users,
} from "lucide-react";
import { DoctorContext } from "../../context/DoctorContext";
import { AppContext } from "../../context/AppContext";
import Modal from "../../components/Modal";

const DoctorDashboard = () => {
  const navigate = useNavigate();
  const {
    dToken,
    dashData,
    dashLoading,
    getDashData,
    actionLoadingId,
    cancelAppointment,
    completeAppointment,
  } = useContext(DoctorContext);
  const { currency, slotDateFormat, isPaid } = useContext(AppContext);

  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    if (dToken) {
      getDashData();
    }
  }, [dToken, getDashData]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    const ok = await cancelAppointment(cancelTarget._id);
    if (ok) setCancelTarget(null);
  };

  if (dashLoading && !dashData) {
    return (
      <div className="max-w-6xl space-y-6 animate-pulse">
        <div className="h-8 w-52 bg-slate-200 rounded" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-28 bg-white border border-slate-200 rounded-2xl"
            />
          ))}
        </div>
        <div className="h-64 bg-white border border-slate-200 rounded-2xl" />
      </div>
    );
  }

  if (!dashData) {
    return (
      <div className="max-w-6xl bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
        <p className="text-sm text-slate-600">
          Unable to load doctor dashboard data.
        </p>
        <button
          type="button"
          onClick={getDashData}
          className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const latestAppointments = Array.isArray(dashData.latestAppointments)
    ? dashData.latestAppointments
    : [];

  const kpis = [
    {
      title: "Total Earnings",
      value: `${currency}${(dashData.earnings || 0).toLocaleString()}`,
      subtitle: "Completed & paid consultations",
      icon: DollarSign,
      iconBg: "bg-teal-50 text-teal-600",
      to: "/doctor-appointments",
    },
    {
      title: "Appointments",
      value: dashData.appointments || 0,
      subtitle: "All scheduled visits",
      icon: CalendarCheck,
      iconBg: "bg-indigo-50 text-indigo-600",
      to: "/doctor-appointments",
    },
    {
      title: "Patients Seen",
      value: dashData.patients || 0,
      subtitle: "Unique patients",
      icon: Users,
      iconBg: "bg-sky-50 text-sky-600",
      to: "/doctor-appointments",
    },
  ];

  return (
    <div className="max-w-6xl space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Doctor Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track upcoming consultations, earnings, and patient history.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/doctor-profile")}
          className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer shrink-0"
        >
          Manage Availability &amp; Fee
        </button>
      </div>

      {/* Clickable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {kpis.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => navigate(card.to)}
              className="group text-left bg-white border border-slate-200/80 hover:border-teal-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between">
                <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-teal-600 transition-colors" />
              </div>
              <p className="text-2xl font-extrabold text-slate-900 mt-4">
                {card.value}
              </p>
              <p className="text-sm font-semibold text-slate-600 mt-0.5">
                {card.title}
              </p>
              <p className="text-xs text-slate-400 mt-1">{card.subtitle}</p>
            </button>
          );
        })}
      </div>

      {/* Latest Bookings */}
      <section className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Latest Bookings
            </h2>
            <p className="text-xs text-slate-500">
              Complete or cancel visits directly—earnings and counts update
              instantly
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/doctor-appointments")}
            className="text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
          >
            View All &rarr;
          </button>
        </div>

        {latestAppointments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No appointments scheduled for you yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {latestAppointments.map((item) => {
              const paid = isPaid(item);
              const busy = actionLoadingId === item._id;

              return (
                <div
                  key={item._id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50/80 transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      className="w-11 h-11 rounded-full object-cover border border-slate-200 shrink-0"
                      src={item.userData?.image}
                      alt={item.userData?.name || "Patient"}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {item.userData?.name}
                      </p>
                      <p className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {slotDateFormat(item.slotDate)}, {item.slotTime}
                        </span>
                        <span className="font-semibold text-slate-700">
                          {currency}
                          {item.amount}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {paid && !item.cancelled && (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                        Paid
                      </span>
                    )}

                    {item.cancelled ? (
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                        Cancelled
                      </span>
                    ) : item.isCompleted ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Completed
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setCancelTarget(item)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          <CalendarX2 className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => completeAppointment(item._id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                        >
                          {busy ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          <span>Complete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Cancel Confirmation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => !actionLoadingId && setCancelTarget(null)}
        title="Cancel Patient Appointment?"
        subtitle="The patient's time slot will be freed on your calendar"
      >
        {cancelTarget && (
          <div className="space-y-5">
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p>
                Cancel appointment with{" "}
                <strong>{cancelTarget.userData?.name}</strong> on{" "}
                <strong>
                  {slotDateFormat(cancelTarget.slotDate)} at{" "}
                  {cancelTarget.slotTime}
                </strong>
                ?
              </p>
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                autoFocus
                disabled={Boolean(actionLoadingId)}
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
              >
                Keep
              </button>
              <button
                type="button"
                disabled={Boolean(actionLoadingId)}
                onClick={handleConfirmCancel}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {actionLoadingId && (
                  <Loader2 className="w-4 h-4 animate-spin" />
                )}
                <span>Yes, Cancel</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default DoctorDashboard;
