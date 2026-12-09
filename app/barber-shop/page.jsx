"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "framer-motion";
import { Plus, Star, Bell, Search, LogOut, X } from "lucide-react";
// import { io } from "socket.io-client";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};

const STATUS_STYLES = {
  pending: "bg-amber-400 text-amber-300",
  confirmed: "bg-[#67DCE5] text-[#67DCE5]",
  cancelled: "bg-red-400 text-red-300",
  completed: "bg-[#A5A29B] text-[#EDEBE6]",
};

const Eyebrow = ({ children }) => (
  <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80">
    <span className="h-px w-8 bg-[#67DCE5]/60" />
    {children}
  </p>
);

const DetailRow = ({ label, children }) => (
  <div className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] py-3 last:border-b-0">
    <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
      {label}
    </dt>
    <dd className="min-w-0 break-words text-right text-sm text-[#EDEBE6]">
      {children}
    </dd>
  </div>
);

export default function BarberDashboardPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [bookingNumber, setBookingNumber] = useState("");
  const [bookingResult, setBookingResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = (message, type = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const barberId =
    typeof window !== "undefined" ? localStorage.getItem("userId") : null;

  // fetch shops
  useEffect(() => {
    if (!barberId) {
      router.push("/auth/login");
      return;
    }

    let mounted = true;

    async function fetchShops() {
      setLoading(true);
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/barbers/barbershops/${barberId}`,
        );

        if (mounted) setShops(data.success ? data.data : []);
      } catch (error) {
        console.error("Failed to fetch shops:", error);
        setShops([]);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchShops();
    return () => {
      mounted = false;
    };
  }, [barberId, router]);

  // TEMP: socket notifications temporarily disabled
  // useEffect(() => {
  //   if (!barberId) return;
  //
  //   const socket = io(`${process.env.NEXT_PUBLIC_API_URL}`, {
  //     transports: ["websocket"],
  //     withCredentials: true,
  //   });
  //
  //   socket.on("connect", () => {
  //     socket.emit("joinBarberRoom", barberId);
  //   });
  //
  //   socket.on("bookingUpdate", (data) => {
  //     console.log("BOOKING UPDATE RECEIVED:", data);
  //
  //     setNotifications((prev) => [
  //       {
  //         message:
  //           data.message ||
  //           `New booking received from ${data.customerName || "customer"}`,
  //         time: new Date().toLocaleTimeString(),
  //       },
  //       ...prev,
  //     ]);
  //
  //     showToast("🔔 New booking received!");
  //   });
  //
  //   return () => socket.disconnect();
  // }, [barberId]);

  // search booking
  const searchBooking = async () => {
    if (!bookingNumber) {
      setSearchError("Please enter booking number");
      return;
    }

    try {
      setSearchLoading(true);
      setSearchError("");
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/search/${bookingNumber}`,
        {
          headers: {
            Authorization: `Bearer ${token}`, // MUST
          },
        },
      );

      console.log(res);

      setBookingResult(res.data.data);
    } catch (err) {
      setBookingResult(null);
      setSearchError(err?.response?.data?.message || "Booking not found");
    } finally {
      setSearchLoading(false);
    }
  };

  const updateBookingStatus = async (status) => {
    if (!bookingResult) return;

    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
        `${process.env.NEXT_PUBLIC_API_URL}/api/bookings/${bookingResult._id}/status`,
        { status },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        },
      );

      if (res.data?.success) {
        setBookingResult(res.data.data);

        showToast(
          status === "confirmed"
            ? "✅ Booking confirmed!"
            : status === "cancelled"
              ? "❌ Booking cancelled!"
              : status === "completed"
                ? "🎉 Booking completed!"
                : "Booking updated",
        );
      }
    } catch (err) {
      showToast(
        err?.response?.data?.message || "Failed to update booking",
        "error",
      );
    }
  };

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/logout`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      localStorage.clear();
      router.push("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
      localStorage.clear();
      router.push("/auth/login");
    }
  };

  const closeSearchModal = () => {
    setShowSearchModal(false);
    setBookingResult(null);
    setBookingNumber("");
  };

  const fallback = "https://via.placeholder.com/600x300?text=Barbershop";

  const getValidImage = (url) => {
    if (!url) return fallback;

    try {
      const parsed = new URL(url);
      return parsed.protocol === "http:" || parsed.protocol === "https:"
        ? url
        : fallback;
    } catch {
      return fallback;
    }
  };

  const hasUnread = notifications.length > 0;
  const statusStyle =
    STATUS_STYLES[bookingResult?.status] || STATUS_STYLES.completed;

  const ctaPrimary =
    "inline-flex items-center justify-center gap-2 bg-[#67DCE5] px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE]";

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.message}
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            role="status"
            className={`fixed right-4 top-4 z-[9998] flex max-w-[calc(100vw-2rem)] items-center gap-3 border bg-[#0D0F11] px-4 py-3 text-sm text-[#F5F3EE] sm:right-6 sm:top-6 ${
              toast.type === "success"
                ? "border-[#67DCE5]/50"
                : "border-red-400/50"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 ${
                toast.type === "success" ? "bg-[#67DCE5]" : "bg-red-400/80"
              }`}
            />
            <span className="min-w-0 break-words">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        {/* Hero header */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="mb-16 flex flex-col gap-10 sm:mb-20 lg:mb-24 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <motion.div variants={fadeUp}>
              <Eyebrow>BarberBook / Barber Dashboard</Eyebrow>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="text-5xl font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[#F5F3EE] sm:text-6xl lg:text-8xl"
            >
              Your <span className="text-[#67DCE5]">Shops.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-xl text-base leading-relaxed text-[#A5A29B] sm:text-lg"
            >
              Manage your barbershops, explore booking activity, and keep your
              business running smoothly.
            </motion.p>
          </div>

          {/* Actions */}
          <motion.div
            variants={fadeUp}
            className="relative flex flex-wrap items-center gap-3"
          >
            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-expanded={showNotifications}
                onClick={() => setShowNotifications((v) => !v)}
                className={`relative flex h-12 w-12 items-center justify-center border bg-transparent transition-colors duration-300 ${
                  hasUnread
                    ? "border-[#67DCE5]/60 text-[#67DCE5]"
                    : "border-white/10 text-[#A5A29B] hover:border-white/30 hover:text-[#EDEBE6]"
                }`}
              >
                <Bell className="h-[18px] w-[18px]" strokeWidth={1.5} />
                {hasUnread && (
                  <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center bg-[#67DCE5] px-1 text-[10px] font-bold text-[#04191B]">
                    {notifications.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute right-0 top-[calc(100%+12px)] z-50 w-[min(20rem,calc(100vw-2.5rem))] border border-white/10 bg-[#0D0F11] sm:w-80"
                  >
                    <div className="border-b border-white/[0.07] px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80">
                      Notifications
                    </div>
                    <div className="max-h-72 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-5 py-10 text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                          You&apos;re all caught up.
                        </div>
                      ) : (
                        notifications.map((n, i) => (
                          <div
                            key={i}
                            className="border-b border-white/[0.07] px-5 py-4 text-sm leading-relaxed text-[#EDEBE6] last:border-b-0"
                          >
                            {n.message}
                            <div className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-[#A5A29B]">
                              {n.time}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Search Booking */}
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              onClick={() => setShowSearchModal(true)}
              className="inline-flex h-12 items-center gap-2.5 border border-white/10 px-5 text-sm font-medium text-[#EDEBE6] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#67DCE5]"
            >
              <Search className="h-4 w-4" strokeWidth={1.5} />
              Search Booking
            </motion.button>

            {/* Add Shop */}
            <Link
              href="/barber-shop-registration"
              className={`${ctaPrimary} h-12 py-0`}
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Add Shop
            </Link>

            {/* Logout */}
            <motion.button
              type="button"
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              onClick={handleLogout}
              className="inline-flex h-12 items-center gap-2.5 border border-white/10 px-5 text-sm font-medium text-[#A5A29B] transition-colors duration-300 hover:border-red-400/50 hover:text-red-300"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.5} />
              Sign Out
            </motion.button>
          </motion.div>
        </motion.div>

        {/* Shops section */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={stagger}
          className="mb-10 border-t border-white/[0.07] pt-12 sm:mb-14 sm:pt-16"
        >
          <motion.div variants={fadeUp}>
            <Eyebrow>Your Business Locations</Eyebrow>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="text-3xl font-bold uppercase leading-[1.02] tracking-[-0.03em] text-[#F5F3EE] sm:text-4xl lg:text-6xl"
          >
            Manage your shops.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="mt-5 max-w-lg text-base leading-relaxed text-[#A5A29B]"
          >
            Every location, all in one place.
          </motion.p>
        </motion.div>

        {loading ? (
          <div className="border-y border-white/[0.07] py-20 text-center text-xs font-semibold uppercase tracking-[0.28em] text-[#A5A29B]">
            Loading shops...
          </div>
        ) : shops.length === 0 ? (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="border border-white/[0.07] bg-[#0D0F11] px-6 py-16 sm:px-12 sm:py-20"
          >
            <motion.div variants={fadeUp}>
              <Eyebrow>Get Started</Eyebrow>
            </motion.div>
            <motion.h3
              variants={fadeUp}
              className="max-w-2xl text-3xl font-bold uppercase leading-[1.04] tracking-[-0.03em] text-[#F5F3EE] sm:text-4xl lg:text-5xl"
            >
              Your first shop starts here.
            </motion.h3>
            <motion.p
              variants={fadeUp}
              className="mt-5 max-w-lg text-base leading-relaxed text-[#A5A29B]"
            >
              Register your barbershop and start managing your business with
              BarberBook.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-10">
              <Link href="/barber-shop-registration" className={ctaPrimary}>
                Add your first shop
              </Link>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.08 } },
            }}
            className="grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3"
          >
            {shops.map((shop) => (
              <motion.article
                key={shop._id}
                variants={fadeUp}
                className="group min-w-0"
              >
                <Link
                  href={`/barber-shop/${shop._id}`}
                  className="block h-full focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-4 focus-visible:outline-[#67DCE5]"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/[0.07] bg-[#0D0F11]">
                    <img
                      src={getValidImage(shop.image?.url)}
                      alt={shop.shopName}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = fallback;
                      }}
                      className="h-full w-full object-cover opacity-70 grayscale transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-100 group-hover:grayscale-0"
                    />
                  </div>

                  <div className="pt-6">
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-2xl font-bold leading-tight tracking-[-0.015em] text-[#F5F3EE]">
                          {shop.shopName}
                        </h3>
                        <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                          {shop.location?.city || "Unknown city"}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5 pt-1.5 text-[#67DCE5]">
                        <Star
                          className="h-4 w-4"
                          strokeWidth={1.5}
                          fill="currentColor"
                        />
                        <span className="text-sm font-semibold text-[#EDEBE6]">
                          {(shop.ratings?.average || 0).toFixed(1)}
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-[#A5A29B] sm:text-base">
                      {shop.description || "No description available"}
                    </p>

                    <div className="mt-6 border-t border-white/[0.07] pt-4">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/75">
                        Address
                      </p>
                      <p className="mt-1.5 break-words text-sm text-[#A5A29B]">
                        {shop.location?.address}
                      </p>
                    </div>

                    <div className="mt-6 h-px w-10 bg-white/10 transition-all duration-500 group-hover:w-16 group-hover:bg-[#67DCE5]/70" />
                  </div>
                </Link>
              </motion.article>
            ))}
          </motion.div>
        )}
      </div>

      {/* Search Booking Modal */}
      <AnimatePresence>
        {showSearchModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto border border-white/10 bg-[#0D0F11] p-6 sm:p-10"
            >
              {/* Header */}
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <Eyebrow>Booking Management</Eyebrow>
                  <h2 className="text-3xl font-bold uppercase leading-[1.02] tracking-[-0.03em] text-[#F5F3EE] sm:text-4xl">
                    Find a <span className="text-[#67DCE5]">booking.</span>
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-[#A5A29B]">
                    Enter a booking reference to view and manage its status.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Close"
                  onClick={closeSearchModal}
                  className="shrink-0 p-1 text-[#A5A29B] transition-colors duration-300 hover:text-[#F5F3EE]"
                >
                  <X className="h-5 w-5" strokeWidth={1.5} />
                </button>
              </div>

              {/* Input */}
              <div className="w-full">
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    placeholder="Enter booking number (e.g. BK0001)"
                    value={bookingNumber}
                    onChange={(e) => setBookingNumber(e.target.value)}
                    className="min-w-0 flex-1 border border-white/10 bg-[#08090A] px-4 py-3.5 text-sm text-[#F5F3EE] placeholder:text-[#A5A29B]/60 transition-colors duration-300 focus:border-[#67DCE5]/70 focus:outline-none"
                  />

                  <button
                    type="button"
                    onClick={searchBooking}
                    disabled={searchLoading}
                    className="inline-flex min-w-32 items-center justify-center gap-2 bg-[#67DCE5] px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {searchLoading ? (
                      <>
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#04191B] border-t-transparent" />
                        Searching
                      </>
                    ) : (
                      "Search"
                    )}
                  </button>
                </div>

                {searchError && (
                  <p className="mt-4 border-l-2 border-red-400/70 pl-3 text-sm text-red-300">
                    {searchError}
                  </p>
                )}
              </div>

              {/* Booking Result */}
              {bookingResult && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-8 border border-white/[0.07] bg-[#08090A] p-5 sm:p-6"
                >
                  <p className="mb-2 text-xs font-semibold tracking-[0.22em] text-[#67DCE5]/75">
                    BOOKING
                  </p>
                  <p className="mb-4 break-words text-2xl font-bold tracking-[-0.015em] text-[#F5F3EE]">
                    {bookingResult.bookingNumber}
                  </p>

                  <dl>
                    <DetailRow label="Shop">
                      {bookingResult.shopId?.shopName || "N/A"}
                    </DetailRow>
                    <DetailRow label="Customer">
                      {bookingResult.userId?.name}
                    </DetailRow>
                    <DetailRow label="Date">
                      {new Date(bookingResult.bookingDate).toLocaleDateString()}
                    </DetailRow>
                    <DetailRow label="Time">
                      {bookingResult.bookingTime?.startTime}
                    </DetailRow>
                    <DetailRow label="Status">
                      <span
                        className={`inline-flex items-center gap-2 font-semibold uppercase tracking-[0.12em] ${
                          statusStyle.split(" ")[1]
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 ${statusStyle.split(" ")[0]}`}
                        />
                        {bookingResult.status}
                      </span>
                    </DetailRow>
                  </dl>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    {bookingResult.status !== "confirmed" &&
                      bookingResult.status !== "cancelled" &&
                      bookingResult.status !== "completed" && (
                        <motion.button
                          type="button"
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.98 }
                          }
                          onClick={() => updateBookingStatus("confirmed")}
                          className="flex-1 bg-[#67DCE5] px-4 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE]"
                        >
                          Confirm
                        </motion.button>
                      )}

                    {bookingResult.status !== "cancelled" &&
                      bookingResult.status !== "completed" && (
                        <motion.button
                          type="button"
                          whileTap={
                            prefersReducedMotion ? undefined : { scale: 0.98 }
                          }
                          onClick={() => updateBookingStatus("cancelled")}
                          className="flex-1 border border-red-400/50 px-4 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-red-300 transition-colors duration-300 hover:bg-red-400/10"
                        >
                          Reject
                        </motion.button>
                      )}

                    {bookingResult.status === "confirmed" && (
                      <motion.button
                        type="button"
                        whileTap={
                          prefersReducedMotion ? undefined : { scale: 0.98 }
                        }
                        onClick={() => updateBookingStatus("completed")}
                        className="flex-1 border border-[#67DCE5]/60 px-4 py-3 text-sm font-semibold uppercase tracking-[0.08em] text-[#67DCE5] transition-colors duration-300 hover:bg-[#67DCE5]/10"
                      >
                        Complete
                      </motion.button>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}