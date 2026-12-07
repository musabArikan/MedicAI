import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarCheck,
  CalendarX2,
  CheckCircle2,
  Clock,
  DollarSign,
  Loader2,
  Stethoscope,
  Users,
} from "lucide-react";
import { AdminContext } from "../../context/AdminContext";
import { AppContext } from "../../context/AppContext";
import Modal from "../../components/Modal";

const DashboardSkeleton = () => (
  <div className="space-y-6 animate-pulse max-w-7xl">
    <div className="h-8 w-56 bg-slate-200 rounded" />
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-28 bg-white border border-slate-200 rounded-2xl p-5"
        />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-5 h-72 bg-white border border-slate-200 rounded-2xl" />
      <div className="lg:col-span-7 h-72 bg-white border border-slate-200 rounded-2xl" />
    </div>
    <div className="h-64 bg-white border border-slate-200 rounded-2xl" />
  </div>
);

const StatusDonutChart = ({ completed, pending, cancelled }) => {
  const total = completed + pending + cancelled;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  const segments =
    total > 0
      ? [
          {
            label: "Completed",
            value: completed,
            color: "#10b981",
          },
          {
            label: "Pending",
            value: pending,
            color: "#4f46e5",
          },
          {
            label: "Cancelled",
            value: cancelled,
            color: "#f43f5e",
          },
        ]
      : [];

  let cumulativeOffset = 0;

  return (
    <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
      <svg
        viewBox="0 0 140 140"
        className="w-full h-full -rotate-90"
        aria-label="Appointment status donut chart"
      >
        <circle
          cx="70"
          cy="70"
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="16"
        />
        {segments.map((seg) => {
          const dash = (seg.value / total) * circumference;
          const dashOffset = -cumulativeOffset;
          cumulativeOffset += dash;
          if (seg.value === 0) return null;
          return (
            <circle
              key={seg.label}
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth="16"
              strokeDasharray={`${dash} ${circumference - dash}`}
              strokeDashoffset={dashOffset}
              strokeLinecap="butt"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-2xl font-extrabold text-slate-900">{total}</span>
        <span className="text-[11px] font-medium text-slate-500">Total</span>
      </div>
    </div>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const {
    aToken,
    dashData,
    dashLoading,
    getDashData,
    cancellingId,
    cancelAppointment,
  } = useContext(AdminContext);
  const { slotDateFormat, currency, isPaid } = useContext(AppContext);

  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    if (aToken) {
      getDashData();
    }
  }, [aToken, getDashData]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    const ok = await cancelAppointment(cancelTarget._id);
    if (ok) {
      setCancelTarget(null);
    }
  };

  if (dashLoading && !dashData) {
    return <DashboardSkeleton />;
  }

  if (!dashData) {
    return (
      <div className="max-w-7xl bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-3">
        <p className="text-sm font-medium text-slate-600">
          Could not load hospital metrics yet.
        </p>
        <button
          type="button"
          onClick={getDashData}
          className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const statusCounts = dashData.statusCounts || {
    completed: 0,
    pending: 0,
    cancelled: 0,
    paid: 0,
  };
  const specialtyStats = Array.isArray(dashData.specialtyStats)
    ? dashData.specialtyStats
    : [];
  const latestAppointments = Array.isArray(dashData.latestAppointments)
    ? dashData.latestAppointments
    : [];

  const totalAppointments = dashData.appointments || 0;
  const pct = (val) =>
    totalAppointments > 0 ? Math.round((val / totalAppointments) * 100) : 0;

  const maxSpecCount = Math.max(
    1,
    ...specialtyStats.map((s) => Math.max(s.doctors || 0, s.appointments || 0))
  );

  const kpiCards = [
    {
      title: "Total Revenue",
      value: `${currency}${(dashData.totalRevenue || 0).toLocaleString()}`,
      subtitle: `${statusCounts.paid} paid visits`,
      icon: DollarSign,
      iconBg: "bg-teal-50 text-teal-600",
      to: "/all-appointments",
    },
    {
      title: "Total Appointments",
      value: dashData.appointments || 0,
      subtitle: `${statusCounts.pending} upcoming`,
      icon: CalendarCheck,
      iconBg: "bg-indigo-50 text-indigo-600",
      to: "/all-appointments",
    },
    {
      title: "Active Doctors",
      value: dashData.doctors || 0,
      subtitle: `${specialtyStats.length} departments`,
      icon: Stethoscope,
      iconBg: "bg-sky-50 text-sky-600",
      to: "/doctor-list",
    },
    {
      title: "Registered Patients",
      value: dashData.patients || 0,
      subtitle: "Patient accounts",
      icon: Users,
      iconBg: "bg-violet-50 text-violet-600",
      to: "/all-appointments",
    },
  ];

  const statusBars = [
    {
      label: "Completed",
      value: statusCounts.completed,
      color: "bg-emerald-500",
      text: "text-emerald-700",
    },
    {
      label: "Pending",
      value: statusCounts.pending,
      color: "bg-indigo-500",
      text: "text-indigo-700",
    },
    {
      label: "Cancelled",
      value: statusCounts.cancelled,
      color: "bg-rose-500",
      text: "text-rose-700",
    },
    {
      label: "Paid Online",
      value: statusCounts.paid,
      color: "bg-teal-500",
      text: "text-teal-700",
    },
  ];

  return (
    <div className="max-w-7xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Hospital Executive Overview
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time clinic activity, revenue metrics, and department capacity.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate("/add-doctor")}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs transition cursor-pointer shrink-0"
        >
          <span>+ Add New Doctor</span>
        </button>
      </div>

      {/* 4 Clickable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={() => navigate(card.to)}
              className="group text-left bg-white border border-slate-200/80 hover:border-indigo-300 rounded-2xl p-5 shadow-xs hover:shadow-md transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <div className={`p-2.5 rounded-xl ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-600 transition-colors" />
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

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Appointment Status Breakdown */}
        <section className="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Appointment Status Breakdown
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Distribution across completed, upcoming, cancelled, and paid visits
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <StatusDonutChart
              completed={statusCounts.completed}
              pending={statusCounts.pending}
              cancelled={statusCounts.cancelled}
            />

            <div className="flex-1 w-full space-y-3">
              {statusBars.map((bar) => (
                <div key={bar.label} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">
                      {bar.label}
                    </span>
                    <span className={`font-bold ${bar.text}`}>
                      {bar.value} ({pct(bar.value)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${bar.color} transition-all duration-500`}
                      style={{ width: `${pct(bar.value)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Specialty Distribution Chart */}
        <section className="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Specialty Distribution
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Active specialists vs booked appointments per department
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                Doctors
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-500" />
                Appointments
              </span>
            </div>
          </div>

          {specialtyStats.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              No specialty data available yet.
            </div>
          ) : (
            <div className="space-y-3.5">
              {specialtyStats.map((spec) => {
                const docWidth = Math.max(
                  spec.doctors > 0 ? 8 : 0,
                  Math.round((spec.doctors / maxSpecCount) * 100)
                );
                const apptWidth = Math.max(
                  spec.appointments > 0 ? 8 : 0,
                  Math.round((spec.appointments / maxSpecCount) * 100)
                );

                return (
                  <div key={spec.speciality} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {spec.speciality}
                      </span>
                      <span className="text-slate-500">
                        <strong className="text-indigo-700">
                          {spec.doctors}
                        </strong>{" "}
                        {spec.doctors === 1 ? "doctor" : "doctors"} •{" "}
                        <strong className="text-teal-700">
                          {spec.appointments}
                        </strong>{" "}
                        {spec.appointments === 1 ? "visit" : "visits"}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-500 transition-all duration-500"
                          style={{ width: `${docWidth}%` }}
                        />
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-teal-500 transition-all duration-500"
                          style={{ width: `${apptWidth}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Latest Bookings Table */}
      <section className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Latest Bookings
            </h2>
            <p className="text-xs text-slate-500">
              Most recent patient appointments across all departments
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate("/all-appointments")}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            View All &rarr;
          </button>
        </div>

        {latestAppointments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No appointments have been booked yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {latestAppointments.map((item) => {
              const paid = isPaid(item);
              return (
                <div
                  key={item._id}
                  className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 px-6 py-4 hover:bg-slate-50/80 transition"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <img
                      className="w-11 h-11 rounded-xl object-cover object-top bg-indigo-50 border border-slate-200 shrink-0"
                      src={item.docData?.image}
                      alt={item.docData?.name || "Doctor"}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 truncate">
                        {item.docData?.name}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        Patient:{" "}
                        <span className="font-medium text-slate-700">
                          {item.userData?.name}
                        </span>
                      </p>
                      <p className="flex items-center gap-2 text-xs text-slate-400 mt-0.5">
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

                  <div className="flex items-center gap-2.5 shrink-0">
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
                      <button
                        type="button"
                        disabled={cancellingId === item._id}
                        onClick={() => setCancelTarget(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === item._id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <CalendarX2 className="w-3.5 h-3.5" />
                        )}
                        <span>Cancel</span>
                      </button>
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
        onClose={() => !cancellingId && setCancelTarget(null)}
        title="Cancel Appointment?"
        subtitle="This will mark the visit cancelled and release the doctor's slot"
      >
        {cancelTarget && (
          <div className="space-y-5">
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p>
                Cancel appointment for{" "}
                <strong>{cancelTarget.userData?.name}</strong> with{" "}
                <strong>{cancelTarget.docData?.name}</strong> on{" "}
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
                disabled={Boolean(cancellingId)}
                onClick={() => setCancelTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold cursor-pointer"
              >
                Keep
              </button>
              <button
                type="button"
                disabled={Boolean(cancellingId)}
                onClick={handleConfirmCancel}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-bold cursor-pointer"
              >
                {cancellingId && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Yes, Cancel</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Dashboard;
