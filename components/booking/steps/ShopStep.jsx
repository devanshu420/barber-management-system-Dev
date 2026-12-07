"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Building2,
  MapPin,
  Star,
  Users,
  Clock,
  AlertCircle,
  Loader,
  Check,
  ArrowRight,
} from "lucide-react";
import axios from "axios";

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

function getWaitlistColor(waitlist) {
  if (waitlist === 0)
    return "border-white/10 bg-white/[0.03] text-[#A5A29B]";
  if (waitlist <= 2)
    return "border-[#67DCE5]/30 bg-[#67DCE5]/[0.06] text-[#67DCE5]";
  return "border-red-500/25 bg-red-500/[0.06] text-red-300";
}

function getWaitlistText(waitlist) {
  if (waitlist === 0) return "No wait";
  if (waitlist === 1) return "1 person waiting";
  return `${waitlist} people waiting`;
}

export function ShopSelection({ userLocation, onSelect, maxDistance = 5 }) {
  const [selectedShop, setSelectedShop] = useState(null);
  const [nearbyShops, setNearbyShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://barber-book-155830263049.asia-south1.run.app";

  // Fetch shops by GPS
  const fetchShopsByGPS = async (latitude, longitude, distance = 5) => {
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/barbers/nearby-shops?latitude=${latitude}&longitude=${longitude}&maxDistance=${distance}&limit=5`;
      console.log("ShopSelection GPS API:", url);

      const { data } = await axios.get(url);
      console.log("ShopSelection GPS Response:", data);

      if (data.success && Array.isArray(data.data)) {
        const shops = data.data.map((shop) => ({
          ...shop,
          id: shop._id,
          name: shop.shopName,
          address: shop.location?.address || "Address not available",
          distance: shop.distance || 0,
          rating: shop.ratings?.average || 0,
          reviews: shop.ratings?.count || 0,
          image:
            shop.image?.url ||
            "https://placehold.co/300x200?text=Barber+Shop",
          waitlist: shop.currentQueue?.length || 0,
          barbers: shop.staff?.length || 0,
        }));

        setNearbyShops(shops);
      } else {
        setError("No nearby shops found");
        setNearbyShops([]);
      }
    } catch (err) {
      console.error("GPS Error:", err);
      setError(
        err?.response?.data?.message || "Failed to fetch nearby shops"
      );
    }
  };

  // Fetch shops by city
  const fetchShopsByCity = async (city) => {
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/api/barbers/shops-by-city/${city.trim()}`;
      console.log("ShopSelection City API:", url);

      const { data } = await axios.get(url);
      console.log("ShopSelection City Response:", data);

      if (data.success && Array.isArray(data.data)) {
        const shops = data.data.map((shop) => ({
          ...shop,
          id: shop._id,
          name: shop.shopName,
          address: shop.location?.address || "Address not available",
          distance: shop.distance || 0,
          rating: shop.ratings?.average || 0,
          reviews: shop.ratings?.count || 0,
          image:
            shop.image?.url ||
            "https://placehold.co/300x200?text=Barber+Shop",
          waitlist: shop.currentQueue?.length || 0,
          barbers: shop.staff?.length || 0,
        }));

        setNearbyShops(shops);
      } else {
        setError("No shops found in this city");
        setNearbyShops([]);
      }
    } catch (err) {
      console.error("City Error:", err);
      setError(
        err?.response?.data?.message ||
          "Failed to fetch shops for this city"
      );
    }
  };

  useEffect(() => {
    if (!userLocation) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    const loadShops = async () => {
      try {
        if (
          userLocation.searchType === "gps" ||
          (userLocation.latitude && userLocation.longitude)
        ) {
          await fetchShopsByGPS(
            userLocation.latitude,
            userLocation.longitude,
            maxDistance
          );
        } else if (
          userLocation.searchType === "city" ||
          userLocation.city
        ) {
          await fetchShopsByCity(userLocation.city);
        }
      } catch (err) {
        console.error("Error loading shops:", err);
        setError("Failed to load shops");
      } finally {
        setLoading(false);
      }
    };

    loadShops();
  }, [userLocation, maxDistance]);

  const handleContinue = () => {
    if (selectedShop && onSelect) {
      onSelect(selectedShop);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-3 border border-white/[0.07] bg-[#08090A] px-6 py-12 text-center">
        <Loader className="h-4 w-4 animate-spin text-[#67DCE5]" />

        <p className="text-xs text-[#A5A29B]">
          Loading nearby barbershops...
        </p>
      </div>
    );
  }

  return (
    <section className="relative w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]">
      <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-12 lg:px-10 lg:py-14">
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
            Shop Selection
          </motion.p>

          <motion.h2
            variants={fadeUp}
            className="text-[clamp(1.5rem,3vw,2rem)] font-bold leading-[1.08] tracking-[-0.025em] text-[#F5F3EE]"
          >
            Choose Your{" "}
            <span className="text-[#67DCE5]">Barbershop.</span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="mt-3 max-w-lg text-xs leading-relaxed text-[#A5A29B] sm:text-sm"
          >
            {userLocation?.address ? (
              <>
                Showing shops near{" "}
                <span className="font-medium text-[#F5F3EE]">
                  {userLocation.address}
                </span>
                .
              </>
            ) : (
              "Select a barbershop to continue with your booking."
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

        {nearbyShops.length > 0 && (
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
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            {nearbyShops.map((shop, index) => {
              const isSelected = selectedShop?.id === shop.id;

              return (
                <motion.article
                  key={shop.id}
                  variants={fadeUp}
                  onClick={() => setSelectedShop(shop)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelectedShop(shop);
                    }
                  }}
                  aria-pressed={isSelected}
                  className={`group relative flex h-full cursor-pointer flex-col border p-4 transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 sm:p-5 ${
                    isSelected
                      ? "border-[#67DCE5]/40 bg-[#67DCE5]/[0.04]"
                      : "border-white/[0.08] bg-[#0A0B0D] hover:border-white/[0.16] hover:bg-[#0D0F11]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-px transition-opacity duration-500 ${
                      isSelected
                        ? "bg-[#67DCE5] opacity-100"
                        : "bg-[#67DCE5] opacity-0 group-hover:opacity-100"
                    }`}
                  />

                  <div className="relative mb-4 overflow-hidden border border-white/[0.07]">
                    <div className="relative w-full pt-[58%] bg-[#0D0F11]">
                      <img
                        src={shop.image}
                        alt={shop.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover opacity-80 grayscale transition-all duration-500 group-hover:scale-[1.03] group-hover:opacity-100 group-hover:grayscale-0"
                        onError={(event) => {
                          event.currentTarget.src =
                            "https://via.placeholder.com/300?text=Barbershop";
                        }}
                      />
                    </div>

                    {isSelected && (
                      <div className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center border border-[#67DCE5] bg-[#67DCE5] text-[#04191B]">
                        <Check className="h-3.5 w-3.5" strokeWidth={3} />
                      </div>
                    )}
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <h3
                      className={`min-w-0 truncate text-base font-bold leading-tight tracking-[-0.01em] transition-colors duration-300 ${
                        isSelected
                          ? "text-[#67DCE5]"
                          : "text-[#F5F3EE] group-hover:text-white"
                      }`}
                    >
                      {shop.name}
                    </h3>

                    {shop.distance ? (
                      <span className="shrink-0 border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-[#A5A29B]">
                        {shop.distance.toFixed(1)} km
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-2 flex items-start gap-2 text-xs leading-relaxed text-[#A5A29B]">
                    <MapPin
                      className="mt-0.5 h-3 w-3 shrink-0 text-[#67DCE5]/70"
                      strokeWidth={1.5}
                    />
                    <span className="line-clamp-2">{shop.address}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="flex items-center gap-1.5 text-xs text-[#F5F3EE]">
                      <Star
                        className="h-3 w-3 fill-[#67DCE5] text-[#67DCE5]"
                        strokeWidth={1.5}
                      />
                      <span className="font-medium">
                        {shop.rating?.toFixed(1) || "N/A"}
                      </span>

                      <span className="text-[10px] text-[#A5A29B]">
                        ({shop.reviews || 0})
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#A5A29B]">
                      <Users
                        className="h-3 w-3 text-[#67DCE5]/70"
                        strokeWidth={1.5}
                      />
                      <span>
                        {shop.barbers || 0} barber
                        {shop.barbers !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`mt-4 inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${getWaitlistColor(
                      shop.waitlist
                    )}`}
                  >
                    <Clock className="h-3 w-3" strokeWidth={1.5} />
                    <span>{getWaitlistText(shop.waitlist)}</span>
                  </div>

                  <div
                    className={`mt-auto pt-5 transition-all duration-500 ${
                      isSelected
                        ? "w-10 bg-[#67DCE5]/70"
                        : "w-6 bg-white/10 group-hover:w-10 group-hover:bg-[#67DCE5]/70"
                    } h-px`}
                  />

                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedShop(shop);
                    }}
                    className={`mt-4 inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 border text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 ${
                      isSelected
                        ? "border-[#67DCE5] bg-[#67DCE5] text-[#04191B] hover:bg-[#8FE7EE]"
                        : "border-white/10 bg-white/[0.03] text-[#EDEBE6] hover:border-[#67DCE5]/40 hover:bg-[#67DCE5]/[0.05] hover:text-[#67DCE5]"
                    }`}
                  >
                    {isSelected ? (
                      <>
                        Selected
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </>
                    ) : (
                      "Select"
                    )}
                  </button>
                </motion.article>
              );
            })}
          </motion.div>
        )}

        {!loading && nearbyShops.length === 0 && !error && (
          <section className="border border-white/[0.07] bg-white/[0.02] px-5 py-12 text-center">
            <div className="mx-auto mb-4 flex h-9 w-9 items-center justify-center border border-white/10 bg-[#08090A]/85">
              <Building2
                className="h-4 w-4 text-[#67DCE5]"
                strokeWidth={1.5}
              />
            </div>

            <h3 className="text-lg font-bold tracking-[-0.01em] text-[#F5F3EE]">
              No barbershops found
            </h3>

            <p className="mx-auto mt-2.5 max-w-sm text-xs leading-relaxed text-[#A5A29B] sm:text-sm">
              No barbershops were found in this area. Try another location or
              adjust your search radius.
            </p>
          </section>
        )}

        {selectedShop && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-8 flex flex-col gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="max-w-sm text-xs leading-relaxed text-[#A5A29B]">
              <span className="font-medium text-[#F5F3EE]">
                {selectedShop.name}
              </span>{" "}
              selected. Continue to choose your services.
            </p>

            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              onClick={handleContinue}
              className="inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2.5 bg-[#67DCE5] px-5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/70 sm:w-auto"
            >
              Continue to service selection
              <ArrowRight className="h-3.5 w-3.5" />
            </motion.button>
          </motion.div>
        )}
      </div>
    </section>
  );
}