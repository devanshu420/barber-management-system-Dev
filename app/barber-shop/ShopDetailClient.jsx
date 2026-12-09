"use client";

import React, { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  Edit2,
  Save,
  X,
  Users,
  Calendar,
  Check,
  Trash2,
  CheckCircle,
} from "lucide-react";

const API_BASE = `${process.env.NEXT_PUBLIC_API_URL}/api`;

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

const STATUS_DOT = {
  completed: "bg-[#A5A29B]",
  confirmed: "bg-[#67DCE5]",
  cancelled: "bg-red-400",
  pending: "bg-amber-400",
};

const STATUS_TEXT = {
  completed: "text-[#EDEBE6]",
  confirmed: "text-[#67DCE5]",
  cancelled: "text-red-300",
  pending: "text-amber-300",
};

const inputCls =
  "w-full border border-white/10 bg-[#08090A] px-4 py-3 text-sm text-[#F5F3EE] placeholder:text-[#A5A29B]/60 transition-colors duration-300 focus:border-[#67DCE5]/70 focus:outline-none";

const labelCls =
  "mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]";

const btnPrimary =
  "inline-flex items-center justify-center gap-2 bg-[#67DCE5] px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] disabled:cursor-not-allowed disabled:opacity-50";

const btnOutline =
  "inline-flex items-center justify-center gap-2 border border-white/10 px-5 py-3.5 text-sm font-medium text-[#EDEBE6] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#67DCE5]";

const Eyebrow = ({ children }) => (
  <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80">
    <span className="h-px w-8 bg-[#67DCE5]/60" />
    {children}
  </p>
);

const SectionHead = ({ eyebrow, children, right }) => (
  <motion.div
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.25 }}
    variants={stagger}
    className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between"
  >
    <div>
      <motion.div variants={fadeUp}>
        <Eyebrow>{eyebrow}</Eyebrow>
      </motion.div>
      <motion.h2
        variants={fadeUp}
        className="text-3xl font-bold uppercase leading-[1.02] tracking-[-0.03em] text-[#F5F3EE] sm:text-4xl lg:text-5xl"
      >
        {children}
      </motion.h2>
    </div>
    {right && (
      <motion.div
        variants={fadeUp}
        className="text-xs font-semibold uppercase tracking-[0.22em] text-[#67DCE5]"
      >
        {right}
      </motion.div>
    )}
  </motion.div>
);

const FieldBlock = ({ label, children }) => (
  <div className="border-t border-white/[0.07] py-8">
    <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/75">
      {label}
    </h3>
    {children}
  </div>
);

export default function ShopDetailClient() {
  const params = useParams();
  const shopId = params?.shopId;
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [shop, setShop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({});

  const [showBookings, setShowBookings] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [updatingBookingId, setUpdatingBookingId] = useState(null);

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

  useEffect(() => {
    async function fetchShop() {
      if (!shopId) {
        setError("No shop ID provided");
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${API_BASE}/barbers/shops/${shopId}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        if (res.data?.success) {
          const shopFromRes = res.data.data;
          setShop(shopFromRes);
          setFormData(shopFromRes);
        } else {
          setError(res.data?.message || "Failed to fetch shop");
        }
      } catch (err) {
        console.error("fetchShop error:", err);
        setError(
          err?.response?.data?.message || err.message || "Failed to fetch shop"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchShop();
  }, [shopId]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFormData((prev) => ({
      ...prev,
      imageFile: file,
    }));

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const fetchBookings = async () => {
    setBookingsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE}/bookings/shop/${shopId}`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (res.data?.success) {
        setBookings(res.data.data || []);
      } else {
        setBookings([]);
        showToast(res.data?.message || "No bookings available", "info");
      }
    } catch (err) {
      console.error("fetchBookings error:", err);
      setBookings([]);

      if (err.code === "ERR_NETWORK") {
        showToast(
          `Network error: ensure backend is running on ${process.env.NEXT_PUBLIC_API_URL}`,
          "error"
        );
      } else if (err.response?.status === 404) {
        showToast("Bookings API not found. Check backend routes.", "error");
      } else {
        showToast(
          err.response?.data?.message || "Failed to load bookings",
          "error"
        );
      }
    } finally {
      setBookingsLoading(false);
    }
  };

  const handleToggleBookings = () => {
    if (!showBookings) fetchBookings();
    setShowBookings((s) => !s);
  };

  const handleBookingAction = async (bookingId, newStatus) => {
    if (!bookingId) return;

    try {
      setUpdatingBookingId(bookingId);
      const token = localStorage.getItem("token");

      setBookings((prev) =>
        prev.map((b) =>
          b._id === bookingId ? { ...b, status: newStatus } : b
        )
      );

      const res = await axios.put(
        `${API_BASE}/bookings/${bookingId}/status`,
        { status: newStatus },
        {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        }
      );

      if (res.data?.success) {
        showToast(
          newStatus === "confirmed"
            ? "Booking confirmed!"
            : newStatus === "cancelled"
            ? "Booking cancelled!"
            : newStatus === "completed"
            ? "Booking completed!"
            : "Status updated",
          "success"
        );
        fetchBookings();
      } else {
        throw new Error(res.data?.message || "Update failed");
      }
    } catch (err) {
      console.error("handleBookingAction error:", err);
      showToast(
        err?.response?.data?.message || "Failed to update booking",
        "error"
      );
      fetchBookings();
    } finally {
      setUpdatingBookingId(null);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      location: { ...prev.location, [name]: value },
    }));
  };

  const updateServiceField = (index, field, value) => {
    const updated = [...(formData.services || [])];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    setFormData((prev) => ({
      ...prev,
      services: updated,
    }));
  };

  const updateStaffField = (index, field, value) => {
    const updated = [...(formData.staff || [])];
    updated[index] = {
      ...updated[index],
      [field]: value,
    };
    setFormData((prev) => ({
      ...prev,
      staff: updated,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);

    try {
      const token = localStorage.getItem("token");
      const form = new FormData();

      form.append("shopName", formData.shopName || "");
      form.append("description", formData.description || "");
      form.append(
        "location",
        JSON.stringify({
          ...formData.location,
          coordinates: shop?.location?.coordinates || [],
        })
      );
      form.append("services", JSON.stringify(formData.services || []));
      form.append("staff", JSON.stringify(formData.staff || []));

      if (formData.imageFile) {
        form.append("image", formData.imageFile);
      }

      const res = await axios.put(`${API_BASE}/barbers/shops/${shopId}`, form, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data?.success) {
        showToast("Shop updated successfully!", "success");
        setShop(res.data.data);
        setFormData(res.data.data);
        setEditing(false);
        setImagePreview(null);
      } else {
        throw new Error(res.data?.message || "Update failed");
      }
    } catch (err) {
      console.error(err);
      showToast(
        err?.response?.data?.message || "Error updating shop",
        "error"
      );
    } finally {
      setUpdating(false);
    }
  };

  const statusKey = (status) => {
    const k = status?.toLowerCase();
    return STATUS_DOT[k] ? k : null;
  };

  const tap = prefersReducedMotion ? undefined : { scale: 0.98 };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08090A] px-4">
        <motion.div
          animate={prefersReducedMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-center text-xs font-semibold uppercase tracking-[0.28em] text-[#A5A29B]"
        >
          Loading shop details...
        </motion.div>
      </div>
    );
  }

  if (error || !shop) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#08090A] px-5 text-[#EDEBE6]">
        <div className="w-full max-w-md border border-white/10 bg-[#0D0F11] p-8 sm:p-10">
          <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-red-300/80">
            <span className="h-px w-8 bg-red-300/60" />
            Error
          </p>
          <h1 className="text-3xl font-bold uppercase leading-[1.02] tracking-[-0.03em] text-[#F5F3EE]">
            Something went wrong.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#A5A29B]">
            {error || "Shop not found"}
          </p>
          <p className="mt-3 break-all text-[11px] uppercase tracking-[0.18em] text-[#A5A29B]">
            Shop ID: <span className="text-[#67DCE5]">{shopId}</span>
          </p>
          <button
            onClick={() => router.back()}
            className={`${btnPrimary} mt-8`}
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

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
            className={`fixed right-4 top-4 z-[9998] flex max-w-[calc(100vw-2rem)] items-center gap-3 border bg-[#0D0F11] px-4 py-3 text-sm text-[#F5F3EE] sm:right-6 sm:top-6 sm:max-w-md ${
              toast.type === "success" || toast.type === "info"
                ? "border-[#67DCE5]/50"
                : "border-red-400/50"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 shrink-0 ${
                toast.type === "success" || toast.type === "info"
                  ? "bg-[#67DCE5]"
                  : "bg-red-400/80"
              }`}
            />
            <span className="min-w-0 break-words">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 sm:py-16 lg:px-10 lg:py-20">
        {/* Top bar */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          className="mb-14 flex flex-col gap-4 sm:mb-20 sm:flex-row sm:items-center sm:justify-between"
        >
          <button
            onClick={() => router.back()}
            className="group inline-flex w-fit items-center gap-2.5 border-b border-white/15 pb-1.5 text-sm font-medium text-[#EDEBE6] transition-colors duration-300 hover:border-[#67DCE5]/70"
          >
            <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:text-[#67DCE5]" />
            Back to shops
          </button>

          <div className="flex flex-col gap-3 sm:flex-row">
            <motion.button
              whileTap={tap}
              onClick={handleToggleBookings}
              className={`${btnOutline} ${
                showBookings ? "border-[#67DCE5]/60 text-[#67DCE5]" : ""
              }`}
            >
              <Calendar className="h-4 w-4" strokeWidth={1.5} />
              {showBookings ? "Hide bookings" : "View bookings"}
            </motion.button>

            <motion.button
              whileTap={tap}
              onClick={() => setEditing((s) => !s)}
              className={editing ? btnOutline : btnPrimary}
            >
              {editing ? (
                <>
                  <X className="h-4 w-4" strokeWidth={1.5} />
                  Cancel edit
                </>
              ) : (
                <>
                  <Edit2 className="h-4 w-4" strokeWidth={1.5} />
                  Edit shop
                </>
              )}
            </motion.button>
          </div>
        </motion.div>

        {/* Hero */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="mb-16 flex flex-col gap-10 sm:mb-20 lg:mb-24 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="min-w-0 max-w-4xl">
            <motion.div variants={fadeUp}>
              <Eyebrow>BarberBook / Shop Details</Eyebrow>
            </motion.div>
            <motion.h1
              variants={fadeUp}
              className="break-words text-4xl font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[#F5F3EE] sm:text-6xl lg:text-7xl"
            >
              {shop.shopName}
            </motion.h1>
            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-xl text-base leading-relaxed text-[#A5A29B] sm:text-lg"
            >
              Manage details and bookings for this barbershop.
            </motion.p>
          </div>

          <motion.div
            variants={fadeUp}
            className="flex gap-10 border-t border-white/[0.07] pt-6 lg:border-t-0 lg:pt-0"
          >
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                <Users className="h-3.5 w-3.5 text-[#67DCE5]" strokeWidth={1.5} />
                Staff
              </p>
              <p className="mt-2 text-4xl font-bold tracking-[-0.03em] text-[#F5F3EE]">
                {shop.staff?.length || 0}
              </p>
            </div>
            <div>
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                <Calendar className="h-3.5 w-3.5 text-[#67DCE5]" strokeWidth={1.5} />
                Services
              </p>
              <p className="mt-2 text-4xl font-bold tracking-[-0.03em] text-[#F5F3EE]">
                {shop.services?.length || 0}
              </p>
            </div>
          </motion.div>
        </motion.div>

        {/* Shop details */}
        {!showBookings && (
          <div>
            <SectionHead eyebrow="Your Business">
              Shop <span className="text-[#67DCE5]">details.</span>
            </SectionHead>

            {!editing ? (
              <motion.div
                initial="hidden"
                animate="visible"
                variants={stagger}
              >
                <motion.div
                  variants={fadeUp}
                  className="group relative mb-10 aspect-[16/10] w-full overflow-hidden border border-white/[0.07] bg-[#0D0F11] lg:aspect-[21/9]"
                >
                  <img
                    src={shop?.image?.url || "/placeholder.jpg"}
                    alt="shop"
                    onError={(e) => {
                      e.currentTarget.src = "/placeholder.jpg";
                    }}
                    className="h-full w-full object-cover object-top opacity-70 grayscale transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:opacity-100 group-hover:grayscale-0"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090A] via-[#08090A]/25 to-transparent" />
                </motion.div>

                <motion.div variants={fadeUp} className="grid lg:grid-cols-2 lg:gap-16">
                  <FieldBlock label="Description">
                    <p className="max-w-xl text-base leading-relaxed text-[#A5A29B]">
                      {shop.description || "No description provided."}
                    </p>
                  </FieldBlock>

                  <FieldBlock label="Location">
                    <p className="break-words text-base text-[#EDEBE6]">
                      {shop.location?.address || "N/A"}
                    </p>
                    <p className="mt-1.5 text-sm text-[#A5A29B]">
                      {shop.location?.city || "N/A"},{" "}
                      {shop.location?.state || "N/A"}{" "}
                      {shop.location?.zipCode || ""}
                    </p>
                  </FieldBlock>
                </motion.div>

                <motion.div variants={fadeUp}>
                  <FieldBlock label="Services">
                    {shop.services?.length ? (
                      <div className="grid grid-cols-1 border-t border-white/[0.07] sm:grid-cols-2 lg:grid-cols-3">
                        {shop.services.map((s, i) => (
                          <div
                            key={i}
                            className="group border-b border-white/[0.07] py-6 sm:px-6 sm:[&:nth-child(2n+1)]:pl-0 lg:[&:nth-child(2n+1)]:pl-6 lg:[&:nth-child(3n+1)]:pl-0"
                          >
                            <span className="mb-3 block text-xs font-semibold tracking-[0.22em] text-[#67DCE5]/75">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <p className="text-xl font-bold tracking-[-0.015em] text-[#F5F3EE]">
                              {s.name}
                            </p>
                            <p className="mt-1.5 text-sm text-[#A5A29B]">
                              ₹{s.price} • {s.duration} mins
                            </p>
                            <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#A5A29B]/80">
                              Category: {s.category || "N/A"}
                            </p>
                            <div className="mt-5 h-px w-10 bg-white/10 transition-all duration-500 group-hover:w-16 group-hover:bg-[#67DCE5]/70" />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#A5A29B]">
                        No services added yet.
                      </p>
                    )}
                  </FieldBlock>
                </motion.div>
              </motion.div>
            ) : (
              <motion.form
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                onSubmit={handleSubmit}
                className="border border-white/[0.07] bg-[#0D0F11] px-5 sm:px-10"
              >
                <div className="py-8">
                  <label className={labelCls}>Shop name</label>
                  <input
                    type="text"
                    name="shopName"
                    value={formData.shopName || ""}
                    onChange={handleInputChange}
                    className={inputCls}
                  />
                </div>

                <div className="border-t border-white/[0.07] py-8">
                  <label className={labelCls}>Description</label>
                  <textarea
                    name="description"
                    value={formData.description || ""}
                    onChange={handleInputChange}
                    rows={4}
                    className={`${inputCls} resize-none`}
                  />
                </div>

                <div className="border-t border-white/[0.07] py-8">
                  <h3 className={labelCls}>Location</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {["address", "city", "state", "zipCode"].map((key) => (
                      <input
                        key={key}
                        type="text"
                        name={key}
                        placeholder={key.charAt(0).toUpperCase() + key.slice(1)}
                        value={formData.location?.[key] || ""}
                        onChange={handleLocationChange}
                        className={inputCls}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-4 border-t border-white/[0.07] py-8">
                  <label className={labelCls}>Edit shop image</label>

                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/[0.07] bg-[#08090A] sm:aspect-[21/9]">
                    <img
                      src={
                        imagePreview
                          ? imagePreview
                          : shop?.image?.url
                          ? shop.image.url
                          : "/placeholder.jpg"
                      }
                      alt="preview"
                      onError={(e) => {
                        e.currentTarget.src = "/placeholder.jpg";
                      }}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full text-sm text-[#A5A29B] file:mr-4 file:cursor-pointer file:border file:border-white/10 file:bg-transparent file:px-4 file:py-2.5 file:text-xs file:font-semibold file:uppercase file:tracking-[0.12em] file:text-[#EDEBE6] hover:file:border-[#67DCE5]/70 hover:file:text-[#67DCE5]"
                  />
                </div>

                <div className="border-t border-white/[0.07] py-8">
                  <h3 className={labelCls}>Services</h3>

                  <div className="space-y-3">
                    {(formData.services || []).map((service, index) => (
                      <div
                        key={index}
                        className="space-y-3 border border-white/[0.07] bg-[#08090A] p-4"
                      >
                        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
                          <input
                            type="text"
                            placeholder="Service name"
                            value={service.name || ""}
                            onChange={(e) =>
                              updateServiceField(index, "name", e.target.value)
                            }
                            className={inputCls}
                          />
                          <input
                            type="number"
                            placeholder="Price (₹)"
                            value={service.price || ""}
                            onChange={(e) =>
                              updateServiceField(index, "price", e.target.value)
                            }
                            className={inputCls}
                          />
                          <input
                            type="number"
                            placeholder="Duration (mins)"
                            value={service.duration || ""}
                            onChange={(e) =>
                              updateServiceField(index, "duration", e.target.value)
                            }
                            className={inputCls}
                          />
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              const updated = (formData.services || []).filter(
                                (_, i) => i !== index
                              );
                              setFormData((prev) => ({
                                ...prev,
                                services: updated,
                              }));
                            }}
                            className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A5A29B] transition-colors duration-300 hover:text-red-300"
                          >
                            Delete Service
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        services: [
                          ...(prev.services || []),
                          { name: "", price: "", duration: "", category: "" },
                        ],
                      }))
                    }
                    className="mt-4 border-b border-white/15 pb-1 text-sm font-medium text-[#67DCE5] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#8FE7EE]"
                  >
                    + Add Service
                  </button>
                </div>

                <div className="border-t border-white/[0.07] py-8">
                  <h3 className={labelCls}>Staff</h3>

                  <div className="space-y-3">
                    {(formData.staff || []).map((member, index) => (
                      <div
                        key={index}
                        className="space-y-3 border border-white/[0.07] bg-[#08090A] p-4"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                          <input
                            type="text"
                            placeholder="Name"
                            value={member.name || ""}
                            onChange={(e) =>
                              updateStaffField(index, "name", e.target.value)
                            }
                            className={inputCls}
                          />
                          <input
                            type="text"
                            placeholder="Phone"
                            value={member.phone || ""}
                            onChange={(e) =>
                              updateStaffField(index, "phone", e.target.value)
                            }
                            className={inputCls}
                          />
                        </div>

                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              const updated = (formData.staff || []).filter(
                                (_, i) => i !== index
                              );
                              setFormData((prev) => ({
                                ...prev,
                                staff: updated,
                              }));
                            }}
                            className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A5A29B] transition-colors duration-300 hover:text-red-300"
                          >
                            Remove Staff
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        staff: [...(prev.staff || []), { name: "", phone: "" }],
                      }))
                    }
                    className="mt-4 border-b border-white/15 pb-1 text-sm font-medium text-[#67DCE5] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#8FE7EE]"
                  >
                    + Add Staff
                  </button>
                </div>

                <div className="flex flex-col gap-3 border-t border-white/[0.07] py-8 sm:flex-row">
                  <button
                    type="submit"
                    disabled={updating}
                    className={`${btnPrimary} flex-1`}
                  >
                    <Save className="h-4 w-4" strokeWidth={1.75} />
                    {updating ? "Saving..." : "Save changes"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setImagePreview(null);
                      setFormData(shop);
                    }}
                    className={`${btnOutline} flex-1 uppercase tracking-[0.08em] font-semibold`}
                  >
                    Cancel
                  </button>
                </div>
              </motion.form>
            )}
          </div>
        )}

        {/* Bookings */}
        {showBookings && (
          <div>
            <SectionHead
              eyebrow="Booking Activity"
              right={`Total: ${bookings.length}`}
            >
              Shop <span className="text-[#67DCE5]">bookings.</span>
            </SectionHead>

            {bookingsLoading ? (
              <motion.div
                animate={prefersReducedMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="border-y border-white/[0.07] py-16 text-center text-xs font-semibold uppercase tracking-[0.28em] text-[#A5A29B]"
              >
                Loading bookings...
              </motion.div>
            ) : bookings.length ? (
              <div className="grid grid-cols-1 gap-px border border-white/[0.07] bg-white/[0.07] lg:grid-cols-2">
                {bookings.map((booking, i) => {
                  const bookingNumberLabel = booking.bookingNumber || "N/A";
                  const key = statusKey(booking.status);
                  const busy = updatingBookingId === booking._id;

                  return (
                    <motion.div
                      key={booking._id || i}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.5,
                        ease: [0.22, 1, 0.36, 1],
                        delay: i * 0.04,
                      }}
                      className="bg-[#08090A] p-6 sm:p-8"
                    >
                      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold tracking-[0.22em] text-[#67DCE5]/75">
                            BOOKING
                          </p>
                          <p className="mt-1.5 break-words text-2xl font-bold tracking-[-0.015em] text-[#F5F3EE]">
                            #{bookingNumberLabel}
                          </p>
                        </div>

                        <span
                          className={`inline-flex w-fit items-center gap-2 border border-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] ${
                            key ? STATUS_TEXT[key] : "text-[#A5A29B]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 ${
                              key ? STATUS_DOT[key] : "bg-[#A5A29B]"
                            }`}
                          />
                          {booking.status
                            ? booking.status.charAt(0).toUpperCase() +
                              booking.status.slice(1)
                            : "Unknown"}
                        </span>
                      </div>

                      <dl className="mb-6">
                        {[
                          [
                            "Service",
                            booking.serviceName || "Service not specified",
                          ],
                          ["Customer", booking.userId?.name || "Customer"],
                          [
                            "Date",
                            booking.bookingDate
                              ? new Date(booking.bookingDate).toLocaleDateString()
                              : "Date not set",
                          ],
                          [
                            "Time",
                            `${booking.bookingTime?.startTime || "N/A"} – ${
                              booking.bookingTime?.endTime || "N/A"
                            }`,
                          ],
                          ...(booking.amount
                            ? [["Amount", `₹${booking.amount}`]]
                            : []),
                        ].map(([label, value]) => (
                          <div
                            key={label}
                            className="flex items-baseline justify-between gap-4 border-b border-white/[0.07] py-2.5 last:border-b-0"
                          >
                            <dt className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                              {label}
                            </dt>
                            <dd className="min-w-0 break-words text-right text-sm text-[#EDEBE6]">
                              {value}
                            </dd>
                          </div>
                        ))}
                      </dl>

                      <div className="flex flex-wrap gap-2">
                        {booking.status !== "confirmed" &&
                          booking.status !== "cancelled" &&
                          booking.status !== "completed" && (
                            <motion.button
                              whileTap={tap}
                              onClick={() =>
                                handleBookingAction(booking._id, "confirmed")
                              }
                              disabled={busy}
                              className="inline-flex items-center gap-1.5 bg-[#67DCE5] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              <Check className="h-3.5 w-3.5" />
                              {busy ? "..." : "Confirm"}
                            </motion.button>
                          )}

                        <motion.button
                          whileTap={tap}
                          onClick={() =>
                            handleBookingAction(booking._id, "cancelled")
                          }
                          disabled={
                            busy ||
                            booking.status === "confirmed" ||
                            booking.status === "completed"
                          }
                          className={`inline-flex items-center gap-1.5 border px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] transition-colors duration-300 ${
                            booking.status === "confirmed" ||
                            booking.status === "completed"
                              ? "cursor-not-allowed border-white/10 text-[#A5A29B]/50"
                              : "border-red-400/50 text-red-300 hover:bg-red-400/10 disabled:cursor-not-allowed disabled:opacity-60"
                          }`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {busy ? "..." : "Cancel"}
                        </motion.button>

                        {booking.status === "confirmed" && (
                          <motion.button
                            whileTap={tap}
                            onClick={() =>
                              handleBookingAction(booking._id, "completed")
                            }
                            disabled={busy}
                            className="inline-flex items-center gap-1.5 border border-[#67DCE5]/60 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.08em] text-[#67DCE5] transition-colors duration-300 hover:bg-[#67DCE5]/10 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            {busy ? "..." : "Complete"}
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <p className="border-y border-white/[0.07] py-16 text-center text-xs font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                No bookings yet for this shop.
              </p>
            )}
          </div>
        )}

        {/* Staff */}
        <div className="mt-20 border-t border-white/[0.07] pt-16 sm:mt-24 sm:pt-20">
          <SectionHead eyebrow="The Team">
            Staff <span className="text-[#67DCE5]">members.</span>
          </SectionHead>

          {shop.staff?.length ? (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={stagger}
              className="grid grid-cols-1 border-t border-white/[0.07] md:grid-cols-2"
            >
              {shop.staff.map((member, i) => (
                <motion.div
                  key={i}
                  variants={fadeUp}
                  className="group border-b border-white/[0.07] py-8 md:px-8 md:[&:nth-child(2n+1)]:border-r md:[&:nth-child(2n+1)]:pl-0"
                >
                  <span className="mb-4 block text-xs font-semibold tracking-[0.22em] text-[#67DCE5]/75">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <p className="text-2xl font-bold tracking-[-0.015em] text-[#F5F3EE]">
                    {member.name}
                  </p>
                  <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                    {member.role || "Staff"}
                  </p>
                  <p className="mt-4 text-sm text-[#A5A29B]">
                    Phone: {member.phone || "N/A"}
                  </p>
                  <p className="mt-1 text-sm text-[#A5A29B]">
                    Specialization: {member.specialization || "N/A"}
                  </p>
                  <div className="mt-6 h-px w-10 bg-white/10 transition-all duration-500 group-hover:w-16 group-hover:bg-[#67DCE5]/70" />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <p className="text-sm text-[#A5A29B]">No staff added yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}