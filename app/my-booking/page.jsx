"use client";

import { useRouter } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import {
  Calendar,
  Clock,
  User,
  Scissors,
  X,
  ArrowLeft,
  MapPin,
  AlertCircle,
  Loader,
  Star,
  CheckCircle2,
  Info,
  Sparkles,
  BadgeCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";

// TEMP: socket.io temporarily disabled
// import { io } from "socket.io-client";

axios.defaults.baseURL = `${process.env.NEXT_PUBLIC_API_URL}`;

// TEMP: socket variable temporarily disabled
// let socket;

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);

  const [cancelReason, setCancelReason] = useState("");
  const [cancelError, setCancelError] = useState("");

  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleStart, setRescheduleStart] = useState("");
  const [rescheduleEnd, setRescheduleEnd] = useState("");
  const [rescheduleReason, setRescheduleReason] = useState("");
  const [rescheduleError, setRescheduleError] = useState("");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [reviewError, setReviewError] = useState("");

  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchBookings = async () => {
      setLoading(true);
      setError("");
      try {
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");

        if (!token || !userId) {
          router.push("/auth/login");
          return;
        }

        const response = await axios.get("/api/bookings/user", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        });

        const { success, data } = response.data;

        if (!success) {
          setError("Failed to load bookings");
          setLoading(false);
          return;
        }

        const bookingLength = data.length;
        localStorage.setItem("userBookings", bookingLength.toString());

        const transformedBookings = data.map((booking) => ({
          id: booking._id,
          bookingNumber: booking.bookingNumber,
          shopName: booking.shopId?.shopName || "Unknown Shop",
          shopLocation: booking.shopId?.location?.address || "Unknown Location",
          date: new Date(booking.bookingDate).toLocaleDateString("en-GB"),
          time: booking.bookingTime,
          service: booking.serviceName,
          price: `₹${booking.finalAmount || booking.amount}`,
          status: booking.status,
          paymentStatus: booking.paymentStatus,
          rating: booking.rating,
          review: booking.review,
          isReviewed: booking.isReviewed,
          createdAt: booking.createdAt,
          bookingData: booking,
        }));

        setBookings(transformedBookings);

        // TEMP: socket connection and booking update listener temporarily disabled
        // if (!socket) {
        //   socket = io(`${process.env.NEXT_PUBLIC_API_URL}`, {
        //     transports: ["websocket"],
        //   });

        //   socket.on("connect", () => {
        //     socket.emit("joinUserRoom", userId);
        //     console.log("🔌 MyBookings socket connected, joined:", userId);
        //   });

        //   socket.on("bookingUpdate", (payload) => {
        //     console.log("🔔 bookingUpdate (bookings page):", payload);
        //     const {
        //       bookingId,
        //       type,
        //       newDate,
        //       newTime,
        //       rating,
        //       review,
        //       message,
        //     } = payload;

        //     setBookings((prev) =>
        //       prev.map((b) => {
        //         if (b.id !== bookingId) return b;

        //         if (type === "cancelled") {
        //           return { ...b, status: "cancelled" };
        //         }
        //         if (type === "rescheduled") {
        //           return {
        //             ...b,
        //             date: new Date(newDate).toLocaleDateString("en-GB"),
        //             time: newTime,
        //           };
        //         }
        //         if (type === "review") {
        //           return { ...b, isReviewed: true, rating, review };
        //         }
        //         return b;
        //       }),
        //     );
        //     window.dispatchEvent(
        //       new CustomEvent("bb-booking-update", { detail: payload }),
        //     );
        //     if (message) showToast(message, "info");
        //   });
        // }
      } catch (err) {
        if (err.response?.status === 401) {
          router.push("/auth/login");
        } else {
          setError("Unable to load bookings. Please try again.");
          console.error("Fetch bookings error:", err);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();

    return () => {
      // TEMP: socket disconnect temporarily disabled
      // if (socket) {
      //   socket.disconnect();
      //   socket = undefined;
      // }
    };
  }, [router]);

  const handleViewDetails = (booking) => {
    setSelectedBooking(booking.bookingData);
    setShowDetails(true);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedBooking(null);
  };

  const openCancelModal = (booking) => {
    setSelectedBooking(booking.bookingData || booking);
    setCancelReason("");
    setCancelError("");
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    if (actionLoading) return;
    setShowCancelModal(false);
    setCancelReason("");
    setCancelError("");
  };

  const submitCancel = async () => {
    if (!cancelReason.trim()) {
      setCancelError("Cancellation reason is required");
      return;
    }
    setCancelError("");
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `/api/bookings/${selectedBooking._id || selectedBooking.id}/cancel`,
        { cancellationReason: cancelReason },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.success) {
        const bookingId = selectedBooking._id || selectedBooking.id;
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId ? { ...b, status: "cancelled" } : b,
          ),
        );
        showToast("Booking cancelled successfully", "success");
        closeCancelModal();
        setShowDetails(false);
      } else {
        setCancelError(response.data.message || "Failed to cancel booking");
      }
    } catch (err) {
      console.error("Cancel error:", err);
      setCancelError("Failed to cancel booking");
    } finally {
      setActionLoading(false);
    }
  };

  const openRescheduleModal = (booking) => {
    setSelectedBooking(booking.bookingData || booking);
    setRescheduleDate("");
    setRescheduleStart("");
    setRescheduleEnd("");
    setRescheduleReason("");
    setRescheduleError("");
    setShowRescheduleModal(true);
  };

  const closeRescheduleModal = () => {
    if (actionLoading) return;
    setShowRescheduleModal(false);
    setRescheduleDate("");
    setRescheduleStart("");
    setRescheduleEnd("");
    setRescheduleReason("");
    setRescheduleError("");
  };

  const submitReschedule = async () => {
    if (!rescheduleDate) {
      setRescheduleError("Please select a date");
      return;
    }
    if (!rescheduleStart || !rescheduleEnd) {
      setRescheduleError("Please select both start and end time");
      return;
    }

    setRescheduleError("");
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        `/api/bookings/${selectedBooking._id || selectedBooking.id}/reschedule`,
        {
          newDate: rescheduleDate,
          newTime: {
            startTime: rescheduleStart,
            endTime: rescheduleEnd,
          },
          reason: rescheduleReason,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.success) {
        const updated = response.data.data;
        const bookingId = updated._id;

        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  date: new Date(updated.bookingDate).toLocaleDateString(
                    "en-GB",
                  ),
                  time: updated.bookingTime,
                }
              : b,
          ),
        );

        showToast("Booking rescheduled successfully", "success");
        closeRescheduleModal();
        setShowDetails(false);
      } else {
        setRescheduleError(
          response.data.message || "Failed to reschedule booking",
        );
      }
    } catch (err) {
      console.error("Reschedule error:", err);
      setRescheduleError("Failed to reschedule booking");
    } finally {
      setActionLoading(false);
    }
  };

  const openReviewModal = (booking) => {
    setSelectedBooking(booking.bookingData || booking);
    setReviewRating(5);
    setReviewText("");
    setReviewError("");
    setShowReviewModal(true);
  };

  const closeReviewModal = () => {
    if (actionLoading) return;
    setShowReviewModal(false);
    setReviewRating(5);
    setReviewText("");
    setReviewError("");
  };

  const submitReview = async () => {
    if (!reviewRating || reviewRating < 1 || reviewRating > 5) {
      setReviewError("Rating must be between 1 and 5");
      return;
    }
    if (!reviewText.trim()) {
      setReviewError("Please write a short review");
      return;
    }

    setReviewError("");
    setActionLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await axios.put(
        `/api/bookings/${selectedBooking._id || selectedBooking.id}/review`,
        {
          rating: reviewRating,
          review: reviewText,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (response.data.success) {
        const bookingId = selectedBooking._id || selectedBooking.id;
        setBookings((prev) =>
          prev.map((b) =>
            b.id === bookingId
              ? {
                  ...b,
                  isReviewed: true,
                  rating: reviewRating,
                  review: reviewText,
                }
              : b,
          ),
        );

        showToast("Review added successfully", "success");
        closeReviewModal();
        setShowDetails(false);
      } else {
        setReviewError(response.data.message || "Failed to add review");
      }
    } catch (err) {
      console.error("Review error:", err);
      setReviewError("Failed to add review");
    } finally {
      setActionLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "confirmed":
        return "bg-emerald-500/10 text-emerald-300 border-emerald-400/25";
      case "completed":
        return "bg-cyan-500/10 text-cyan-300 border-cyan-400/25";
      case "cancelled":
        return "bg-rose-500/10 text-rose-300 border-rose-400/25";
      case "pending":
        return "bg-amber-500/10 text-amber-300 border-amber-400/25";
      default:
        return "bg-white/5 text-neutral-300 border-white/10";
    }
  };

  const handleKeyDown = useCallback(
    (e) => {
      if (e.key === "Escape") {
        if (showCancelModal) closeCancelModal();
        if (showRescheduleModal) closeRescheduleModal();
        if (showReviewModal) closeReviewModal();
        if (showDetails) handleCloseDetails();
      }
    },
    [showCancelModal, showRescheduleModal, showReviewModal, showDetails],
  );

  useEffect(() => {
    if (
      showCancelModal ||
      showRescheduleModal ||
      showReviewModal ||
      showDetails
    ) {
      window.addEventListener("keydown", handleKeyDown);
    } else {
      window.removeEventListener("keydown", handleKeyDown);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    showCancelModal,
    showRescheduleModal,
    showReviewModal,
    showDetails,
    handleKeyDown,
  ]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050607] text-[#F5F5F0] flex items-center justify-center px-4">
        <div className="flex flex-col items-center gap-5">
          <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
            <Loader className="h-7 w-7 animate-spin text-[#67DCE5]" />
          </div>
          <div className="text-center">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-neutral-500">
              BarberBook
            </p>
            <p className="mt-2 text-sm text-neutral-400">
              Loading your bookings...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050607] text-[#F5F5F0]">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(103,220,229,0.07),transparent_65%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100%_88px] opacity-40" />

      {toast && (
        <div className="fixed inset-x-4 top-4 z-[60] flex justify-center sm:inset-x-auto sm:right-6 sm:justify-end">
          <div
            className={`bb-toast flex w-full max-w-sm items-start gap-3 rounded-xl border px-4 py-3 shadow-2xl backdrop-blur-xl sm:w-auto ${
              toast.type === "success"
                ? "border-emerald-400/25 bg-[#08120F]/95 text-emerald-200"
                : toast.type === "info"
                  ? "border-cyan-400/25 bg-[#071318]/95 text-cyan-200"
                  : "border-rose-400/25 bg-[#170B0D]/95 text-rose-200"
            }`}
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current/20 bg-current/10">
              {toast.type === "success" ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : toast.type === "info" ? (
                <Info className="h-4 w-4" />
              ) : (
                <AlertCircle className="h-4 w-4" />
              )}
            </span>
            <p className="pt-1 text-sm leading-5">{toast.message}</p>
          </div>
        </div>
      )}

      <div className="relative mx-auto w-full max-w-6xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <header className="mb-10 sm:mb-14">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="group mb-7 inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm text-neutral-400 transition-colors hover:border-[#67DCE5]/30 hover:bg-[#67DCE5]/[0.06] hover:text-[#67DCE5]"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
            Back
          </button>

          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.32em] text-[#67DCE5]/80">
                Your Personal Space
              </p>
              <h1 className="text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-[#F5F5F0] sm:text-5xl lg:text-6xl">
                My Bookings
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-400 sm:text-base">
                Manage your appointments and grooming experiences.
              </p>
            </div>

            <div className="flex w-full max-w-xs items-center justify-between gap-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-5 py-4 sm:w-auto">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-neutral-500">
                  Total
                </p>
                <p className="mt-1 text-3xl font-semibold text-[#F5F5F0]">
                  {bookings.length}
                </p>
              </div>
              <div className="h-12 w-px bg-white/10" />
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-neutral-500">
                  Appointments
                </p>
                <p className="mt-1 text-sm text-[#67DCE5]">
                  {bookings.length === 1 ? "1 booking" : `${bookings.length} bookings`}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 h-px w-full bg-gradient-to-r from-transparent via-white/12 to-transparent" />
        </header>

        {error && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] p-4 sm:p-5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
            <p className="text-sm leading-6 text-rose-200">{error}</p>
          </div>
        )}

        {bookings.length === 0 ? (
          <section className="bb-card-enter flex min-h-[52vh] flex-col items-center justify-center rounded-3xl border border-white/[0.07] bg-white/[0.015] px-6 py-16 text-center sm:px-10">
            <div className="relative mb-7 flex h-20 w-20 items-center justify-center rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.07]">
              <Scissors className="h-9 w-9 text-[#67DCE5]" />
              <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full border border-white/10 bg-[#08090A]">
                <Sparkles className="h-3.5 w-3.5 text-[#67DCE5]" />
              </span>
            </div>

            <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-neutral-500">
              Start Your Ritual
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-4xl">
              No appointments yet
            </h2>
            <p className="mt-4 max-w-md text-sm leading-6 text-neutral-400 sm:text-base">
              Your next grooming experience is one appointment away. Explore
              trusted barbers and reserve a time that suits you.
            </p>

            <Button
              onClick={() => router.push("/")}
              className="mt-8 h-12 cursor-pointer rounded-full bg-[#67DCE5] px-7 text-sm font-semibold text-[#04191B] transition-all duration-300 hover:bg-[#8AE7EE] hover:shadow-[0_0_0_1px_rgba(103,220,229,0.25),0_18px_40px_-20px_rgba(103,220,229,0.45)]"
            >
              Book an Appointment
            </Button>
          </section>
        ) : (
          <div className="space-y-4 sm:space-y-5">
            {bookings.map((booking) => (
              <article
                key={booking.id}
                className="bb-card-enter group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#08090A] transition-all duration-300 hover:border-[#67DCE5]/25 hover:bg-[#0B0D0F] sm:rounded-3xl"
              >
                <div className="pointer-events-none absolute inset-y-0 left-0 w-px bg-gradient-to-b from-transparent via-[#67DCE5]/30 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                <div className="flex flex-col gap-6 p-5 sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-7">
                  <div className="flex min-w-0 flex-1 items-start gap-4 sm:gap-5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] sm:h-16 sm:w-16">
                      <Scissors className="h-6 w-6 text-[#67DCE5] sm:h-7 sm:w-7" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.22em] text-neutral-500">
                          Ref · {booking.bookingNumber}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${getStatusColor(
                            booking.status,
                          )}`}
                        >
                          {booking.status}
                        </span>
                      </div>

                      <h3 className="mt-3 truncate text-xl font-semibold tracking-[-0.015em] text-[#F5F5F0] sm:text-2xl">
                        {booking.service}
                      </h3>

                      <div className="mt-3 space-y-1.5 text-sm text-neutral-400">
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 shrink-0 text-[#67DCE5]/80" />
                          <span className="truncate">{booking.shopName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-[#67DCE5]/80" />
                          <span className="truncate">
                            {booking.shopLocation}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/[0.06] pt-4 text-sm text-neutral-300">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-[#67DCE5]/80" />
                          <span>{booking.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-[#67DCE5]/80" />
                          <span>
                            {booking.time.startTime} – {booking.time.endTime}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-4 border-t border-white/[0.06] pt-5 lg:min-w-[220px] lg:items-end lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                    <div className="flex w-full items-center justify-between lg:w-auto lg:flex-col lg:items-end lg:gap-1">
                      <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-neutral-500">
                        Amount
                      </span>
                      <span className="text-2xl font-semibold tracking-[-0.02em] text-[#67DCE5] sm:text-3xl">
                        {booking.price}
                      </span>
                    </div>

                    <div className="flex w-full flex-wrap gap-2 lg:w-auto lg:justify-end">
                      <Button
                        onClick={() => handleViewDetails(booking)}
                        className="h-10 flex-1 cursor-pointer rounded-full border border-white/10 bg-white/[0.03] px-4 text-sm text-neutral-200 transition-all duration-300 hover:border-[#67DCE5]/40 hover:bg-[#67DCE5]/[0.08] hover:text-[#67DCE5] sm:flex-none"
                      >
                        Details
                      </Button>

                      {(booking.status === "pending" ||
                        booking.status === "confirmed") && (
                        <Button
                          onClick={() => openRescheduleModal(booking)}
                          disabled={actionLoading}
                          className="h-10 flex-1 cursor-pointer rounded-full border border-cyan-400/20 bg-cyan-400/[0.07] px-4 text-sm text-cyan-200 transition-all duration-300 hover:border-cyan-400/40 hover:bg-cyan-400/[0.12] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                        >
                          Reschedule
                        </Button>
                      )}

                      {booking.status === "pending" && (
                        <Button
                          onClick={() => openCancelModal(booking)}
                          disabled={actionLoading}
                          className="h-10 flex-1 cursor-pointer rounded-full border border-rose-400/20 bg-rose-400/[0.07] px-4 text-sm text-rose-200 transition-all duration-300 hover:border-rose-400/40 hover:bg-rose-400/[0.12] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                        >
                          Cancel
                        </Button>
                      )}

                      {booking.status === "completed" &&
                        !booking.isReviewed && (
                          <Button
                            onClick={() => openReviewModal(booking)}
                            disabled={actionLoading}
                            className="h-10 flex-1 cursor-pointer rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.07] px-4 text-sm text-[#67DCE5] transition-all duration-300 hover:border-[#67DCE5]/40 hover:bg-[#67DCE5]/[0.12] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
                          >
                            Add Review
                          </Button>
                        )}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Details modal */}
        {showDetails && selectedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-6 backdrop-blur-md bb-modal-overlay"
            onClick={handleCloseDetails}
          >
            <div
              className="bb-modal relative my-auto w-full max-w-3xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#08090A]/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,rgba(103,220,229,0.08),transparent_70%)]" />

              <div className="relative max-h-[calc(100vh-3rem)] overflow-y-auto p-6 sm:p-8 lg:p-10">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#67DCE5]/80">
                      Booking Reference
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-3xl">
                      Booking Details
                    </h2>
                    <p className="mt-2 font-mono text-sm text-neutral-500">
                      #{selectedBooking.bookingNumber}
                    </p>
                  </div>

                  <button
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white"
                    onClick={handleCloseDetails}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="my-7 h-px w-full bg-gradient-to-r from-[#67DCE5]/40 via-white/10 to-transparent" />

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
                  <div className="space-y-5">
                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#67DCE5]/15 bg-[#67DCE5]/[0.06]">
                          <Scissors className="h-5 w-5 text-[#67DCE5]" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-500">
                            Services
                          </p>
                          <div className="mt-1.5 space-y-1 text-sm font-medium text-[#F5F5F0]">
                            {selectedBooking?.services?.length > 0 ? (
                              selectedBooking.services.map(
                                (service, index) => (
                                  <p key={index}>
                                    {service.name}{" "}
                                    <span className="font-normal text-neutral-500">
                                      · ₹{service.price}
                                    </span>
                                  </p>
                                ),
                              )
                            ) : (
                              <p className="font-normal text-neutral-500">
                                No services
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03]">
                          <MapPin className="h-5 w-5 text-[#67DCE5]" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-500">
                            Studio
                          </p>
                          <p className="mt-1.5 text-sm font-semibold text-[#F5F5F0]">
                            {selectedBooking.shopId?.shopName}
                          </p>
                          <p className="mt-1 text-sm leading-5 text-neutral-400">
                            {selectedBooking.shopId?.location?.address}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-[#67DCE5]" />
                          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-500">
                            Date
                          </p>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-[#F5F5F0]">
                          {new Date(
                            selectedBooking.bookingDate,
                          ).toLocaleDateString("en-GB")}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-white/[0.06] bg-white/[0.015] p-5">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-[#67DCE5]" />
                          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-500">
                            Time
                          </p>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-[#F5F5F0]">
                          {selectedBooking.bookingTime.startTime} –{" "}
                          {selectedBooking.bookingTime.endTime}
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-[#67DCE5]/15 bg-[#67DCE5]/[0.045] p-5">
                      <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-neutral-400">
                        Total Amount
                      </p>
                      <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[#67DCE5]">
                        ₹{selectedBooking.finalAmount || selectedBooking.amount}
                      </p>
                    </div>

                    <div
                      className={`flex items-start gap-3 rounded-2xl border p-5 ${getStatusColor(
                        selectedBooking.status,
                      )}`}
                    >
                      <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0" />
                      <div>
                        <p className="text-[10px] font-medium uppercase tracking-[0.22em] opacity-80">
                          Booking Status
                        </p>
                        <p className="mt-1.5 text-sm leading-6 text-neutral-200">
                          {selectedBooking.status === "confirmed" &&
                            "Your booking is confirmed! Please arrive 5 minutes early."}
                          {selectedBooking.status === "completed" &&
                            "Thank you for using our service!"}
                          {selectedBooking.status === "cancelled" &&
                            "This booking has been cancelled."}
                          {selectedBooking.status === "pending" &&
                            "Your booking is pending confirmation."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {selectedBooking.status === "completed" &&
                    !selectedBooking.isReviewed && (
                      <Button
                        onClick={() => openReviewModal(selectedBooking)}
                        className="h-11 flex-1 cursor-pointer rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.08] text-sm font-medium text-[#67DCE5] transition-colors hover:bg-[#67DCE5]/[0.14]"
                      >
                        Add Review
                      </Button>
                    )}

                  {(selectedBooking.status === "pending" ||
                    selectedBooking.status === "confirmed") && (
                    <Button
                      onClick={() => openRescheduleModal(selectedBooking)}
                      className="h-11 flex-1 cursor-pointer rounded-full border border-cyan-400/20 bg-cyan-400/[0.07] text-sm font-medium text-cyan-200 transition-colors hover:bg-cyan-400/[0.13]"
                    >
                      Reschedule
                    </Button>
                  )}

                  {selectedBooking.status === "pending" && (
                    <Button
                      onClick={() => openCancelModal(selectedBooking)}
                      className="h-11 flex-1 cursor-pointer rounded-full border border-rose-400/20 bg-rose-400/[0.07] text-sm font-medium text-rose-200 transition-colors hover:bg-rose-400/[0.13]"
                    >
                      Cancel
                    </Button>
                  )}

                  <Button
                    onClick={handleCloseDetails}
                    variant="outline"
                    className="h-11 flex-1 cursor-pointer rounded-full border-white/10 bg-white/[0.03] text-sm font-medium text-neutral-200 transition-colors hover:bg-white/[0.07]"
                  >
                    Close
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cancel modal */}
        {showCancelModal && selectedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-6 backdrop-blur-md bb-modal-overlay"
            onClick={closeCancelModal}
          >
            <div
              className="bb-modal relative my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/[0.08] bg-[#08090A]/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-400/[0.08]">
                      <AlertCircle className="h-5 w-5 text-rose-300" />
                    </span>
                    <div>
                      <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-2xl">
                        Cancel Booking
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-neutral-400">
                        Please provide a reason for cancelling this booking.
                      </p>
                    </div>
                  </div>

                  <button
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:text-white"
                    onClick={closeCancelModal}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-7">
                  <label
                    htmlFor="cancel-reason"
                    className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                  >
                    Cancellation Reason <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    id="cancel-reason"
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    rows={4}
                    className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm leading-6 text-[#F5F5F0] outline-none transition-colors placeholder:text-neutral-600 focus:border-rose-400/45 focus:bg-white/[0.035]"
                    placeholder="E.g., Not available at this time..."
                  />

                  {cancelError && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {cancelError}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeCancelModal}
                    className="h-11 cursor-pointer rounded-full border-white/10 bg-white/[0.03] px-6 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/[0.07]"
                    disabled={actionLoading}
                  >
                    Close
                  </Button>
                  <Button
                    type="button"
                    onClick={submitCancel}
                    disabled={actionLoading}
                    className="h-11 cursor-pointer rounded-full border border-rose-400/25 bg-rose-500/15 px-6 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/25 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader className="h-4 w-4 animate-spin" />
                        Cancelling...
                      </span>
                    ) : (
                      "Confirm Cancel"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reschedule modal */}
        {showRescheduleModal && selectedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-6 backdrop-blur-md bb-modal-overlay"
            onClick={closeRescheduleModal}
          >
            <div
              className="bb-modal relative my-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#08090A]/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#67DCE5]/80">
                      Change Schedule
                    </p>
                    <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-2xl">
                      Reschedule Booking
                    </h2>
                  </div>

                  <button
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:text-white"
                    onClick={closeRescheduleModal}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-7 space-y-5">
                  <div>
                    <label
                      htmlFor="reschedule-date"
                      className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                    >
                      New Date <span className="text-rose-400">*</span>
                    </label>
                    <input
                      id="reschedule-date"
                      type="date"
                      value={rescheduleDate}
                      onChange={(e) => setRescheduleDate(e.target.value)}
                      className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.02] px-4 text-sm text-[#F5F5F0] outline-none transition-colors focus:border-[#67DCE5]/45 focus:bg-white/[0.035] [color-scheme:dark]"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="reschedule-start"
                        className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                      >
                        Start Time <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="reschedule-start"
                        type="time"
                        value={rescheduleStart}
                        onChange={(e) => setRescheduleStart(e.target.value)}
                        className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.02] px-4 text-sm text-[#F5F5F0] outline-none transition-colors focus:border-[#67DCE5]/45 focus:bg-white/[0.035] [color-scheme:dark]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="reschedule-end"
                        className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                      >
                        End Time <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="reschedule-end"
                        type="time"
                        value={rescheduleEnd}
                        onChange={(e) => setRescheduleEnd(e.target.value)}
                        className="h-12 w-full rounded-2xl border border-white/10 bg-white/[0.02] px-4 text-sm text-[#F5F5F0] outline-none transition-colors focus:border-[#67DCE5]/45 focus:bg-white/[0.035] [color-scheme:dark]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reschedule-reason"
                      className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                    >
                      Reason <span className="text-neutral-600">(optional)</span>
                    </label>
                    <textarea
                      id="reschedule-reason"
                      value={rescheduleReason}
                      onChange={(e) => setRescheduleReason(e.target.value)}
                      rows={3}
                      className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm leading-6 text-[#F5F5F0] outline-none transition-colors placeholder:text-neutral-600 focus:border-[#67DCE5]/45 focus:bg-white/[0.035]"
                      placeholder="E.g., Schedule conflict..."
                    />
                  </div>

                  {rescheduleError && (
                    <p className="flex items-center gap-2 text-xs text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {rescheduleError}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeRescheduleModal}
                    className="h-11 cursor-pointer rounded-full border-white/10 bg-white/[0.03] px-6 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/[0.07]"
                    disabled={actionLoading}
                  >
                    Close
                  </Button>
                  <Button
                    type="button"
                    onClick={submitReschedule}
                    disabled={actionLoading}
                    className="h-11 cursor-pointer rounded-full border border-cyan-400/25 bg-cyan-400/15 px-6 text-sm font-semibold text-cyan-100 transition-colors hover:bg-cyan-400/25 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader className="h-4 w-4 animate-spin" />
                        Rescheduling...
                      </span>
                    ) : (
                      "Confirm Reschedule"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Review modal */}
        {showReviewModal && selectedBooking && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-6 backdrop-blur-md bb-modal-overlay"
            onClick={closeReviewModal}
          >
            <div
              className="bb-modal relative my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/[0.08] bg-[#08090A]/95 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#67DCE5]/80">
                      Share Feedback
                    </p>
                    <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-2xl">
                      Add Review
                    </h2>
                  </div>

                  <button
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-neutral-400 transition-colors hover:border-white/20 hover:text-white"
                    onClick={closeReviewModal}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-7 space-y-6">
                  <div>
                    <p className="mb-3 text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400">
                      Rating
                    </p>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                          className="group rounded-full p-1 transition-transform duration-200 hover:scale-110"
                        >
                          <Star
                            className={`h-7 w-7 transition-colors duration-200 ${
                              star <= reviewRating
                                ? "fill-[#67DCE5] text-[#67DCE5]"
                                : "text-neutral-700 group-hover:text-neutral-500"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="review-text"
                      className="mb-2 block text-[11px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                    >
                      Write Your Review <span className="text-rose-400">*</span>
                    </label>
                    <textarea
                      id="review-text"
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      rows={4}
                      className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm leading-6 text-[#F5F5F0] outline-none transition-colors placeholder:text-neutral-600 focus:border-[#67DCE5]/45 focus:bg-white/[0.035]"
                      placeholder="Share your experience..."
                    />
                  </div>

                  {reviewError && (
                    <p className="flex items-center gap-2 text-xs text-rose-300">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {reviewError}
                    </p>
                  )}
                </div>

                <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={closeReviewModal}
                    className="h-11 cursor-pointer rounded-full border-white/10 bg-white/[0.03] px-6 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/[0.07]"
                    disabled={actionLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    onClick={submitReview}
                    disabled={actionLoading}
                    className="h-11 cursor-pointer rounded-full bg-[#67DCE5] px-6 text-sm font-semibold text-[#04191B] transition-all duration-300 hover:bg-[#8AE7EE] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {actionLoading ? (
                      <span className="flex items-center gap-2">
                        <Loader className="h-4 w-4 animate-spin" />
                        Submitting...
                      </span>
                    ) : (
                      "Submit Review"
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <style jsx global>{`
        .bb-card-enter {
          animation: bbCardEnter 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .bb-modal-overlay {
          animation: bbOverlay 0.2s ease-out both;
        }

        .bb-modal {
          animation: bbModal 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        .bb-toast {
          animation: bbToast 0.25s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes bbCardEnter {
          from {
            opacity: 0;
            transform: translateY(14px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes bbOverlay {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes bbModal {
          from {
            opacity: 0;
            transform: translateY(16px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes bbToast {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .bb-card-enter,
          .bb-modal-overlay,
          .bb-modal,
          .bb-toast {
            animation: none;
          }

          * {
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </div>
  );
}