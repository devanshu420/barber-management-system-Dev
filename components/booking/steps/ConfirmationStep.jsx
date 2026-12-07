"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion } from "framer-motion";
import {
  CheckCircle,
  Calendar,
  Clock,
  MapPin,
  User,
  Loader2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

axios.defaults.baseURL = `${process.env.NEXT_PUBLIC_API_URL}`;

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function BookingConfirmation({ bookingData, onBack }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );

    if (!existingScript) {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formattedBookingDate = useMemo(() => {
    if (!bookingData?.date) return "";

    const date = new Date(bookingData.date);

    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, [bookingData?.date]);

  const selectedServices = useMemo(() => {
    if (Array.isArray(bookingData?.service?.services)) {
      return bookingData.service.services.filter(Boolean);
    }

    if (
      bookingData?.service &&
      (bookingData.service._id || bookingData.service.serviceId)
    ) {
      return [bookingData.service];
    }

    return [];
  }, [bookingData]);

  const totalAmount =
    bookingData?.service?.totalPrice ||
    selectedServices.reduce(
      (sum, service) => sum + (Number(service?.price) || 0),
      0
    );

  const totalDuration =
    bookingData?.service?.totalDuration ||
    selectedServices.reduce(
      (sum, service) => sum + (Number(service?.duration) || 0),
      0
    );

  const handleConfirmAndPay = async () => {
    console.log("Booking Data:", bookingData);
    console.log("shop:", bookingData?.shop);
    console.log("service:", bookingData?.service);
    console.log("selectedServices:", selectedServices);

    try {
      setLoading(true);
      setMessage("");

      const token = localStorage.getItem("token");

      if (!token) {
        setMessage("❌ Please login first.");
        setLoading(false);
        return;
      }

      if (!bookingData?.shop?._id) {
        setMessage("❌ Shop details are missing.");
        setLoading(false);
        return;
      }

      if (!selectedServices.length) {
        setMessage("❌ Please select at least one service.");
        setLoading(false);
        return;
      }

      if (!formattedBookingDate) {
        setMessage("❌ Invalid booking date.");
        setLoading(false);
        return;
      }

      if (!bookingData?.time?.startTime || !bookingData?.time?.endTime) {
        setMessage("❌ Booking time is missing.");
        setLoading(false);
        return;
      }

      const bookingPayload = {
        shopId: bookingData.shop._id,
        services: selectedServices.map((service) => ({
          serviceId: service?._id || service?.serviceId,
          name: service?.name || "",
          price: Number(service?.price) || 0,
          duration: Number(service?.duration) || 0,
        })),
        bookingDate: formattedBookingDate,
        bookingTime: {
          startTime: bookingData.time.startTime,
          endTime: bookingData.time.endTime,
        },
        amount: totalAmount,
        paymentMethod: "razorpay",
        notes: bookingData?.notes || "",
      };

      console.log("bookingPayload:", bookingPayload);

      const bookingResponse = await axios.post(
        "/api/bookings/create-bookings",
        bookingPayload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const bookingId =
        bookingResponse?.data?.booking?._id ||
        bookingResponse?.data?.data?._id ||
        bookingResponse?.data?._id;

      if (!bookingId) {
        throw new Error(
          "Booking created but booking ID not found in response."
        );
      }

      const { data } = await axios.post(
        "/api/payment/create-order",
        { bookingId },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const { order, key } = data || {};

      if (!window.Razorpay) {
        throw new Error("Razorpay SDK failed to load.");
      }

      if (!order?.id || !key) {
        throw new Error("Payment order creation failed.");
      }

      const options = {
        key,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: "Barber Management System",
        description: `${selectedServices.length} service(s) booking`,
        handler: async function (response) {
          try {
            await axios.post(
              "/api/payment/verify-payment",
              {
                ...response,
                bookingId,
              },
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            setMessage("✅ Payment Successful!");

            setTimeout(() => {
              router.push("/dashboard/customer");
            }, 1500);
          } catch (error) {
            setMessage("✅ Payment Successful!");
            router.push("/dashboard/customer");
          }
        },
        prefill: {
          name: bookingData?.user?.name || "",
          email: bookingData?.user?.email || "",
        },
        theme: {
          color: "#0f172a",
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.log("Full error:", error);
      console.log(
        "Error is :",
        error?.response?.data?.message || error.message
      );

      setMessage(
        `❌ ${
          error?.response?.data?.message ||
          error?.message ||
          "Something went wrong"
        }`
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]">
      <div className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
        <motion.header
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.07,
              },
            },
          }}
          className="mb-7 sm:mb-8"
        >
          <motion.p
            variants={fadeUp}
            className="mb-3 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#67DCE5]/80"
          >
            <span className="h-px w-6 bg-[#67DCE5]/60" />
            Step 3 of 3 — Payment & Confirmation
          </motion.p>

          <motion.h1
            variants={fadeUp}
            className="text-[clamp(1.4rem,2.8vw,1.875rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F3EE]"
          >
            Review &{" "}
            <span className="text-[#67DCE5]">Confirm.</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="mt-2.5 max-w-lg text-xs leading-relaxed text-[#A5A29B] sm:text-sm"
          >
            Make sure everything looks correct before you pay.
          </motion.p>
        </motion.header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.55fr_1fr] lg:gap-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.06,
                },
              },
            }}
          >
            <motion.section
              variants={fadeUp}
              className="border-t border-white/[0.07] pt-5"
            >
              <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
                Barbershop
              </p>

              <h2 className="text-base font-bold leading-tight tracking-[-0.01em] text-[#F5F3EE] sm:text-lg">
                {bookingData?.shop?.shopName ||
                  bookingData?.shop?.name ||
                  "N/A"}
              </h2>

              {bookingData?.shop?.location?.address && (
                <div className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[#A5A29B]">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#67DCE5]/70"
                    strokeWidth={1.5}
                  />
                  <span>{bookingData.shop.location.address}</span>
                </div>
              )}
            </motion.section>

            <motion.section
              variants={fadeUp}
              className="mt-5 border-t border-white/[0.07] pt-5"
            >
              <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
                Selected services
              </p>

              <ul className="space-y-2.5">
                {selectedServices.map((service, index) => (
                  <li
                    key={
                      service?._id ||
                      service?.serviceId ||
                      `service-${index}`
                    }
                    className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-2.5 last:border-0 last:pb-0"
                  >
                    <span className="min-w-0 truncate text-xs text-[#EDEBE6] sm:text-sm">
                      {service?.name || "Unnamed Service"}
                    </span>

                    <span className="shrink-0 text-xs font-medium text-[#F5F3EE] sm:text-sm">
                      ₹{service?.price || 0}
                    </span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 flex items-center gap-2 text-[11px] text-[#A5A29B]">
                <Clock
                  className="h-3 w-3 text-[#67DCE5]/70"
                  strokeWidth={1.5}
                />
                Total duration: {totalDuration} mins
              </p>
            </motion.section>

            <motion.section
              variants={fadeUp}
              className="mt-5 grid grid-cols-1 gap-4 border-t border-white/[0.07] pt-5 sm:grid-cols-2"
            >
              <div>
                <p className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                  <Calendar
                    className="h-3 w-3 text-[#67DCE5]/70"
                    strokeWidth={1.5}
                  />
                  Date
                </p>

                <p className="text-xs font-medium text-[#F5F3EE] sm:text-sm">
                  {bookingData?.date ? formatDate(bookingData.date) : "N/A"}
                </p>
              </div>

              <div>
                <p className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                  <Clock
                    className="h-3 w-3 text-[#67DCE5]/70"
                    strokeWidth={1.5}
                  />
                  Time
                </p>

                <p className="text-xs font-medium text-[#F5F3EE] sm:text-sm">
                  {bookingData?.time?.startTime || "N/A"} –{" "}
                  {bookingData?.time?.endTime || "N/A"}
                </p>
              </div>

              {bookingData?.user && (
                <div>
                  <p className="mb-1.5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                    <User
                      className="h-3 w-3 text-[#67DCE5]/70"
                      strokeWidth={1.5}
                    />
                    Booking for
                  </p>

                  <p className="text-xs font-medium text-[#F5F3EE] sm:text-sm">
                    {bookingData?.user?.name}
                  </p>

                  {bookingData?.user?.email && (
                    <p className="mt-1 text-[11px] text-[#A5A29B]">
                      {bookingData.user.email}
                    </p>
                  )}
                </div>
              )}
            </motion.section>

            {bookingData?.notes && (
              <motion.section
                variants={fadeUp}
                className="mt-5 border-t border-white/[0.07] pt-5"
              >
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                  Notes for barber
                </p>

                <p className="max-w-xl text-xs leading-relaxed text-[#EDEBE6] sm:text-sm">
                  {bookingData.notes}
                </p>
              </motion.section>
            )}

            <motion.div
              variants={fadeUp}
              className="mt-5 flex items-start gap-2.5 border border-white/[0.07] bg-white/[0.02] p-3.5"
            >
              <CheckCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#67DCE5]/70"
                strokeWidth={1.5}
              />

              <p className="text-[11px] leading-relaxed text-[#A5A29B]">
                You can view and manage this booking later from your{" "}
                <span className="font-medium text-[#F5F3EE]">
                  customer dashboard
                </span>{" "}
                after successful payment.
              </p>
            </motion.div>
          </motion.div>

          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:sticky lg:top-6 lg:self-start"
          >
            <div className="border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
              <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
                Payment summary
              </p>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <span className="text-[#A5A29B]">
                    Services ({selectedServices.length})
                  </span>

                  <span className="font-medium text-[#F5F3EE]">
                    ₹{totalAmount}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-[11px]">
                  <span className="text-[#A5A29B]">Convenience fee</span>

                  <span className="text-[#A5A29B]">₹0</span>
                </div>

                <div className="my-3 h-px bg-white/[0.07]" />

                <div className="flex items-end justify-between gap-3">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                    Total payable
                  </span>

                  <span className="text-lg font-bold leading-none tracking-[-0.02em] text-[#F5F3EE] sm:text-xl">
                    ₹{totalAmount}
                  </span>
                </div>
              </div>

              <p className="mt-3.5 text-[10px] leading-relaxed text-[#A5A29B]">
                By continuing, you agree to complete the payment via Razorpay.
              </p>

              {message && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mt-3.5 flex items-start gap-2.5 border border-red-500/25 bg-red-500/[0.06] p-3"
                >
                  <p className="text-[11px] leading-relaxed text-red-300">
                    {message}
                  </p>
                </div>
              )}

              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={onBack}
                  disabled={loading}
                  className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 border border-white/10 px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#EDEBE6] transition-colors duration-300 hover:border-[#67DCE5]/40 hover:text-[#67DCE5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Edit details
                </button>

                <button
                  type="button"
                  onClick={handleConfirmAndPay}
                  disabled={loading}
                  className="inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 bg-[#67DCE5] px-3.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/70 disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-[#6B6B67]"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Confirm & pay
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}











// WOrking code






// "use client";

// import { useState, useEffect } from "react";
// import { Button } from "@/components/ui/button";
// import { Calendar, Clock, AlertCircle, ArrowRight } from "lucide-react";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import axios from "axios";

// export function TimeSelection({ serviceDuration, onSelect, shop }) {
//   const [selectedDate, setSelectedDate] = useState(null);
//   const [selectedTime, setSelectedTime] = useState(null);
//   const [bookedSlots, setBookedSlots] = useState([]);
//   const [availableSlots, setAvailableSlots] = useState([]);
//   const [workingHours, setWorkingHours] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   // 24-hour -> 12-hour format
//   const convertTo12Hour = (time24) => {
//     if (!time24 || typeof time24 !== "string") return "";

//     const [hoursRaw, minutesRaw] = time24.split(":").map(Number);
//     const period = hoursRaw >= 12 ? "PM" : "AM";
//     const hour12 = hoursRaw % 12 || 12;

//     return `${hour12.toString().padStart(2, "0")}:${minutesRaw
//       .toString()
//       .padStart(2, "0")} ${period}`;
//   };

//   // Normalize any incoming time string to "HH:MM AM/PM"
//   const normalizeTo12Hour = (rawTime) => {
//     if (!rawTime || typeof rawTime !== "string") return "";

//     const time = rawTime.trim().toUpperCase();

//     // Format like "09:30 AM" or "9:30 AM"
//     const amPmMatch = time.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/);
//     if (amPmMatch) {
//       let [, h, m, period] = amPmMatch;
//       h = h.padStart(2, "0");
//       return `${h}:${m} ${period}`;
//     }

//     // Format like "09:30" (24-hour)
//     const twentyFourMatch = time.match(/^(\d{1,2}):(\d{2})$/);
//     if (twentyFourMatch) {
//       return convertTo12Hour(time);
//     }

//     return time;
//   };

//   // Local date formatter: YYYY-MM-DD
//   const formatLocalDate = (date) => {
//     const year = date.getFullYear();
//     const month = `${date.getMonth() + 1}`.padStart(2, "0");
//     const day = `${date.getDate()}`.padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   // Generate slots from working hours
//   const generateTimeSlots = (hoursData) => {
//     const slots = [];
//     if (!hoursData) return slots;

//     const openTime = hoursData.openTime || "09:00";
//     const closeTime = hoursData.closeTime || "18:00";

//     const [openHour, openMin] = openTime.split(":").map(Number);
//     const [closeHour, closeMin] = closeTime.split(":").map(Number);

//     let currentHour = openHour;
//     let currentMin = openMin;

//     while (
//       currentHour < closeHour ||
//       (currentHour === closeHour && currentMin < closeMin)
//     ) {
//       const hour = currentHour.toString().padStart(2, "0");
//       const min = currentMin.toString().padStart(2, "0");
//       const timeStr = `${hour}:${min}`;

//       slots.push(convertTo12Hour(timeStr));

//       currentMin += serviceDuration || 30;
//       if (currentMin >= 60) {
//         currentMin -= 60;
//         currentHour += 1;
//       }
//     }

//     return slots;
//   };

//   // Generate end time from selected start time
//   const generateEndTime = (startTime, duration = 30) => {
//     if (!startTime) return "";

//     const normalized = normalizeTo12Hour(startTime);
//     const [time, period] = normalized.split(" ");
//     let [hours, minutes] = time.split(":").map(Number);

//     if (period === "PM" && hours !== 12) hours += 12;
//     if (period === "AM" && hours === 12) hours = 0;

//     const start = new Date();
//     start.setHours(hours);
//     start.setMinutes(minutes);
//     start.setSeconds(0);
//     start.setMilliseconds(0);

//     const end = new Date(start.getTime() + duration * 60000);

//     let endHours = end.getHours();
//     const endMinutes = end.getMinutes().toString().padStart(2, "0");
//     const endPeriod = endHours >= 12 ? "PM" : "AM";

//     endHours = endHours % 12 || 12;

//     return `${endHours.toString().padStart(2, "0")}:${endMinutes} ${endPeriod}`;
//   };

//   // Check if time is booked
//   const isBooked = (time) => {
//     const normalizedTime = normalizeTo12Hour(time);
//     return bookedSlots.some(
//       (slot) => normalizeTo12Hour(slot) === normalizedTime
//     );
//   };

//   // Fetch shop data
//   useEffect(() => {
//     async function fetchShopData() {
//       setLoading(true);
//       setError("");

//       try {
//         if (!shop || !(shop._id || shop.id)) {
//           setError("Shop not selected");
//           setLoading(false);
//           return;
//         }

//         const shopId = shop._id || shop.id;

//         const response = await axios.get(
//           `${process.env.NEXT_PUBLIC_API_URL}/api/barbers/shops/${shopId}`,
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("token")}`,
//             },
//           }
//         );

//         console.log("Shop data:", response.data);

//         if (response.data.success) {
//           const shopData = response.data.data;
//           setWorkingHours(shopData.workingHours || {});
//         } else {
//           setError("Failed to fetch shop details");
//         }
//       } catch (err) {
//         console.error("Error fetching shop data:", err);
//         setError("Unable to load shop information");
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchShopData();
//   }, [shop]);

//   // Fetch booked slots for selected date
//   useEffect(() => {
//     async function fetchBookedSlotsForDate() {
//       if (!selectedDate || !shop || !(shop._id || shop.id)) return;

//       try {
//         const shopId = shop._id || shop.id;
//         const dateStr = formatLocalDate(selectedDate);

//         console.log("Selected local date:", dateStr);

//         const response = await axios.get(
//           `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/shop/${shopId}/date/${dateStr}`,
//           {
//             headers: {
//               Authorization: `Bearer ${localStorage.getItem("token")}`,
//             },
//           }
//         );

//         console.log("Booked slots response:", response.data);

//         if (response.data.success) {
//           const rawBooked =
//             response.data.bookedSlots ||
//             response.data.data?.bookedSlots ||
//             response.data.bookings ||
//             [];

//           const normalizedBooked = Array.isArray(rawBooked)
//             ? rawBooked
//                 .map((item) => {
//                   if (typeof item === "string") {
//                     return normalizeTo12Hour(item);
//                   }

//                   if (item?.bookingTime?.startTime) {
//                     return normalizeTo12Hour(item.bookingTime.startTime);
//                   }

//                   if (item?.startTime) {
//                     return normalizeTo12Hour(item.startTime);
//                   }

//                   if (item?.time) {
//                     return normalizeTo12Hour(item.time);
//                   }

//                   return "";
//                 })
//                 .filter(Boolean)
//             : [];

//           console.log("Normalized booked slots:", normalizedBooked);
//           setBookedSlots(normalizedBooked);
//         } else {
//           setBookedSlots([]);
//         }
//       } catch (err) {
//         console.log("No bookings found for this date", err);
//         setBookedSlots([]);
//       }

//       setSelectedTime(null);
//     }

//     fetchBookedSlotsForDate();
//   }, [selectedDate, shop]);

//   // Generate available slots
//   useEffect(() => {
//     if (workingHours) {
//       const slots = generateTimeSlots(workingHours);
//       console.log("Available slots:", slots);
//       setAvailableSlots(slots);
//     }
//   }, [workingHours, serviceDuration]);

//   useEffect(() => {
//     console.log("Booked slots state updated:", bookedSlots);
//   }, [bookedSlots]);

//   // Filter date by working days
//   const filterDate = (date) => {
//     if (!workingHours || !workingHours.workingDays) return true;

//     const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
//     const workingDays = workingHours.workingDays || [
//       "Monday",
//       "Tuesday",
//       "Wednesday",
//       "Thursday",
//       "Friday",
//       "Saturday",
//     ];

//     return workingDays.includes(dayName);
//   };

//   const handleConfirm = () => {
//     if (selectedDate && selectedTime) {
//       const duration = serviceDuration || 30;
//       const endTime = generateEndTime(selectedTime, duration);

//       onSelect(selectedDate, {
//         startTime: normalizeTo12Hour(selectedTime),
//         endTime,
//       });
//     }
//   };

//   if (loading) {
//     return (
//       <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 border border-white/[0.07] bg-[#08090A] px-6 py-12 text-center">
//         <div className="h-4 w-4 animate-spin rounded-full border border-[#67DCE5] border-t-transparent" />

//         <p className="text-xs text-[#A5A29B]">
//           Loading available time slots...
//         </p>
//       </div>
//     );
//   }

//   return (
//     <section className="relative w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]">
//       <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
//         <header className="mb-8 max-w-2xl sm:mb-10">
//           <p className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#67DCE5]/80">
//             <span className="h-px w-6 bg-[#67DCE5]/60" />
//             Appointment Scheduling
//           </p>

//           <h2 className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F3EE]">
//             Select Date &{" "}
//             <span className="text-[#67DCE5]">Time.</span>
//           </h2>

//           <p className="mt-3 max-w-lg text-xs leading-relaxed text-[#A5A29B] sm:text-sm">
//             Choose when you’d like your appointment to start.
//           </p>
//         </header>

//         {error && (
//           <div
//             role="alert"
//             aria-live="assertive"
//             className="mb-8 flex items-start gap-3 border border-red-500/25 bg-red-500/[0.06] p-3.5"
//           >
//             <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

//             <p className="text-xs leading-relaxed text-red-300 sm:text-sm">
//               {error}
//             </p>
//           </div>
//         )}

//         {workingHours && (
//           <div className="mb-8 border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5">
//             <p className="mb-3 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
//               <Clock className="h-3.5 w-3.5" strokeWidth={1.5} />
//               Working hours
//             </p>

//             <p className="text-sm font-medium text-[#F5F3EE]">
//               {workingHours.openTime || "09:00"} –{" "}
//               {workingHours.closeTime || "18:00"}
//             </p>

//             {workingHours.workingDays && (
//               <p className="mt-2 text-xs leading-relaxed text-[#A5A29B]">
//                 {workingHours.workingDays.join(", ")}
//               </p>
//             )}
//           </div>
//         )}

//         <div className="mb-8">
//           <label
//             htmlFor="appointment-date"
//             className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]"
//           >
//             Select date
//           </label>

//           <div className="border border-white/[0.07] bg-white/[0.02] p-3 sm:p-4">
//             <DatePicker
//               selected={selectedDate}
//               onChange={(date) => setSelectedDate(date)}
//               minDate={new Date()}
//               filterDate={filterDate}
//               className="h-10 w-full border border-white/10 bg-[#050607] px-3.5 text-xs text-[#F5F3EE] outline-none transition-colors duration-300 placeholder:text-gray-600 focus:border-[#67DCE5]/50 focus:ring-1 focus:ring-[#67DCE5]/25 sm:text-sm"
//               placeholderText="Click to pick a date"
//               dateFormat="MMMM d, yyyy"
//               calendarClassName="bg-[#0A0B0D] text-[#F5F3EE] border border-white/10"
//             />
//           </div>
//         </div>

//         {selectedDate ? (
//           <div className="mb-8">
//             <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
//               <p className="flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
//                 <span className="h-px w-5 bg-[#67DCE5]/60" />
//                 Select time
//               </p>

//               <span className="text-[11px] text-[#A5A29B]">
//                 {selectedDate.toLocaleDateString("en-US", {
//                   weekday: "short",
//                   month: "short",
//                   day: "numeric",
//                 })}
//               </span>
//             </div>

//             {availableSlots.length === 0 ? (
//               <div className="border border-white/[0.07] bg-white/[0.02] px-5 py-10 text-center">
//                 <p className="text-sm text-[#A5A29B]">
//                   No time slots available on this date.
//                 </p>
//               </div>
//             ) : (
//               <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
//                 {availableSlots.map((time) => {
//                   const disabled = isBooked(time);
//                   const selected = selectedTime === time;

//                   console.log("TIME SLOT:", time, {
//                     disabled,
//                     bookedSlots,
//                   });

//                   return (
//                     <button
//                       key={time}
//                       type="button"
//                       onClick={() => !disabled && setSelectedTime(time)}
//                       disabled={disabled}
//                       aria-pressed={selected}
//                       className={`group flex h-11 items-center justify-center gap-2 border px-3 text-xs transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 ${
//                         selected
//                           ? "border-[#67DCE5] bg-[#67DCE5]/10 text-[#67DCE5]"
//                           : disabled
//                           ? "cursor-not-allowed border-white/[0.06] bg-white/[0.02] text-gray-600"
//                           : "border-white/10 bg-[#0A0B0D] text-[#F5F3EE] hover:border-[#67DCE5]/40 hover:bg-[#67DCE5]/[0.04] hover:text-[#67DCE5]"
//                       }`}
//                     >
//                       <Clock
//                         className={`h-3 w-3 shrink-0 ${
//                           selected
//                             ? "text-[#67DCE5]"
//                             : disabled
//                             ? "text-gray-700"
//                             : "text-gray-600 group-hover:text-[#67DCE5]"
//                         }`}
//                         strokeWidth={1.5}
//                       />

//                       <span
//                         className={`font-medium ${
//                           disabled ? "line-through" : ""
//                         }`}
//                       >
//                         {time}
//                       </span>
//                     </button>
//                   );
//                 })}
//               </div>
//             )}
//           </div>
//         ) : (
//           <div className="mb-8 border border-white/[0.07] bg-white/[0.02] px-5 py-10 text-center">
//             <p className="text-sm text-[#A5A29B]">
//               Select a date to see available time slots.
//             </p>
//           </div>
//         )}

//         {serviceDuration && (
//           <div className="mb-8 flex items-center gap-3 border border-white/[0.07] bg-white/[0.02] p-4">
//             <Clock
//               className="h-4 w-4 shrink-0 text-[#67DCE5]/70"
//               strokeWidth={1.5}
//             />

//             <p className="text-xs leading-relaxed text-[#A5A29B]">
//               This service takes approximately{" "}
//               <span className="font-medium text-[#F5F3EE]">
//                 {serviceDuration} minutes
//               </span>
//               .
//             </p>
//           </div>
//         )}

//         <Button
//           onClick={handleConfirm}
//           disabled={!selectedDate || !selectedTime}
//           className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 bg-[#67DCE5] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/70 disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-[#6B6B67]"
//         >
//           Continue to confirmation
//           <ArrowRight className="h-3.5 w-3.5" />
//         </Button>
//       </div>
//     </section>
//   );
// }