import { useContext, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CalendarX2,
  CheckCircle2,
  Loader2,
  Search,
} from "lucide-react";
import { AdminContext } from "../../context/AdminContext";
import { AppContext } from "../../context/AppContext";
import Modal from "../../components/Modal";

const STATUS_TABS = [
  { id: "all", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "paid", label: "Paid" },
];

const AllAppointments = () => {
  const {
    aToken,
    appointments,
    appointmentsLoading,
    getAllAppointments,
    cancellingId,
    cancelAppointment,
  } = useContext(AdminContext);
  const { calculateAge, slotDateFormat, currency, isPaid } =
    useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    if (aToken) {
      getAllAppointments();
    }
  }, [aToken, getAllAppointments]);

  const filteredAppointments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return appointments.filter((item) => {
      const paid = isPaid(item);
      if (statusFilter === "pending" && (item.cancelled || item.isCompleted)) {
        return false;
      }
      if (
        statusFilter === "completed" &&
        (item.cancelled || !item.isCompleted)
      ) {
        return false;
      }
      if (statusFilter === "cancelled" && !item.cancelled) {
        return false;
      }
      if (statusFilter === "paid" && (!paid || item.cancelled)) {
        return false;
      }

      if (q) {
        const hay = [
          item.userData?.name,
          item.docData?.name,
          item.docData?.speciality,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [appointments, statusFilter, searchQuery, isPaid]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    const ok = await cancelAppointment(cancelTarget._id);
    if (ok) setCancelTarget(null);
  };

  return (
    <div className="max-w-7xl space-y-5 animate-fade-in">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          All Appointments
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Search, filter, and manage every booking across all hospital clinics.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-4 shadow-xs flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <label htmlFor="admin-appt-search" className="sr-only">
            Search appointments by patient or doctor
          </label>
          <input
            id="admin-appt-search"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by patient or doctor name..."
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Appointments Table */}
      <div className="bg-white border border-slate-200/80 rounded-2xl shadow-xs overflow-hidden">
        <div className="hidden md:grid grid-cols-[0.4fr_2.2fr_0.7fr_2fr_2.2fr_1fr_1fr_1.1fr] gap-2 py-3.5 px-6 border-b border-slate-200 bg-slate-50/70 text-xs font-bold uppercase tracking-wider text-slate-500">
          <p>#</p>
          <p>Patient</p>
          <p>Age</p>
          <p>Date &amp; Time</p>
          <p>Doctor</p>
          <p>Fees</p>
          <p>Payment</p>
          <p className="text-right">Status / Action</p>
        </div>

        {appointmentsLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-14 rounded-xl bg-slate-100" />
            ))}
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <CalendarDays className="w-6 h-6" />
            </div>
            <h2 className="text-base font-bold text-slate-900">
              No appointments match your filter
            </h2>
            <p className="text-sm text-slate-500">
              Try clearing your search text or selecting another status tab.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 max-h-[70vh] overflow-y-auto thin-scrollbar">
            {filteredAppointments.map((item, index) => {
              const paid = isPaid(item);
              return (
                <div
                  key={item._id}
                  className="flex flex-col md:grid md:grid-cols-[0.4fr_2.2fr_0.7fr_2fr_2.2fr_1fr_1fr_1.1fr] gap-2 md:items-center py-4 px-6 text-sm text-slate-600 hover:bg-slate-50/70 transition"
                >
                  <p className="hidden md:block text-xs font-semibold text-slate-400">
                    {index + 1}
                  </p>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                      src={item.userData?.image}
                      alt={item.userData?.name || "Patient"}
                    />
                    <span className="font-semibold text-slate-900 truncate">
                      {item.userData?.name}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm">
                    <span className="md:hidden text-slate-400 mr-1">Age:</span>
                    {calculateAge(item.userData?.dob)}
                  </p>

                  <p className="text-xs sm:text-sm font-medium text-slate-700">
                    {slotDateFormat(item.slotDate)}, {item.slotTime}
                  </p>

                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      className="w-9 h-9 rounded-full object-cover object-top bg-indigo-50 border border-slate-200 shrink-0"
                      src={item.docData?.image}
                      alt={item.docData?.name || "Doctor"}
                    />
                    <span className="font-medium text-slate-800 truncate">
                      {item.docData?.name}
                    </span>
                  </div>

                  <p className="font-bold text-slate-900">
                    {currency}
                    {item.amount}
                  </p>

                  <div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        paid
                          ? "bg-teal-50 text-teal-700 border-teal-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {paid ? "Paid" : "Unpaid"}
                    </span>
                  </div>

                  <div className="md:text-right">
                    {item.cancelled ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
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
      </div>

      {/* Cancel Confirmation Modal */}
      <Modal
        open={Boolean(cancelTarget)}
        onClose={() => !cancellingId && setCancelTarget(null)}
        title="Cancel Appointment?"
        subtitle="The reserved slot will be reopened automatically"
      >
        {cancelTarget && (
          <div className="space-y-5">
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <p>
                Cancel <strong>{cancelTarget.userData?.name}</strong>&apos;s
                visit with <strong>{cancelTarget.docData?.name}</strong> on{" "}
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

export default AllAppointments;
