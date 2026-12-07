"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Scissors,
  Clock,
  AlertCircle,
  Loader,
  Check,
  ArrowRight,
  IndianRupee,
} from "lucide-react";
import axios from "axios";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export function ServiceSelection({ onSelect, shop }) {
  const [selectedServices, setSelectedServices] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    async function fetchServices() {
      setLoading(true);
      setError("");
      setServices([]);

      try {
        if (!shop) {
          setError("Shop not selected. Please go back and select a shop.");
          setLoading(false);
          return;
        }

        const shopId = shop._id || shop.id;

        if (!shopId) {
          setError("Invalid shop ID. Please select a shop again.");
          setLoading(false);
          return;
        }

        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL}/api/barbers/shops/${shopId}`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          }
        );

        if (response.data.success) {
          const shopData = response.data.data;
          const fetchedServices = shopData.services || [];

          if (fetchedServices.length === 0) {
            setError("No services available for this barbershop.");
            setLoading(false);
            return;
          }

          const transformedServices = fetchedServices.map((service) => ({
            _id: service._id,
            name: service.name,
            description: service.description || "Professional service",
            price: service.price,
            duration: service.duration,
            category: service.category || "General",
          }));

          setServices(transformedServices);
        } else {
          setError(response.data.message || "Failed to fetch shop services.");
        }
      } catch (err) {
        if (err.response?.status === 401) {
          setError("Authentication failed. Please login again.");
        } else if (err.response?.status === 404) {
          setError("Shop not found. Please select a different shop.");
        } else {
          setError("Unable to load services. Please try again.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchServices();
  }, [shop]);

  // Toggle multiple services
  const toggleService = (service) => {
    setSelectedServices((prev) => {
      const exists = prev.some(
        (serviceItem) => serviceItem._id === service._id
      );

      if (exists) {
        return prev.filter(
          (serviceItem) => serviceItem._id !== service._id
        );
      }

      return [...prev, service];
    });
  };

  const isSelected = (service) =>
    selectedServices.some(
      (serviceItem) => serviceItem._id === service._id
    );

  // Totals (price + optional duration) using reduce
  const { totalPrice, totalDuration } = useMemo(() => {
    const price = selectedServices.reduce(
      (sum, service) => sum + (Number(service.price) || 0),
      0
    );

    const duration = selectedServices.reduce(
      (sum, service) => sum + (Number(service.duration) || 0),
      0
    );

    return { totalPrice: price, totalDuration: duration };
  }, [selectedServices]);

  // Continue – send full structure to parent
  const handleContinue = () => {
    if (!selectedServices.length) return;

    const payload = {
      services: selectedServices.map((service) => ({
        _id: service._id,
        name: service.name,
        price: service.price,
        duration: service.duration,
      })),
      totalPrice,
      totalDuration,
    };

    onSelect(payload);
  };

  if (loading) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 border border-white/[0.07] bg-[#08090A] px-6 py-12 text-center">
        <Loader className="h-4 w-4 animate-spin text-[#67DCE5]" />

        <p className="text-xs text-[#A5A29B]">Loading services...</p>
      </div>
    );
  }

  return (
    <section className="relative w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]">
      <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
        <motion.header
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.08,
              },
            },
          }}
          className="mb-8 max-w-2xl sm:mb-10"
        >
          <motion.p
            variants={fadeUp}
            className="mb-4 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#67DCE5]/80"
          >
            <span className="h-px w-6 bg-[#67DCE5]/60" />
            Service Selection
          </motion.p>

          <motion.h2
            variants={fadeUp}
            className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F3EE]"
          >
            Pick Your{" "}
            <span className="text-[#67DCE5]">Style.</span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="mt-3 max-w-lg text-xs leading-relaxed text-[#A5A29B] sm:text-sm"
          >
            {shop?.name ? (
              <>
                Choose one or more services at{" "}
                <span className="font-medium text-[#F5F3EE]">
                  {shop.name}
                </span>
                .
              </>
            ) : (
              "Select at least one service to continue with your booking."
            )}
          </motion.p>
        </motion.header>

        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            role="alert"
            aria-live="assertive"
            className="mb-8 flex items-start gap-3 border border-red-500/25 bg-red-500/[0.06] p-3.5"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />

            <p className="text-xs leading-relaxed text-red-300 sm:text-sm">
              {error}
            </p>
          </motion.div>
        )}

        {services.length === 0 && !error && (
          <section className="border border-white/[0.07] bg-white/[0.02] px-5 py-10 text-center">
            <div className="mx-auto mb-4 flex h-9 w-9 items-center justify-center border border-white/10 bg-[#08090A]/85">
              <Scissors
                className="h-4 w-4 text-[#67DCE5]"
                strokeWidth={1.5}
              />
            </div>

            <h3 className="text-lg font-bold tracking-[-0.01em] text-[#F5F3EE]">
              No services available
            </h3>

            <p className="mx-auto mt-2.5 max-w-sm text-xs leading-relaxed text-[#A5A29B] sm:text-sm">
              This barbershop has no services available right now. Please try
              another barbershop or check back later.
            </p>
          </section>
        )}

        {services.length > 0 && (
          <>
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
              className="border-t border-white/[0.07]"
            >
              {services.map((service, index) => {
                const selected = isSelected(service);
                const serviceNumber = String(index + 1).padStart(2, "0");

                return (
                  <motion.button
                    type="button"
                    key={service._id || `service_${index}`}
                    variants={fadeUp}
                    onClick={() => toggleService(service)}
                    aria-pressed={selected}
                    className={`group relative flex w-full items-start gap-3.5 border-b border-white/[0.07] px-0 py-4 text-left transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#67DCE5]/60 sm:gap-5 sm:py-5 ${
                      selected
                        ? "bg-[#67DCE5]/[0.03]"
                        : "hover:bg-white/[0.02]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute inset-y-0 left-0 w-px transition-opacity duration-500 ${
                        selected
                          ? "bg-[#67DCE5] opacity-100"
                          : "bg-[#67DCE5] opacity-0 group-hover:opacity-100"
                      }`}
                    />

                    <span
                      className={`mt-0.5 shrink-0 text-[10px] font-semibold tracking-[0.2em] transition-colors duration-300 ${
                        selected
                          ? "text-[#67DCE5]"
                          : "text-[#67DCE5]/60 group-hover:text-[#67DCE5]"
                      }`}
                    >
                      {serviceNumber}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3 sm:gap-5">
                        <div className="min-w-0">
                          <h3
                            className={`truncate text-sm font-bold leading-tight tracking-[-0.01em] transition-colors duration-300 sm:text-base ${
                              selected
                                ? "text-[#67DCE5]"
                                : "text-[#F5F3EE] group-hover:text-white"
                            }`}
                          >
                            {service.name}
                          </h3>

                          <p className="mt-1.5 line-clamp-1 text-xs leading-relaxed text-[#A5A29B] sm:text-sm">
                            {service.description}
                          </p>

                          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5">
                            <div className="flex items-center gap-1.5 text-[11px] text-[#A5A29B]">
                              <Clock
                                className="h-3 w-3 text-[#67DCE5]/70"
                                strokeWidth={1.5}
                              />
                              <span>{service.duration} min</span>
                            </div>

                            <div className="flex items-center gap-1 text-xs font-medium text-[#F5F3EE]">
                              <IndianRupee
                                className="h-3 w-3 text-[#67DCE5]/70"
                                strokeWidth={1.5}
                              />
                              <span>{service.price}</span>
                            </div>

                            {service.category && (
                              <span className="border border-white/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#A5A29B]">
                                {service.category}
                              </span>
                            )}
                          </div>
                        </div>

                        <div
                          aria-hidden="true"
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border transition-all duration-300 ${
                            selected
                              ? "border-[#67DCE5] bg-[#67DCE5] text-[#04191B]"
                              : "border-white/15 bg-transparent text-transparent group-hover:border-[#67DCE5]/50"
                          }`}
                        >
                          <Check
                            className="h-3 w-3"
                            strokeWidth={3}
                          />
                        </div>
                      </div>

                      <div
                        className={`mt-3 h-px transition-all duration-500 ${
                          selected
                            ? "w-10 bg-[#67DCE5]/70"
                            : "w-6 bg-white/10 group-hover:w-10 group-hover:bg-[#67DCE5]/70"
                        }`}
                      />
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>

            {selectedServices.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  ease: [0.22, 1, 0.36, 1],
                }}
                aria-live="polite"
                className="mt-7 border border-white/[0.07] bg-white/[0.02] p-4 sm:p-5"
              >
                <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="mb-3 flex items-center gap-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#67DCE5]/80">
                      <span className="h-px w-5 bg-[#67DCE5]/60" />
                      Selected services ({selectedServices.length})
                    </p>

                    <ul className="space-y-2.5">
                      {selectedServices.map((service) => (
                        <li
                          key={service._id}
                          className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-2.5 last:border-0 last:pb-0"
                        >
                          <span className="min-w-0 truncate text-xs text-[#EDEBE6] sm:text-sm">
                            {service.name}
                          </span>

                          <span className="shrink-0 text-xs font-medium text-[#F5F3EE] sm:text-sm">
                            ₹{service.price}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="shrink-0 border-t border-white/[0.07] pt-4 sm:min-w-[160px] sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A5A29B]">
                      Estimated total
                    </p>

                    <p className="mt-2 text-xl font-bold leading-none tracking-[-0.02em] text-[#F5F3EE] sm:text-2xl">
                      ₹{totalPrice}
                    </p>

                    {totalDuration > 0 && (
                      <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-[#A5A29B]">
                        <Clock
                          className="h-3 w-3 text-[#67DCE5]/70"
                          strokeWidth={1.5}
                        />
                        ~{totalDuration} min
                      </p>
                    )}
                  </div>
                </div>
              </motion.section>
            )}

            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <p className="max-w-xs text-xs leading-relaxed text-[#A5A29B]">
                {selectedServices.length === 0
                  ? "Select at least one service to continue."
                  : `${selectedServices.length} service${
                      selectedServices.length === 1 ? "" : "s"
                    } selected.`}
              </p>

              <motion.button
                type="button"
                whileHover={
                  selectedServices.length && !prefersReducedMotion
                    ? { y: -1 }
                    : {}
                }
                whileTap={
                  selectedServices.length && !prefersReducedMotion
                    ? { scale: 0.99 }
                    : {}
                }
                transition={{ duration: 0.2, ease: "easeOut" }}
                onClick={handleContinue}
                disabled={selectedServices.length === 0}
                className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 bg-[#67DCE5] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/70 disabled:cursor-not-allowed disabled:bg-white/[0.05] disabled:text-[#6B6B67] sm:w-auto"
              >
                {selectedServices.length === 0 ? (
                  "Select a service"
                ) : (
                  <>
                    Continue to time selection
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </motion.button>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}

export default ServiceSelection;