
"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  MapPin,
  Navigation,
  Search,
  AlertCircle,
  Loader,
  Lock,
  ArrowUpRight,
  Star,
  Crosshair,
  MapPinned,
} from "lucide-react";
import Link from "next/link";
import axios from "axios";

export function LocationSelection({ onSelect }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [manualLocation, setManualLocation] = useState("");
  const [nearbyShops, setNearbyShops] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [maxDistance, setMaxDistance] = useState(5);
  const [shopsLoading, setShopsLoading] = useState(false);
  const [searchType, setSearchType] = useState(null);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://barber-book-155830263049.asia-south1.run.app";

  // GPS API
  const fetchNearbyShopsByGPS = async (
    latitude,
    longitude,
    distance = 5
  ) => {
    setShopsLoading(true);
    setError("");
    setSearchType("gps");

    try {
      const url = `${API_BASE_URL}/api/barbers/nearby-shops?latitude=${latitude}&longitude=${longitude}&maxDistance=${distance}&limit=5`;

      const { data } = await axios.get(url, {
        headers: { "Content-Type": "application/json" },
      });

      if (data?.success && Array.isArray(data.data)) {
        setNearbyShops(data.data);
        setShowResults(true);
      } else {
        setNearbyShops([]);
        setShowResults(false);
      }
    } catch (err) {
      console.error("GPS API Error:", err);
      const message =
        err?.response?.data?.message ||
        err.message ||
        "Failed to fetch nearby shops";

      setError(message);
      setNearbyShops([]);
      setShowResults(false);
    } finally {
      setShopsLoading(false);
    }
  };

  // City API
  const fetchShopsByCity = async (city) => {
    setShopsLoading(true);
    setError("");
    setSearchType("city");

    try {
      const url = `${API_BASE_URL}/api/barbers/shops-by-city/${city.trim()}`;

      const { data } = await axios.get(url, {
        headers: { "Content-Type": "application/json" },
      });

      if (data?.success && Array.isArray(data.data)) {
        setNearbyShops(data.data);
        setShowResults(true);
      } else {
        setNearbyShops([]);
        setShowResults(false);
      }
    } catch (err) {
      console.error("City API Error:", err);
      const message =
        err?.response?.data?.message ||
        err.message ||
        "Failed to fetch shops for this city";

      setError(message);
      setNearbyShops([]);
      setShowResults(false);
    } finally {
      setShopsLoading(false);
    }
  };

  // GPS Location Handler
  const handleGPSLocation = async () => {
    setLoading(true);
    setError("");
    setShowResults(false);

    try {
      if (!navigator.geolocation) {
        throw new Error("Geolocation is not supported by your browser");
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;

          setCurrentLocation({ latitude, longitude });

          await fetchNearbyShopsByGPS(
            latitude,
            longitude,
            maxDistance
          );

          if (onSelect) {
            onSelect({
              latitude,
              longitude,
              address: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
              city: "",
              searchType: "gps",
            });
          }

          setLoading(false);
        },
        (err) => {
          console.error("Geolocation error:", err);
          setError(
            "Unable to access location. Please enable location permissions."
          );
          setLoading(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    } catch (err) {
      console.error("Error:", err);
      setError(
        err?.message ? err.message : "Failed to get current location"
      );
      setLoading(false);
    }
  };

  // Manual City Handler
  const handleManualLocation = async () => {
    if (!manualLocation.trim()) {
      setError("Please enter a valid location");
      return;
    }

    setLoading(true);
    setError("");

    setShowResults(false);

    try {
      const city = manualLocation.trim();

      await fetchShopsByCity(city);

      if (onSelect) {
        onSelect({
          latitude: null,
          longitude: null,
          address: city,
          city: city,
          searchType: "city",
        });
      }

      setManualLocation("");
      setLoading(false);
    } catch (err) {
      console.error("Manual location error:", err);
      setError(
        err?.message ? err.message : "Failed to process location"
      );
      setLoading(false);
    }
  };

  // Distance change
  const handleDistanceChange = async (newDistance) => {
    setMaxDistance(newDistance);

    if (currentLocation && searchType === "gps") {
      await fetchNearbyShopsByGPS(
        currentLocation.latitude,
        currentLocation.longitude,
        newDistance
      );
    }
  };

  // Shop Results
  const renderShopsResults = () => {
    if (shopsLoading) {
      return (
        <div className="flex flex-col items-center justify-center py-16 border border-white/[0.08] rounded-2xl bg-white/[0.015]">
          <div className="relative flex items-center justify-center w-12 h-12 mb-5 rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.07]">
            <Loader className="w-5 h-5 text-[#67DCE5] animate-spin" />
          </div>

          <p className="text-sm font-medium text-white">
            Finding nearby barbershops
          </p>

          <p className="mt-1.5 text-xs text-gray-500">
            Discovering the best options around you...
          </p>
        </div>
      );
    }

    if (!showResults) return null;

    if (nearbyShops.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center px-5 py-14 text-center border border-white/[0.08] rounded-2xl bg-white/[0.015]">
          <div className="flex items-center justify-center w-14 h-14 mb-5 rounded-2xl border border-white/10 bg-white/[0.035]">
            <MapPin className="w-6 h-6 text-[#67DCE5]" />
          </div>

          <h4 className="text-lg font-semibold text-white">
            No barbershops found
          </h4>

          <p className="max-w-sm mt-2 text-sm leading-6 text-gray-500">
            {searchType === "gps"
              ? "We couldn't find any barbershops within this distance. Try increasing your search radius."
              : "We couldn't find any barbershops in this city. Try another city or check the spelling."}
          </p>

          {searchType === "gps" && (
            <button
              type="button"
              onClick={() =>
                handleDistanceChange(
                  maxDistance === 20 ? 20 : maxDistance === 10 ? 20 : 10
                )
              }
              disabled={maxDistance === 20}
              className="mt-5 text-sm font-medium text-[#67DCE5] hover:text-white transition-colors disabled:opacity-40"
            >
              Increase search radius
              <ArrowUpRight className="inline w-4 h-4 ml-1" />
            </button>
          )}
        </div>
      );
    }

    return (
      <div className="space-y-5">
        {/* Results Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h4 className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                Barbershops near you
              </h4>

              <span className="inline-flex items-center justify-center min-w-7 h-6 px-2 rounded-full bg-[#67DCE5]/10 border border-[#67DCE5]/20 text-[#67DCE5] text-xs font-semibold">
                {nearbyShops.length}
              </span>
            </div>

            <p className="mt-1.5 text-xs sm:text-sm text-gray-500">
              {searchType === "gps"
                ? "Discovering shops around your current location"
                : "Explore barbershops in your selected city"}
            </p>
          </div>

          {searchType === "gps" && (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-gray-500">
                Search radius
              </span>

              <div className="relative">
                <select
                  value={maxDistance}
                  onChange={(e) =>
                    handleDistanceChange(parseFloat(e.target.value))
                  }
                  className="appearance-none min-w-[105px] bg-[#101214] border border-white/10 text-white text-xs font-medium rounded-lg pl-3 pr-8 py-2.5 outline-none cursor-pointer hover:border-[#67DCE5]/40 focus:border-[#67DCE5]/60 transition-colors"
                >
                  <option value={1}>1 km</option>
                  <option value={3}>3 km</option>
                  <option value={5}>5 km</option>
                  <option value={10}>10 km</option>
                  <option value={20}>20 km</option>
                </select>
                <MapPinned className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500 pointer-events-none" />
              </div>
            </div>
          )}
        </div>

        {/* Shop Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {nearbyShops.map((shop) => (
            <Link
              key={shop._id}
              href={`/shop/${shop._id}`}
              className="group relative flex flex-col min-w-0 p-5 sm:p-6 rounded-2xl bg-[#0B0D0F] border border-white/[0.08] hover:border-[#67DCE5]/40 transition-all duration-300"
            >
              {/* Top accent */}
              <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-[#67DCE5]/0 to-transparent group-hover:via-[#67DCE5]/60 transition-all duration-300" />

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h5 className="text-base sm:text-lg font-semibold text-white leading-snug break-words group-hover:text-[#67DCE5] transition-colors duration-300">
                    {shop.shopName}
                  </h5>

                  <div className="flex items-start gap-1.5 mt-2">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-gray-500" />
                    <p className="text-xs leading-5 text-gray-500 break-words">
                      {shop.location?.address || "Address not available"}
                    </p>
                  </div>
                </div>

                {searchType === "gps" && shop.distance != null && (
                  <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#67DCE5]/[0.07] border border-[#67DCE5]/15 text-[#67DCE5] text-[11px] font-semibold">
                    <Navigation className="w-3 h-3" />
                    {shop.distance.toFixed(2)} km
                  </span>
                )}
              </div>

              <p className="mt-4 text-xs sm:text-sm text-gray-500 leading-6 line-clamp-2 min-h-12">
                {shop.description || "Discover services and appointments at this barbershop."}
              </p>

              <div className="flex items-center justify-between gap-3 mt-5 pt-4 border-t border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 fill-[#67DCE5] text-[#67DCE5]" />
                    <span className="text-sm font-semibold text-white">
                      {shop.ratings?.average?.toFixed(1) || "N/A"}
                    </span>
                  </div>

                  <span className="text-xs text-gray-600">
                    ({shop.ratings?.count || 0} reviews)
                  </span>
                </div>

                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400 group-hover:text-[#67DCE5] transition-colors">
                  View details
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    );
  };

  useEffect(() => {
    console.log("Nearby shops updated:", nearbyShops);
  }, [nearbyShops]);

  return (
    <div className="w-full space-y-8 sm:space-y-10">
      {/* Header */}
      <div className="relative text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 mb-5">
          <span className="w-6 h-px bg-[#67DCE5]/60" />
          <span className="text-[10px] sm:text-xs font-semibold tracking-[0.24em] text-[#67DCE5] uppercase">
            Location Discovery
          </span>
          <span className="w-6 h-px bg-[#67DCE5]/60" />
        </div>

        <div className="flex justify-center mb-5">
          <div className="flex items-center justify-center w-12 h-12 rounded-xl border border-white/10 bg-white/[0.025]">
            <MapPin className="w-5 h-5 text-[#67DCE5]" />
          </div>
        </div>

        <h3 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.15] text-white">
          Find the right barber
          <span className="block text-[#67DCE5] mt-1">
            near you.
          </span>
        </h3>

        <p className="max-w-lg mx-auto mt-4 text-sm sm:text-base text-gray-500 leading-7">
          Discover exceptional barbershops around you. Choose your current
          location or explore shops in your preferred city.
        </p>
      </div>

      {/* Location Options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {/* GPS Card */}
        <div className="relative flex flex-col p-5 sm:p-7 rounded-2xl border border-white/[0.09] bg-[#0B0D0F] overflow-hidden transition-colors duration-300 hover:border-[#67DCE5]/30">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#67DCE5]/[0.08] border border-[#67DCE5]/15">
              <Navigation className="w-5 h-5 text-[#67DCE5]" />
            </div>

            <span className="text-[10px] uppercase tracking-[0.16em] font-medium text-gray-600 border border-white/[0.08] rounded-full px-2.5 py-1">
              Recommended
            </span>
          </div>

          <div className="mt-6 flex-1">
            <h4 className="text-lg font-semibold text-white">
              Use current location
            </h4>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Discover barbershops around your location.
            </p>

            <div className="flex items-center gap-2 mt-5 text-xs text-gray-500">
              <Crosshair className="w-3.5 h-3.5 text-[#67DCE5]" />
              <span>Precise results based on your GPS location</span>
            </div>
          </div>

          <Button
            onClick={handleGPSLocation}
            disabled={loading}
            className="w-full mt-7 h-12 rounded-xl bg-[#67DCE5] hover:bg-[#7ce5ec] text-[#050607] font-semibold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading && !shopsLoading ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Getting location...
              </>
            ) : (
              <>
                <Navigation className="w-4 h-4 mr-2" />
                Use GPS Location
                <ArrowUpRight className="w-4 h-4 ml-auto" />
              </>
            )}
          </Button>

          <p className="flex items-center gap-1.5 mt-3 text-[11px] text-gray-600">
            <Lock className="w-3 h-3" />
            Location permission will be requested by your browser.
          </p>
        </div>

        {/* City Search Card */}
        <div className="flex flex-col p-5 sm:p-7 rounded-2xl border border-white/[0.09] bg-[#0B0D0F] transition-colors duration-300 hover:border-[#67DCE5]/30">
          <div className="flex items-center justify-between">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-white/[0.04] border border-white/10">
              <Search className="w-5 h-5 text-gray-300" />
            </div>

            <span className="text-[10px] uppercase tracking-[0.16em] font-medium text-gray-600 border border-white/[0.08] rounded-full px-2.5 py-1">
              Manual search
            </span>
          </div>

          <div className="mt-6 flex-1">
            <h4 className="text-lg font-semibold text-white">
              Search by city
            </h4>

            <p className="mt-2 text-sm leading-6 text-gray-500">
              Explore barbershops in your preferred city.
            </p>

            <div className="mt-5 space-y-2">
              <Label
                htmlFor="location"
                className="text-xs font-medium text-gray-400"
              >
                Your city
              </Label>

              <div className="relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />

                <Input
                  id="location"
                  type="text"
                  placeholder="e.g. Indore, Bhopal, Ujjain"
                  value={manualLocation}
                  onChange={(e) => setManualLocation(e.target.value)}
                  onKeyDown={(e) =>
                    e.key === "Enter" && handleManualLocation()
                  }
                  disabled={loading}
                  className="h-12 pl-10 bg-[#08090A] border-white/10 rounded-xl text-sm text-white placeholder:text-gray-700 focus-visible:ring-1 focus-visible:ring-[#67DCE5]/50 focus-visible:border-[#67DCE5]/50 transition-all"
                />
              </div>
            </div>
          </div>

          <Button
            onClick={handleManualLocation}
            disabled={loading || !manualLocation.trim()}
            className="w-full mt-7 h-12 rounded-xl bg-white/[0.07] hover:bg-[#67DCE5] border border-white/10 hover:border-[#67DCE5] text-white hover:text-[#050607] font-semibold text-sm transition-all duration-300 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {loading && !shopsLoading ? (
              <>
                <Loader className="w-4 h-4 mr-2 animate-spin" />
                Finding barbershops...
              </>
            ) : (
              <>
                <Search className="w-4 h-4 mr-2" />
                Find Barbershops
                <ArrowUpRight className="w-4 h-4 ml-auto" />
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-xl border border-red-500/20 bg-red-500/[0.06]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-300">
              Something went wrong
            </p>
            <p className="mt-1 text-xs sm:text-sm leading-5 text-red-300/70">
              {error}
            </p>
          </div>
        </div>
      )}

      {/* Nearby Shops */}
      {renderShopsResults()}

      {/* Privacy Notice */}
      <div className="flex items-center justify-center gap-3 px-4 py-4 rounded-xl border border-white/[0.07] bg-white/[0.015]">
        <Lock className="w-4 h-4 shrink-0 text-[#67DCE5]/70" />
        <p className="text-[11px] sm:text-xs text-gray-500 leading-5 text-center">
          Your location is used only to find nearby barbershops and is not
          permanently stored.
        </p>
      </div>
    </div>
  );
}
