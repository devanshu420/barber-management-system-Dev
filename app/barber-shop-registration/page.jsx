"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle,
  Plus,
  Trash2,
  Image as ImageIcon,
  Navigation,
  X,
  Loader,
} from "lucide-react";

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

const inputCls =
  "w-full border border-white/10 bg-[#08090A] px-4 py-3 text-sm text-[#F5F3EE] placeholder:text-[#A5A29B]/60 transition-colors duration-300 focus:border-[#67DCE5]/70 focus:outline-none [color-scheme:dark]";

const selectCls = `${inputCls} appearance-none`;

const btnPrimary =
  "inline-flex items-center justify-center gap-2 bg-[#67DCE5] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] disabled:cursor-not-allowed disabled:opacity-50";

const btnOutline =
  "inline-flex items-center justify-center gap-2 border border-white/10 px-6 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#EDEBE6] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#67DCE5] disabled:cursor-not-allowed disabled:opacity-50";

const btnGhost =
  "inline-flex items-center gap-2 border-b border-white/15 pb-1.5 text-sm font-medium text-[#EDEBE6] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#67DCE5]";

const Eyebrow = ({ children }) => (
  <p className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80">
    <span className="h-px w-8 bg-[#67DCE5]/60" />
    {children}
  </p>
);

const Field = ({ label, hint, children }) => (
  <div className="min-w-0">
    <label className="mb-2 block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
      {label}
    </label>
    {children}
    {hint && <p className="mt-2 text-xs text-[#A5A29B]/80">{hint}</p>}
  </div>
);

const FormSection = ({ number, eyebrow, title, action, children }) => (
  <motion.section
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, amount: 0.1 }}
    variants={stagger}
    className="border-t border-white/[0.07] py-12 sm:py-16"
  >
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
      <motion.div variants={fadeUp}>
        <span className="mb-5 block text-xs font-semibold tracking-[0.22em] text-[#67DCE5]/75">
          {number}
        </span>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="text-3xl font-bold uppercase leading-[1.02] tracking-[-0.03em] text-[#F5F3EE] sm:text-4xl">
          {title}
        </h2>
        {action && <div className="mt-6">{action}</div>}
      </motion.div>

      <motion.div variants={fadeUp} className="min-w-0">
        {children}
      </motion.div>
    </div>
  </motion.section>
);

export default function BarberRegistrationPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FORM STATE
  const [formData, setFormData] = useState({
    shopName: "",
    description: "",
    address: "",
    city: "",
    state: "",
    zipCode: "",
    latitude: "",
    longitude: "",
    image: null,
    services: [{ name: "", price: "", duration: "", category: "haircut" }],
    workingHours: {
      monday: { start: "09:00", end: "18:00", isOpen: true },
      tuesday: { start: "09:00", end: "18:00", isOpen: true },
      wednesday: { start: "09:00", end: "18:00", isOpen: true },
      thursday: { start: "09:00", end: "18:00", isOpen: true },
      friday: { start: "09:00", end: "18:00", isOpen: true },
      saturday: { start: "10:00", end: "16:00", isOpen: true },
      sunday: { start: "", end: "", isOpen: false },
    },
    staff: [{ name: "", role: "", phone: "", specialization: "" }],
  });

  const [imagePreview, setImagePreview] = useState(null);

  // HANDLERS
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageSelect = (e) => {
    const file = e.target.files?.[0];
    setError("");
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError(`${file.name} is not a valid image file`);
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError(`${file.name} is too large (max 5MB)`);
      return;
    }

    setFormData((prev) => ({
      ...prev,
      image: file,
    }));

    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target.result);
    };
    reader.readAsDataURL(file);

    e.target.value = "";
  };

  const removeImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: null,
    }));
    setImagePreview(null);
  };

  const handleFetchCoordinates = () => {
    setFetchingLocation(true);
    setError("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setFetchingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setFormData((prev) => ({
          ...prev,
          latitude: latitude.toFixed(6),
          longitude: longitude.toFixed(6),
        }));
        setFetchingLocation(false);
      },
      (error) => {
        let errorMessage = "Failed to fetch coordinates";
        if (error.code === error.PERMISSION_DENIED) {
          errorMessage =
            "Location permission denied. Please enable location access in your browser settings.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMessage = "Location information is unavailable";
        } else if (error.code === error.TIMEOUT) {
          errorMessage = "Location request timed out";
        }
        setError(errorMessage);
        setFetchingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const handleServiceChange = (index, field, value) => {
    const newServices = [...formData.services];
    newServices[index][field] = value;
    setFormData((prev) => ({ ...prev, services: newServices }));
  };

  const addService = () => {
    setFormData((prev) => ({
      ...prev,
      services: [
        ...prev.services,
        { name: "", price: "", duration: "", category: "haircut" },
      ],
    }));
  };

  const removeService = (index) => {
    setFormData((prev) => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index),
    }));
  };

  // HELPERS
  function cleanWorkingHours(hours) {
    const cleaned = {};
    Object.entries(hours).forEach(([day, data]) => {
      cleaned[day] = {
        isOpen: Boolean(data.isOpen),
        start: data.start || "",
        end: data.end || "",
      };
    });
    return cleaned;
  }

  function cleanStaff(staffArr) {
    return staffArr
      .filter((s) => s.name && s.name.trim())
      .map((s) => ({
        name: s.name,
        role: s.role || "other",
        phone: s.phone || "",
        specialization: s.specialization ? [s.specialization] : [],
      }));
  }

  const handleWorkingHoursChange = (day, field, value) => {
    setFormData((prev) => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [day]: {
          ...prev.workingHours[day],
          [field]: value,
        },
      },
    }));
  };

  const handleStaffChange = (index, field, value) => {
    const newStaff = [...formData.staff];
    newStaff[index][field] = value;
    setFormData((prev) => ({ ...prev, staff: newStaff }));
  };

  const addStaff = () => {
    setFormData((prev) => ({
      ...prev,
      staff: [
        ...prev.staff,
        { name: "", role: "", phone: "", specialization: "" },
      ],
    }));
  };

  const removeStaff = (index) => {
    setFormData((prev) => ({
      ...prev,
      staff: prev.staff.filter((_, i) => i !== index),
    }));
  };

  const validateCoordinates = () => {
    const lat = parseFloat(formData.latitude);
    const lng = parseFloat(formData.longitude);
    if (isNaN(lat) || isNaN(lng)) return false;
    if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
    return true;
  };

  // SUBMIT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (!formData.shopName.trim()) {
        setError("Shop name is required");
        setLoading(false);
        return;
      }

      if (
        !formData.address.trim() ||
        !formData.city.trim() ||
        !formData.state.trim()
      ) {
        setError("Complete address is required");
        setLoading(false);
        return;
      }

      if (formData.services.length === 0 || !formData.services[0].name) {
        setError("Add at least one service");
        setLoading(false);
        return;
      }

      if (formData.latitude && formData.longitude && !validateCoordinates()) {
        setError(
          "Please enter valid latitude (-90 to 90) and longitude (-180 to 180)"
        );
        setLoading(false);
        return;
      }

      // ---- LOCATION BUILD (lng, lat) ----
      const lat = parseFloat(formData.latitude);
      const lng = parseFloat(formData.longitude);

      const coordinatesArray =
        !isNaN(lat) && !isNaN(lng) ? [lng, lat] : []; // [longitude, latitude]

      const locationPayload = {
        address: formData.address,
        city: formData.city,
        state: formData.state,
        zipCode: formData.zipCode || "",
        coordinates: coordinatesArray,
      };

      // ---- OWNER ID ----
      const userId =
        typeof window !== "undefined" ? localStorage.getItem("userId") : "";

      // ---- FormData (multipart) ----
      const submitFormData = new FormData();

      submitFormData.append("barberOwner", userId || "");
      submitFormData.append("shopName", formData.shopName);
      submitFormData.append("description", formData.description || "");

      // BACKEND: parseLocationForValidation + controller dono
      // `location` ko JSON string expect kar rahe hain
      submitFormData.append("location", JSON.stringify(locationPayload));

      // services
      submitFormData.append(
        "services",
        JSON.stringify(
          formData.services.map((s) => ({
            name: s.name,
            price: Number(s.price),
            duration: Number(s.duration),
            category: s.category,
            description: s.description || "",
            isActive: true,
          }))
        )
      );

      // working hours
      submitFormData.append(
        "workingHours",
        JSON.stringify(cleanWorkingHours(formData.workingHours))
      );

      // staff
      submitFormData.append("staff", JSON.stringify(cleanStaff(formData.staff)));

      // image (single, optional)
      if (formData.image) {
        submitFormData.append("image", formData.image); // field name MUST be "image"
      }

      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/api/barbers/register-shop`,
        submitFormData,
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : "",
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.data.success) {
        setSuccess("✅ Shop registered successfully! Redirecting...");
        setTimeout(() => router.push("/barber-shop"), 2000);
      } else {
        setError(response.data.message || "Failed to register shop");
      }
    } catch (err) {
      console.error(
        "❌ Registration error:",
        err?.response?.data || err?.message
      );
      setError(err?.response?.data?.message || "Failed to register shop");
    } finally {
      setLoading(false);
    }
  };

  const days = [
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
  ];

  const serviceOptions = [
    ["haircut", "Haircut"],
    ["beard", "Beard"],
    ["styling", "Styling"],
    ["treatment", "Treatment"],
    ["wash", "Wash"],
    ["other", "Other"],
  ];

  const removeBtnCls =
    "inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#A5A29B] transition-colors duration-300 hover:text-red-300";

  const tap = prefersReducedMotion ? undefined : { scale: 0.98 };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-10 lg:py-24">
        {/* Hero */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={stagger}
          className="mb-16 max-w-4xl sm:mb-20 lg:mb-24"
        >
          <motion.div variants={fadeUp}>
            <Eyebrow>BarberBook / Shop Registration</Eyebrow>
          </motion.div>
          <motion.h1
            variants={fadeUp}
            className="text-5xl font-bold uppercase leading-[0.95] tracking-[-0.04em] text-[#F5F3EE] sm:text-6xl lg:text-8xl"
          >
            Register your <span className="text-[#67DCE5]">shop.</span>
          </motion.h1>
          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-xl text-base leading-relaxed text-[#A5A29B] sm:text-lg"
          >
            Set up your business profile and start accepting bookings.
          </motion.p>
        </motion.div>

        {/* Messages */}
        <AnimatePresence>
          {error && (
            <motion.div
              key="error"
              role="alert"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 flex items-start gap-3 border-l-2 border-red-400/70 bg-[#0D0F11] px-4 py-3"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-300" strokeWidth={1.5} />
              <p className="text-sm text-red-300">{error}</p>
            </motion.div>
          )}

          {success && (
            <motion.div
              key="success"
              role="status"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mb-6 flex items-start gap-3 border-l-2 border-[#67DCE5]/70 bg-[#0D0F11] px-4 py-3"
            >
              <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#67DCE5]" strokeWidth={1.5} />
              <p className="text-sm text-[#EDEBE6]">{success}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit}>
          {/* Shop Information */}
          <FormSection number="01" eyebrow="The Basics" title="Shop information.">
            <div className="space-y-6">
              <Field label="Shop Name *">
                <input
                  type="text"
                  name="shopName"
                  value={formData.shopName}
                  onChange={handleInputChange}
                  placeholder="Enter shop name"
                  className={inputCls}
                  required
                />
              </Field>

              <Field label="Description">
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="Tell customers about your shop"
                  rows={4}
                  className={`${inputCls} resize-none`}
                />
              </Field>
            </div>
          </FormSection>

          {/* Image */}
          <FormSection number="02" eyebrow="Visual Identity" title="Shop image.">
            <div className="space-y-5">
              <Field
                label="Upload Shop Image (Optional - One image only)"
                hint="Supported formats: JPG, PNG, WebP | Max 5MB"
              >
                <label className="flex w-full cursor-pointer items-center justify-center gap-3 border border-dashed border-white/20 bg-[#0D0F11] px-4 py-10 text-sm text-[#A5A29B] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#67DCE5]">
                  <ImageIcon className="h-5 w-5" strokeWidth={1.5} />
                  <span>Click to select image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageSelect}
                    className="hidden"
                  />
                </label>
              </Field>

              {imagePreview && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border border-white/[0.07] bg-[#0D0F11]">
                    <img
                      src={imagePreview}
                      alt="Selected image"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      aria-label="Remove image"
                      onClick={removeImage}
                      className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border border-white/10 bg-[#08090A]/85 text-[#EDEBE6] transition-colors duration-300 hover:border-red-400/50 hover:text-red-300"
                    >
                      <X className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>

                  <p className="mt-3 break-all border-l-2 border-[#67DCE5]/60 pl-3 text-sm text-[#EDEBE6]">
                    Image selected: {formData.image?.name}
                  </p>
                </motion.div>
              )}
            </div>
          </FormSection>

          {/* Location */}
          <FormSection number="03" eyebrow="Where To Find You" title="Location.">
            <div className="space-y-6">
              <Field label="Address *">
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  placeholder="Street address"
                  className={inputCls}
                  required
                />
              </Field>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                <Field label="City *">
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    placeholder="City"
                    className={inputCls}
                    required
                  />
                </Field>
                <Field label="State *">
                  <input
                    type="text"
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    placeholder="State"
                    className={inputCls}
                    required
                  />
                </Field>
                <Field label="Zip Code">
                  <input
                    type="text"
                    name="zipCode"
                    value={formData.zipCode}
                    onChange={handleInputChange}
                    placeholder="Zip code"
                    className={inputCls}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <Field label="Latitude" hint="e.g., 26.919700">
                  <input
                    type="number"
                    step="0.000001"
                    name="latitude"
                    value={formData.latitude}
                    onChange={handleInputChange}
                    placeholder="Latitude (-90 to 90)"
                    className={inputCls}
                  />
                </Field>
                <Field label="Longitude" hint="e.g., 80.704400">
                  <input
                    type="number"
                    step="0.000001"
                    name="longitude"
                    value={formData.longitude}
                    onChange={handleInputChange}
                    placeholder="Longitude (-180 to 180)"
                    className={inputCls}
                  />
                </Field>
              </div>

              <motion.button
                type="button"
                whileTap={tap}
                onClick={handleFetchCoordinates}
                disabled={fetchingLocation}
                className={`${btnOutline} w-full`}
              >
                {fetchingLocation ? (
                  <>
                    <Loader className="h-4 w-4 animate-spin" />
                    <span>Fetching...</span>
                  </>
                ) : (
                  <>
                    <Navigation className="h-4 w-4" strokeWidth={1.5} />
                    <span>Auto-Fetch Coordinates</span>
                  </>
                )}
              </motion.button>
            </div>
          </FormSection>

          {/* Services */}
          <FormSection
            number="04"
            eyebrow="What You Offer"
            title="Services."
            action={
              <button type="button" onClick={addService} className={btnGhost}>
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                Add Service
              </button>
            }
          >
            <div className="space-y-4">
              {formData.services.map((service, idx) => (
                <div
                  key={idx}
                  className="border border-white/[0.07] bg-[#0D0F11] p-5 sm:p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h4 className="text-lg font-bold tracking-[-0.015em] text-[#F5F3EE]">
                      Service {idx + 1}
                    </h4>
                    {formData.services.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove service ${idx + 1}`}
                        onClick={() => removeService(idx)}
                        className={removeBtnCls}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field label="Service Name *">
                      <select
                        value={service.name}
                        onChange={(e) =>
                          handleServiceChange(idx, "name", e.target.value)
                        }
                        className={selectCls}
                        required
                      >
                        <option value="">Select Service</option>
                        {serviceOptions.map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Price (₹) *">
                      <input
                        type="number"
                        value={service.price}
                        onChange={(e) =>
                          handleServiceChange(idx, "price", e.target.value)
                        }
                        placeholder="Price"
                        className={inputCls}
                        required
                      />
                    </Field>
                    <Field label="Duration (min) *">
                      <input
                        type="number"
                        value={service.duration}
                        onChange={(e) =>
                          handleServiceChange(idx, "duration", e.target.value)
                        }
                        placeholder="30"
                        className={inputCls}
                        required
                      />
                    </Field>
                    <Field label="Category">
                      <select
                        value={service.category}
                        onChange={(e) =>
                          handleServiceChange(idx, "category", e.target.value)
                        }
                        className={selectCls}
                      >
                        {serviceOptions.map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </FormSection>

          {/* Working Hours */}
          <FormSection number="05" eyebrow="When You're Open" title="Working hours.">
            <div className="border-t border-white/[0.07]">
              {days.map((day) => (
                <div
                  key={day}
                  className="flex flex-col gap-3 border-b border-white/[0.07] py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <label className="flex cursor-pointer items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.workingHours[day].isOpen}
                      onChange={(e) =>
                        handleWorkingHoursChange(day, "isOpen", e.target.checked)
                      }
                      className="h-4 w-4 accent-[#67DCE5]"
                    />
                    <span className="w-28 text-sm font-semibold uppercase capitalize tracking-[0.12em] text-[#EDEBE6]">
                      {day}
                    </span>
                  </label>

                  {formData.workingHours[day].isOpen ? (
                    <div className="flex items-center gap-3">
                      <input
                        type="time"
                        value={formData.workingHours[day].start}
                        onChange={(e) =>
                          handleWorkingHoursChange(day, "start", e.target.value)
                        }
                        className={`${inputCls} w-32 py-2.5`}
                      />
                      <span className="text-xs uppercase tracking-[0.18em] text-[#A5A29B]">
                        to
                      </span>
                      <input
                        type="time"
                        value={formData.workingHours[day].end}
                        onChange={(e) =>
                          handleWorkingHoursChange(day, "end", e.target.value)
                        }
                        className={`${inputCls} w-32 py-2.5`}
                      />
                    </div>
                  ) : (
                    <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A5A29B]/60">
                      Closed
                    </span>
                  )}
                </div>
              ))}
            </div>
          </FormSection>

          {/* Staff */}
          <FormSection
            number="06"
            eyebrow="The Team"
            title="Staff members."
            action={
              <button type="button" onClick={addStaff} className={btnGhost}>
                <Plus className="h-4 w-4" strokeWidth={1.5} />
                Add Staff
              </button>
            }
          >
            <div className="space-y-4">
              {formData.staff.map((member, idx) => (
                <div
                  key={idx}
                  className="border border-white/[0.07] bg-[#0D0F11] p-5 sm:p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <h4 className="text-lg font-bold tracking-[-0.015em] text-[#F5F3EE]">
                      Staff {idx + 1}
                    </h4>
                    {formData.staff.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Remove staff ${idx + 1}`}
                        onClick={() => removeStaff(idx)}
                        className={removeBtnCls}
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <Field label="Name">
                      <input
                        type="text"
                        value={member.name}
                        onChange={(e) =>
                          handleStaffChange(idx, "name", e.target.value)
                        }
                        placeholder="Staff name"
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Role">
                      <select
                        value={member.role}
                        onChange={(e) =>
                          handleStaffChange(idx, "role", e.target.value)
                        }
                        className={selectCls}
                      >
                        <option value="">Select Role</option>
                        <option value="barber">Barber</option>
                        <option value="assistant">Assistant</option>
                        <option value="manager">Manager</option>
                        <option value="other">Other</option>
                      </select>
                    </Field>
                    <Field label="Phone">
                      <input
                        type="tel"
                        value={member.phone}
                        onChange={(e) =>
                          handleStaffChange(idx, "phone", e.target.value)
                        }
                        placeholder="Phone number"
                        className={inputCls}
                      />
                    </Field>
                    <Field label="Specialization">
                      <input
                        type="text"
                        value={member.specialization}
                        onChange={(e) =>
                          handleStaffChange(idx, "specialization", e.target.value)
                        }
                        placeholder="e.g., Hair Styling, Beard Trimming"
                        className={inputCls}
                      />
                    </Field>
                  </div>
                </div>
              ))}
            </div>
          </FormSection>

          {/* Submit */}
          <div className="flex flex-col gap-4 border-t border-white/[0.07] pt-12 sm:flex-row sm:items-center">
            <motion.button
              type="submit"
              whileTap={tap}
              disabled={loading}
              className={`${btnPrimary} sm:min-w-56`}
            >
              {loading ? "Registering..." : "Register Shop"}
            </motion.button>
            <motion.button
              type="button"
              whileTap={tap}
              onClick={() => router.back()}
              className={btnOutline}
            >
              Cancel
            </motion.button>
          </div>
        </form>
      </div>
    </div>
  );
}