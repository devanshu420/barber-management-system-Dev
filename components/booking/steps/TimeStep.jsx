"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, AlertCircle, ArrowRight } from "lucide-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import axios from "axios";

export function TimeSelection({ serviceDuration, onSelect, shop }) {
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [bookedSlots, setBookedSlots] = useState([]);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [workingHours, setWorkingHours] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 24-hour -> 12-hour format
  const convertTo12Hour = (time24) => {
    if (!time24 || typeof time24 !== "string") return "";

    const [hoursRaw, minutesRaw] = time24.split(":").map(Number);
    const period = hoursRaw >= 12 ? "PM" : "AM";
    const hour12 = hoursRaw % 12 || 12;

    return `${hour12.toString().padStart(2, "0")}:${minutesRaw
      .toString()
      .padStart(2, "0")} ${period}`;
  };

  // Normalize any incoming time string to "HH:MM AM/PM"
  const normalizeTo12Hour = (rawTime) => {
    if (!rawTime || typeof rawTime !== "string") return "";

    const time = rawTime.trim().toUpperCase();

    // Format like "09:30 AM" or "9:30 AM"
    const amPmMatch = time.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/);
    if (amPmMatch) {
      let [, h, m, period] = amPmMatch;
      h = h.padStart(2, "0");
      return `${h}:${m} ${period}`;
    }

    // Format like "09:30" (24-hour)
    const twentyFourMatch = time.match(/^(\d{1,2}):(\d{2})$/);
    if (twentyFourMatch) {
      return convertTo12Hour(time);
    }

    return time;
  };

  // Local date formatter: YYYY-MM-DD
  const formatLocalDate = (date) => {
    const year = date.getFullYear();
    const month = `${date.getMonth() + 1}`.padStart(2, "0");
    const day = `${date.getDate()}`.padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Generate slots from working hours
  const generateTimeSlots = (hoursData) => {
    const slots = [];
    if (!hoursData) return slots;

    const openTime = hoursData.openTime || "09:00";
    const closeTime = hoursData.closeTime || "18:00";

    const [openHour, openMin] = openTime.split(":").map(Number);
    const [closeHour, closeMin] = closeTime.split(":").map(Number);

    let currentHour = openHour;
    let currentMin = openMin;

    while (
      currentHour < closeHour ||
      (currentHour === closeHour && currentMin < closeMin)
    ) {
      const hour = currentHour.toString().padStart(2, "0");
      const min = currentMin.toString().padStart(2, "0");
      const timeStr = `${hour}:${min}`;

      slots.push(convertTo12Hour(timeStr));

      currentMin += serviceDuration || 30;
      if (currentMin >= 60) {
        currentMin -= 60;
        currentHour += 1;
      }
    }

    return slots;
  };

  // Generate end time from selected start time
  const generateEndTime = (startTime, duration = 30) => {
    if (!startTime) return "";

    const normalized = normalizeTo12Hour(startTime);
    const [time, period] = normalized.split(" ");
    let [hours, minutes] = time.split(":").map(Number);

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    const start = new Date();
    start.setHours(hours);
    start.setMinutes(minutes);
    start.setSeconds(0);
    start.setMilliseconds(0);

    const end = new Date(start.getTime() + duration * 60000);

    let endHours = end.getHours();
    const endMinutes = end.getMinutes().toString().padStart(2, "0");
    const endPeriod = endHours >= 12 ? "PM" : "AM";

    endHours = endHours % 12 || 12;

    return `${endHours.toString().padStart(2, "0")}:${endMinutes} ${endPeriod}`;
  };

  // Check if time is booked
  const isBooked = (time) => {
    const normalizedTime = normalizeTo12Hour(time);
    return bookedSlots.some(
      (slot) => normalizeTo12Hour(slot) === normalizedTime
    );
  };

  // Fetch shop data
  useEffect(() => {
    async function fetchShopData() {
      setLoading(true);
      setError("");

      try {
        if (!shop || !(shop._id || shop.id)) {
          setError("Shop not selected");
          setLoading(false);
          return;
        }

        const shopId = shop._id || shop.id;

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/barbers/shops/${shopId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        console.log("Shop data:", response.data);

        if (response.data.success) {
          const shopData = response.data.data;
          setWorkingHours(shopData.workingHours || {});
        } else {
          setError("Failed to fetch shop details");
        }
      } catch (err) {
        console.error("Error fetching shop data:", err);
        setError("Unable to load shop information");
      } finally {
        setLoading(false);
      }
    }

    fetchShopData();
  }, [shop]);

  // Fetch booked slots for selected date
  useEffect(() => {
    async function fetchBookedSlotsForDate() {
      if (!selectedDate || !shop || !(shop._id || shop.id)) return;

      try {
        const shopId = shop._id || shop.id;
        const dateStr = formatLocalDate(selectedDate);

        console.log("Selected local date:", dateStr);

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/shop/${shopId}/date/${dateStr}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        console.log("Booked slots response:", response.data);

        if (response.data.success) {
          const rawBooked =
            response.data.bookedSlots ||
            response.data.data?.bookedSlots ||
            response.data.bookings ||
            [];

          const normalizedBooked = Array.isArray(rawBooked)
            ? rawBooked
                .map((item) => {
                  if (typeof item === "string") {
                    return normalizeTo12Hour(item);
                  }

                  if (item?.bookingTime?.startTime) {
                    return normalizeTo12Hour(item.bookingTime.startTime);
                  }

                  if (item?.startTime) {
                    return normalizeTo12Hour(item.startTime);
                  }

                  if (item?.time) {
                    return normalizeTo12Hour(item.time);
                  }

                  return "";
                })
                .filter(Boolean)
            : [];

          console.log("Normalized booked slots:", normalizedBooked);
          setBookedSlots(normalizedBooked);
        } else {
          setBookedSlots([]);
        }
      } catch (err) {
        console.log("No bookings found for this date", err);
        setBookedSlots([]);
      }

      setSelectedTime(null);
    }

    fetchBookedSlotsForDate();
  }, [selectedDate, shop]);

  // Generate available slots
  useEffect(() => {
    if (workingHours) {
      const slots = generateTimeSlots(workingHours);
      console.log("Available slots:", slots);
      setAvailableSlots(slots);
    }
  }, [workingHours, serviceDuration]);

  useEffect(() => {
    console.log("Booked slots state updated:", bookedSlots);
  }, [bookedSlots]);

  // Filter date by working days
  const filterDate = (date) => {
    if (!workingHours || !workingHours.workingDays) return true;

    const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
    const workingDays = workingHours.workingDays || [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    return workingDays.includes(dayName);
  };

  const handleConfirm = () => {
    if (selectedDate && selectedTime) {
      const duration = serviceDuration || 30;
      const endTime = generateEndTime(selectedTime, duration);

      onSelect(selectedDate, {
        startTime: normalizeTo12Hour(selectedTime),
        endTime,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 border border-white/[0.07] bg-[#08090A] px-6 py-12 text-center">
        <div className="h-4 w-4 animate-spin rounded-full border border-[#67DCE5] border-t-transparent" />

        <p className="text-xs text-[#A5A29B]">
          Loading available time slots...
        </p>
      </div>
    );
  }

  return (
    <section className="relative w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]">
      <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
        <header className="mb-8 max-w-2xl sm:mb-10">
          <p className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#67DCE5]/80">
            <span className="h-px w-6 bg-[#67DCE5]/60" />
            Appointment Scheduling
          </p>

          <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F3EE]">
            Select Date &{" "}
            <span className="text-[#67DCE5]">Time.</span>
          </h2>

          <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#A5A29B] sm:text-sm">
            Choose when you’d like your appointment to start.
          </p>
        </header>

        {error && (
          <div
            role="alert"
            aria-live="assertive"
            className="mb-8 flex items-start gap-3 border border-red-500/25 bg-red-500/[0.06] p-3.5"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

            <p className="text-xs leading-relaxed text-red-300 sm:text-sm">
              {error}
            </p>
          </div>
        )}

        {workingHours && (
          <div className="mb-8 border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
            <p className="mb-3 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
              <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
              Working hours
            </p>

            <p className="text-sm font-medium text-[#F5F3EE]">
              {workingHours.openTime || "09:00"} –{" "}
              {workingHours.closeTime || "18:00"}
            </p>

            {workingHours.workingDays && (
              <p className="mt-2 text-xs leading-relaxed text-[#A5A29B]">
                {workingHours.workingDays.join(", ")}
              </p>
            )}
          </div>
        )}

        <div className="mb-8">
          <label
            htmlFor="appointment-date"
            className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]"
          >
            Select date
          </label>

          <div className="border border-white/[0.07] bg-white/[0.02] p-3 sm:p-4">
            <DatePicker
              selected={selectedDate}
              onChange={(date) => setSelectedDate(date)}
              minDate={new Date()}
              filterDate={filterDate}
              className="h-10 w-full border border-white/10 bg-[#050607] px-3.5 text-xs text-[#F5F3EE] outline-none transition-colors duration-300 placeholder:text-gray-600 focus:border-[#67DCE5]/50 focus:ring-1 focus:ring-[#67DCE5]/25 sm:text-sm"
              placeholderText="Click to pick a date"
              dateFormat="MMMM d, yyyy"
              calendarClassName="bg-[#0A0B0D] text-[#F5F3EE] border border-white/10"
            />
          </div>
        </div>

        {selectedDate ? (
          <div className="mb-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
                <span className="h-px w-5 bg-[#67DCE5]/60" />
                Select time
              </p>

              <span className="text-[11px] text-[#A5A29B]">
                {selectedDate.toLocaleDateString("en-US", {
                  weekday: "short",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>

            {availableSlots.length === 0 ? (
              <div className="border border-white/[0.07] bg-white/[0.02] px-5 py-10 text-center">
                <p className="text-sm text-[#A5A29B]">
                  No time slots available on this date.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
                {availableSlots.map((time) => {
                  const disabled = isBooked(time);
                  const selected = selectedTime === time;

                  console.log("TIME SLOT:", time, {
                    disabled,
                    bookedSlots,
                  });

                  return (
                    <button
                      key={time}
                      type="button"
                      onClick={() => !disabled && setSelectedTime(time)}
                      disabled={disabled}
                      aria-pressed={selected}
                      className={`group flex h-11 items-center justify-center gap-2 border px-3 text-xs transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 ${
                        selected
                          ? "border-[#67DCE5] bg-[#67DCE5]/10 text-[#67DCE5]"
                          : disabled
                          ? "cursor-not-allowed border-white/[0.06] bg-white/[0.02] text-gray-600"
                          : "border-white/10 bg-[#0A0B0D] text-[#F5F3EE] hover:border-[#67DCE5]/40 hover:bg-[#67DCE5]/[0.04] hover:text-[#67DCE5]"
                      }`}
                    >
                      <Clock
                        className={`h-3 w-3 shrink-0 ${
                          selected
                            ? "text-[#67DCE5]"
                            : disabled
                            ? "text-gray-700"
                            : "text-gray-600 group-hover:text-[#67DCE5]"
                        }`}
                        strokeWidth={1.5}
                      />

                      <span
                        className={`font-medium ${
                          disabled ? "line-through" : ""
                        }`}
                      >
                        {time}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="mb-8 border border-white/[0.07] bg-white/[0.02] px-5 py-10 text-center">
            <p className="text-sm text-[#A5A29B]">
              Select a date to see available time slots.
            </p>
          </div>
        )}

        {serviceDuration && (
          <div className="mb-8 flex items-center gap-3 border border-white/[0.07] bg-white/[0.02] p-4">
            <Clock
              className="h-4 w-4 shrink-0 text-[#67DCE5]/70"
              strokeWidth={1.5}
            />

            <p className="text-xs leading-relaxed text-[#A5A29B]">
              This service takes approximately{" "}
              <span className="font-medium text-[#F5F3EE]">
                {serviceDuration} minutes
              </span>
              .
            </p>
          </div>
        )}

        <Button
          onClick={handleConfirm}
          disabled={!selectedDate || !selectedTime}
          className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 bg-[#67DCE5] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/70 disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-[#6B6B67]"
        >
          Continue to confirmation
          <ArrowRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </section>
  );
}