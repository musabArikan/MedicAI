import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Clock,
  Info,
  Loader2,
  MapPin,
  Stethoscope,
} from "lucide-react";
import { AppContext } from "../context/AppContext";
import apiClient, { getApiErrorMessage } from "../api/client";
import RelatedDoctors from "../components/RelatedDoctors";
import { AppointmentDetailSkeleton } from "../components/Skeletons";

const DAYS_OF_WEEK = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

const format24hTime = (dateObj) => {
  const hours = String(dateObj.getHours()).padStart(2, "0");
  const minutes = String(dateObj.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
};

const formatLegacy12hTime = (dateObj) => {
  const h = dateObj.getHours();
  const m = String(dateObj.getMinutes()).padStart(2, "0");
  const period = h >= 12 ? "PM" : "AM";
  const h12 = String(h % 12 || 12).padStart(2, "0");
  return `${h12}:${m} ${period}`;
};

const buildBookableDays = (slotsBooked = {}) => {
  const days = [];
  const now = new Date();
  let dayOffset = 0;

  // Generate 7 bookable days; skip today automatically if past last slot (20:30 / 21:00)
  while (days.length < 7 && dayOffset < 14) {
    const dayStart = new Date(now);
    dayStart.setDate(now.getDate() + dayOffset);

    const endTime = new Date(dayStart);
    endTime.setHours(21, 0, 0, 0);

    if (dayOffset === 0) {
      const nextHour = now.getHours() >= 10 ? now.getHours() + 1 : 10;
      const nextMinute = now.getHours() >= 10 && now.getMinutes() > 30 ? 30 : 0;
      dayStart.setHours(nextHour, nextMinute, 0, 0);
    } else {
      dayStart.setHours(10, 0, 0, 0);
    }

    const slotDateKey = `${dayStart.getDate()}_${dayStart.getMonth() + 1}_${dayStart.getFullYear()}`;
    const bookedForDay = Array.isArray(slotsBooked?.[slotDateKey])
      ? slotsBooked[slotDateKey]
      : [];

    const slots = [];
    const cursor = new Date(dayStart);

    while (cursor < endTime) {
      const time24 = format24hTime(cursor);
      const time12 = formatLegacy12hTime(cursor);
      const isAlreadyBooked =
        bookedForDay.includes(time24) ||
        bookedForDay.includes(time12) ||
        bookedForDay.includes(time12.toLowerCase());

      if (!isAlreadyBooked) {
        slots.push({
          datetime: new Date(cursor),
          time: time24,
        });
      }
      cursor.setMinutes(cursor.getMinutes() + 30);
    }

    if (slots.length > 0) {
      days.push({
        date: new Date(dayStart),
        slotDateKey,
        dayLabel: DAYS_OF_WEEK[dayStart.getDay()],
        dayNumber: dayStart.getDate(),
        slots,
      });
    }

    dayOffset += 1;
  }

  return days;
};

const Appointment = () => {
  const { docId } = useParams();
  const navigate = useNavigate();
  const {
    doctors,
    doctorsLoading,
    currencySymbol,
    token,
    getDoctorsData,
  } = useContext(AppContext);

  const [slotIndex, setSlotIndex] = useState(0);
  const [slotTime, setSlotTime] = useState("");
  const [booking, setBooking] = useState(false);

  const docInfo = useMemo(
    () => doctors.find((doc) => doc._id === docId) || null,
    [doctors, docId]
  );

  const docDays = useMemo(() => {
    if (!docInfo) return [];
    return buildBookableDays(docInfo.slots_booked || {});
  }, [docInfo]);

  // Reset slot selection whenever doctor changes
  useEffect(() => {
    setSlotIndex(0);
    setSlotTime("");
  }, [docId]);

  // Keep slotIndex in bounds if docDays shrinks
  useEffect(() => {
    if (docDays.length > 0 && slotIndex >= docDays.length) {
      setSlotIndex(0);
      setSlotTime("");
    }
  }, [docDays, slotIndex]);

  const activeDay = docDays[slotIndex] || null;

  const handleSelectDay = (index) => {
    if (booking) return;
    setSlotIndex(index);
    setSlotTime("");
  };

  const handleBookAppointment = async () => {
    if (booking) return;

    if (!docInfo?.available) {
      toast.warn("This doctor is currently unavailable for booking.");
      return;
    }

    if (!token) {
      toast.warn("Please sign in to book an appointment.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      navigate("/login");
      return;
    }

    if (!activeDay || !slotTime) {
      toast.warn("Please select a date and time slot first.");
      return;
    }

    setBooking(true);
    try {
      const { data } = await apiClient.post("/api/user/book-appointment", {
        docId,
        slotDate: activeDay.slotDateKey,
        slotTime,
      });

      if (data.success) {
        toast.success(data.message || "Appointment booked successfully!");
        await getDoctorsData();
        navigate("/my-appointments");
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        toast.error(data.message || "Could not book appointment.");
      }
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Failed to book appointment. Please retry.")
      );
    } finally {
      setBooking(false);
    }
  };

  if (doctorsLoading && !docInfo) {
    return <AppointmentDetailSkeleton />;
  }

  if (!doctorsLoading && !docInfo) {
    return (
      <div className="py-16">
        <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
            <Stethoscope className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-slate-900">Doctor Not Found</h1>
          <p className="text-sm text-slate-500">
            The specialist you are looking for may have been removed or the link
            is invalid.
          </p>
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Specialists</span>
          </Link>
        </div>
      </div>
    );
  }

  const addressLine1 = docInfo.address?.line1 || docInfo.address?.line || "";
  const addressLine2 = docInfo.address?.line2 || "";

  return (
    <div className="py-8">
      <Link
        to="/doctors"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-indigo-600 mb-5 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>All Specialists</span>
      </Link>

      {/* Doctor Profile Card */}
      <div className="flex flex-col md:flex-row gap-6">
        <div className="w-full md:w-72 shrink-0">
          <img
            src={docInfo.image}
            alt={docInfo.name}
            className="w-full aspect-square md:aspect-[4/5] object-cover object-top rounded-2xl bg-indigo-50 border border-slate-200 shadow-sm"
          />
        </div>

        <div className="flex-1 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="flex items-center gap-2 text-2xl sm:text-3xl font-bold text-slate-900">
                  <span>{docInfo.name}</span>
                  <BadgeCheck className="w-6 h-6 text-indigo-600 shrink-0" />
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-1.5 text-sm text-slate-600">
                  <span className="font-medium text-indigo-600">
                    {docInfo.speciality}
                  </span>
                  <span className="text-slate-300">•</span>
                  <span>{docInfo.degree}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
                    {docInfo.experience}
                  </span>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                  docInfo.available
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    docInfo.available ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                {docInfo.available ? "Accepting Appointments" : "Unavailable"}
              </span>
            </div>

            <div>
              <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                <Info className="w-3.5 h-3.5 text-indigo-600" />
                <span>About</span>
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {docInfo.about}
              </p>
            </div>

            {(addressLine1 || addressLine2) && (
              <div className="flex items-start gap-2 text-xs text-slate-500 pt-1">
                <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>
                  {[addressLine1, addressLine2].filter(Boolean).join(", ")}
                </span>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Consultation Fee
            </span>
            <span className="text-2xl font-extrabold text-slate-900">
              {currencySymbol}
              {docInfo.fees}
            </span>
          </div>
        </div>
      </div>

      {/* Booking Slots Section */}
      <div className="mt-8 bg-white border border-slate-200/80 rounded-2xl p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <span>Select Appointment Slot</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              All times are shown in standard 24-hour format (local clinic
              time).
            </p>
          </div>
          {activeDay && slotTime && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold border border-indigo-200">
              <Clock className="w-3.5 h-3.5" />
              {activeDay.dayLabel} {activeDay.dayNumber} • {slotTime}
            </span>
          )}
        </div>

        {!docInfo.available ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex items-start gap-3 text-sm text-amber-900">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">
                This doctor is currently unavailable
              </p>
              <p className="text-xs text-amber-800 mt-0.5">
                Online booking is paused for this specialist. Please explore
                related specialists below or check back later.
              </p>
            </div>
          </div>
        ) : docDays.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-600">
            No open slots are available in the next 7 days.
          </div>
        ) : (
          <>
            {/* Date Picker Row */}
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
              {docDays.map((day, index) => {
                const selected = slotIndex === index;
                return (
                  <button
                    key={day.slotDateKey}
                    type="button"
                    onClick={() => handleSelectDay(index)}
                    disabled={booking}
                    className={`flex flex-col items-center justify-center min-w-[72px] py-3.5 px-3 rounded-2xl border text-center transition cursor-pointer shrink-0 ${
                      selected
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-200"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
                    }`}
                  >
                    <span
                      className={`text-[11px] font-bold tracking-wider ${
                        selected ? "text-indigo-100" : "text-slate-400"
                      }`}
                    >
                      {day.dayLabel}
                    </span>
                    <span className="text-lg font-extrabold mt-0.5">
                      {day.dayNumber}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 24-Hour Time Slots Row */}
            {activeDay && (
              <div className="mt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Available Times ({activeDay.slots.length})
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {activeDay.slots.map((slot) => {
                    const selected = slot.time === slotTime;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={booking}
                        onClick={() => setSlotTime(slot.time)}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold border transition cursor-pointer disabled:opacity-50 ${
                          selected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
                        }`}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-7 pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-500">
                Free cancellation anytime before the appointment is completed.
              </p>
              <button
                type="button"
                onClick={handleBookAppointment}
                disabled={booking || !docInfo.available}
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-md shadow-indigo-200 transition cursor-pointer disabled:cursor-not-allowed"
              >
                {booking ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Booking Appointment...</span>
                  </>
                ) : (
                  <span>Book an Appointment</span>
                )}
              </button>
            </div>
          </>
        )}
      </div>

      <RelatedDoctors docId={docInfo._id} speciality={docInfo.speciality} />
    </div>
  );
};

export default Appointment;
