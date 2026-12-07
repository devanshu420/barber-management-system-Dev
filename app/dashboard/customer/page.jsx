"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  Scissors,
  LogOut,
  ArrowLeft,
  Edit,
  Shield,
  Calendar,
  Star,
  Camera,
  Wallet,
  Award,
  Clock,
  BadgeCheck,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";

export default function CustomerDashboard() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Editing state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [profilePhotoPreview, setProfilePhotoPreview] = useState(null);
  const [updating, setUpdating] = useState(false);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL ||
    "https://barber-book-155830263049.asia-south1.run.app";

  // Fetch user profile from backend
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token =
          typeof window !== "undefined" ? localStorage.getItem("token") : null;

        if (!token) {
          router.push("/auth/login");
          return;
        }

        const { data } = await axios.get(`${API_BASE_URL}/api/users/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Backend: { success: true, data: { ...user } }
        if (!data?.success || !data?.data) {
          console.error("Profile API returned invalid data:", data);
          return;
        }

        const user = data.data;

        setUserData({
          ...user,
          bookings: user.bookings ?? user.totalBookings ?? 0,
          reviews: user.reviews ?? user.totalReviews ?? 0,
          walletBalance: user.walletBalance ?? 0,
          loyaltyPoints: user.loyaltyPoints ?? 0,
          lastBookingAt: user.lastBookingAt
            ? new Date(user.lastBookingAt).toLocaleString()
            : null,
          joinDate: user.joinDate
            ? new Date(user.joinDate).toLocaleDateString()
            : new Date().toLocaleDateString(),
        });

        // Initialize edit form
        setEditName(user.name || "");
        setEditEmail(user.email || "");
        setEditPhone(user.phone || "");
        setProfilePhotoPreview(user.profilePhoto || null);

        // Cache basic info in localStorage if you want
        localStorage.setItem("userName", user.name || "");
        localStorage.setItem("userEmail", user.email || "");
        localStorage.setItem("userPhone", user.phone || "");
        localStorage.setItem(
          "userBookings",
          String(user.bookings ?? user.totalBookings ?? 0),
        );
        if (user.profilePhoto) {
          localStorage.setItem("userProfilePhoto", user.profilePhoto);
        }
        if (user._id || user.id) {
          localStorage.setItem("userId", user._id || user.id);
        }
      } catch (error) {
        const status = error?.response?.status;
        console.error("Error fetching profile:", {
          message: error?.message,
          status,
          data: error?.response?.data,
        });

        // Sirf 401 pe token clear karke login page
        if (status === 401) {
          localStorage.removeItem("token");
          router.push("/auth/login");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [API_BASE_URL, router]);

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("userName");
      localStorage.removeItem("userRole");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userPhone");
      localStorage.removeItem("userBookings");
      localStorage.removeItem("userProfilePhoto");
      localStorage.removeItem("userId");
      router.push("/auth/login");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setProfilePhotoFile(file);
    const url = URL.createObjectURL(file);
    setProfilePhotoPreview(url);
  };

  const handleProfileUpdate = async () => {
    try {
      setUpdating(true);
      const token =
        typeof window !== "undefined" ? localStorage.getItem("token") : null;

      if (!token) {
        router.push("/auth/login");
        return;
      }

      const formData = new FormData();
      formData.append("name", editName);
      formData.append("email", editEmail);
      formData.append("phone", editPhone);
      if (profilePhotoFile) {
        formData.append("profilePhoto", profilePhotoFile);
      }

      const { data } = await axios.put(
        `${API_BASE_URL}/api/users/update-profile`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (data.success) {
        const updated = data.user || data.data;

        // Update localStorage cache
        localStorage.setItem("userName", updated.name);
        localStorage.setItem("userEmail", updated.email);
        localStorage.setItem("userPhone", updated.phone);
        if (updated.profilePhoto) {
          localStorage.setItem("userProfilePhoto", updated.profilePhoto);
        }

        // Update state from backend response
        setUserData((prev) => ({
          ...prev,
          name: updated.name,
          email: updated.email,
          phone: updated.phone,
          profilePhoto: updated.profilePhoto || prev.profilePhoto,
          isEmailVerified: updated.isEmailVerified,
          isPhoneVerified: updated.isPhoneVerified,
        }));

        setIsEditing(false);
        setProfilePhotoFile(null);
        setProfilePhotoPreview(updated.profilePhoto || null);

        alert("Profile updated successfully");
      } else {
        alert(data.message || "Failed to update profile");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      const msg =
        error?.response?.data?.message ||
        "Failed to update profile. Please try again.";
      alert(msg);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050607] px-4 text-[#F5F5F0]">
        <div className="flex flex-col items-center gap-5">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06]">
            <Scissors className="h-7 w-7 animate-pulse text-[#67DCE5]" />
          </div>
          <div className="text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-neutral-500">
              BarberBook
            </p>
            <p className="mt-2 text-sm text-neutral-400">
              Loading your dashboard...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050607] px-4 text-[#F5F5F0]">
        <div className="bb-section-enter flex w-full max-w-md flex-col items-center rounded-3xl border border-white/[0.07] bg-[#08090A] px-6 py-12 text-center sm:px-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/[0.06]">
            <AlertCircle className="h-7 w-7 text-rose-300" />
          </div>

          <p className="mt-6 text-[10px] font-medium uppercase tracking-[0.28em] text-neutral-500">
            Something Went Wrong
          </p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.02em] text-[#F5F5F0]">
            Unable to load user data
          </h2>
          <p className="mt-3 text-sm leading-6 text-neutral-400">
            We could not load your account details. Please try again later.
          </p>

          <Button
            onClick={() => router.push("/")}
            className="mt-8 h-11 cursor-pointer rounded-full bg-[#67DCE5] px-6 text-sm font-semibold text-[#04191B] transition-colors hover:bg-[#8AE7EE]"
          >
            Go Home
          </Button>
        </div>
      </div>
    );
  }

  const avatarContent = userData.profilePhoto ? (
    <img
      src={profilePhotoPreview || userData.profilePhoto}
      alt={userData.name}
      className="h-full w-full object-cover"
    />
  ) : (
    <span className="text-4xl font-semibold text-[#04191B]">
      {userData.name?.charAt(0).toUpperCase()}
    </span>
  );

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#050607] text-[#F5F5F0]">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(103,220,229,0.06),transparent_65%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:100%_88px] opacity-40" />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-10 lg:px-8">
        {/* Header */}
        <header className="bb-section-enter">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
            <div className="flex min-w-0 items-start gap-3 sm:gap-4">
              <Link href="/">
                <Button
                  variant="ghost"
                  size="sm"
                  className="group h-10 cursor-pointer rounded-full border border-white/[0.08] bg-white/[0.02] px-3.5 text-neutral-400 transition-all duration-300 hover:border-[#67DCE5]/25 hover:bg-[#67DCE5]/[0.05] hover:text-[#67DCE5]"
                >
                  <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                </Button>
              </Link>

              <div className="min-w-0">
                <p className="text-[10px] font-medium uppercase tracking-[0.28em] text-[#67DCE5]/75">
                  Customer Dashboard
                </p>
                <h1 className="mt-2 truncate text-3xl font-semibold leading-tight tracking-[-0.03em] text-[#F5F5F0] sm:text-4xl lg:text-5xl">
                  Welcome back, {userData.name?.split(" ")[0]}
                </h1>
                <p className="mt-3 text-sm leading-6 text-neutral-400">
                  Manage your profile, appointments, reviews, and rewards.
                </p>
              </div>
            </div>

            <Button
              onClick={handleLogout}
              className="h-10 shrink-0 cursor-pointer rounded-full border border-rose-400/20 bg-rose-500/[0.07] px-5 text-sm font-medium text-rose-200 transition-all duration-300 hover:border-rose-400/40 hover:bg-rose-500/[0.12]"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          </div>

          <div className="mt-8 h-px w-full bg-gradient-to-r from-transparent via-white/12 to-transparent" />
        </header>

        {/* Profile + stats */}
        <section className="bb-section-enter mt-8 grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)]">
          {/* Profile */}
          <div className="overflow-hidden rounded-3xl border border-white/[0.07] bg-[#08090A]">
            <div className="p-5 sm:p-7">
              <div className="flex flex-col gap-6 md:flex-row md:gap-8">
                {/* Avatar */}
                <div className="flex shrink-0 flex-col items-center">
                  <div className="group relative">
                    <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.08] bg-[#67DCE5] sm:h-28 sm:w-28">
                      {avatarContent}
                    </div>

                    {isEditing && (
                      <label className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#67DCE5]/30 bg-[#08090A] text-[#67DCE5] transition-colors hover:bg-[#67DCE5]/[0.1]">
                        <Camera className="h-4 w-4" />
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          className="hidden"
                          onChange={handlePhotoChange}
                        />
                      </label>
                    )}
                  </div>

                  {isEditing ? (
                    <p className="mt-4 text-center text-[10px] leading-4 text-neutral-500">
                      JPG, PNG or WEBP. Max 5MB.
                    </p>
                  ) : (
                    <p className="mt-4 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500">
                      Member since {userData.joinDate}
                    </p>
                  )}
                </div>

                {/* Info */}
                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <div className="space-y-5">
                      <div>
                        <label
                          htmlFor="customer-name"
                          className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                        >
                          Full Name
                        </label>
                        <input
                          id="customer-name"
                          type="text"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-12 w-full rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 text-sm text-[#F5F5F0] outline-none transition-colors placeholder:text-neutral-600 focus:border-[#67DCE5]/40 focus:bg-white/[0.035]"
                          placeholder="Enter your name"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="customer-email"
                            className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                          >
                            Email
                          </label>
                          <input
                            id="customer-email"
                            type="email"
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            className="h-12 w-full rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 text-sm text-[#F5F5F0] outline-none transition-colors placeholder:text-neutral-600 focus:border-[#67DCE5]/40 focus:bg-white/[0.035]"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="customer-phone"
                            className="mb-2 block text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-400"
                          >
                            Phone
                          </label>
                          <input
                            id="customer-phone"
                            type="tel"
                            value={editPhone}
                            onChange={(e) => setEditPhone(e.target.value)}
                            className="h-12 w-full rounded-2xl border border-white/[0.08] bg-white/[0.02] px-4 text-sm text-[#F5F5F0] outline-none transition-colors placeholder:text-neutral-600 focus:border-[#67DCE5]/40 focus:bg-white/[0.035]"
                            placeholder="10-digit number"
                          />
                        </div>
                      </div>

                      <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row">
                        <Button
                          type="button"
                          variant="outline"
                          disabled={updating}
                          onClick={() => {
                            setIsEditing(false);
                            setEditName(userData.name || "");
                            setEditEmail(userData.email || "");
                            setEditPhone(userData.phone || "");
                            setProfilePhotoFile(null);
                            setProfilePhotoPreview(
                              userData.profilePhoto || null,
                            );
                          }}
                          className="h-11 cursor-pointer rounded-full border-white/[0.08] bg-white/[0.02] px-6 text-sm font-medium text-neutral-200 transition-colors hover:bg-white/[0.06] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Cancel
                        </Button>

                        <Button
                          disabled={updating}
                          onClick={handleProfileUpdate}
                          className="h-11 cursor-pointer rounded-full bg-[#67DCE5] px-6 text-sm font-semibold text-[#04191B] transition-colors hover:bg-[#8AE7EE] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {updating ? "Saving..." : "Save Changes"}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div className="min-w-0">
                          <h2 className="truncate text-2xl font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-3xl">
                            {userData.name}
                          </h2>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-2 rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#67DCE5]">
                              <Shield className="h-3 w-3" />
                              {userData.role}
                            </span>

                            <span
                              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] ${
                                userData.isEmailVerified
                                  ? "border-emerald-400/20 bg-emerald-500/[0.07] text-emerald-300"
                                  : "border-amber-400/20 bg-amber-500/[0.07] text-amber-300"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  userData.isEmailVerified
                                    ? "bg-emerald-400"
                                    : "bg-amber-400"
                                }`}
                              />
                              Email{" "}
                              {userData.isEmailVerified ? "verified" : "pending"}
                            </span>
                          </div>
                        </div>

                        <Button
                          onClick={() => setIsEditing(true)}
                          className="h-10 shrink-0 cursor-pointer rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06] px-4 text-xs font-medium text-[#67DCE5] transition-all duration-300 hover:border-[#67DCE5]/40 hover:bg-[#67DCE5]/[0.11] sm:text-sm"
                        >
                          <Edit className="mr-1.5 h-4 w-4" />
                          Edit Profile
                        </Button>
                      </div>

                      <div className="mt-6 space-y-3 border-t border-white/[0.06] pt-6">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02]">
                            <Mail className="h-4 w-4 text-[#67DCE5]" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500">
                              Email
                            </p>
                            <p className="mt-0.5 break-all text-sm text-neutral-200">
                              {userData.email}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02]">
                            <Phone className="h-4 w-4 text-[#67DCE5]" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500">
                              Phone
                            </p>
                            <p className="mt-0.5 text-sm text-neutral-200">
                              {userData.phone}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-1">
            <div className="group rounded-3xl border border-white/[0.07] bg-[#08090A] p-5 transition-colors duration-300 hover:border-[#67DCE5]/20 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-neutral-500">
                    Total Bookings
                  </p>
                  <p className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-[#F5F5F0]">
                    {userData.bookings}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#67DCE5]/15 bg-[#67DCE5]/[0.05]">
                  <Calendar className="h-4 w-4 text-[#67DCE5]" />
                </span>
              </div>

              <p className="mt-4 text-xs leading-5 text-neutral-500">
                Keep your grooming on schedule.
              </p>
            </div>

            <div className="group rounded-3xl border border-white/[0.07] bg-[#08090A] p-5 transition-colors duration-300 hover:border-[#67DCE5]/20 sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-neutral-500">
                    Reviews
                  </p>
                  <p className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-[#F5F5F0]">
                    {userData.reviews}
                  </p>
                </div>

                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02]">
                  <Star className="h-4 w-4 text-[#67DCE5]" />
                </span>
              </div>

              <p className="mt-4 text-xs leading-5 text-neutral-500">
                Share feedback to help your barbers.
              </p>
            </div>
          </div>
        </section>

        {/* Contact + overview */}
        <section className="bb-section-enter mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-5 lg:grid-cols-2">
          {/* Contact */}
          <div className="rounded-3xl border border-white/[0.07] bg-[#08090A] p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#67DCE5]/15 bg-[#67DCE5]/[0.05]">
                <User className="h-4 w-4 text-[#67DCE5]" />
              </span>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-xl">
                Contact Information
              </h3>
            </div>

            <div className="mt-6 divide-y divide-white/[0.05]">
              <div className="flex items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 shrink-0 text-[#67DCE5]" />
                  <span className="text-sm text-neutral-400">
                    Email address
                  </span>
                </div>
                <span className="max-w-[60%] truncate text-right text-sm font-medium text-neutral-200">
                  {userData.email}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3">
                  <Phone className="h-4 w-4 shrink-0 text-[#67DCE5]" />
                  <span className="text-sm text-neutral-400">Phone number</span>
                </div>
                <span className="text-right text-sm font-medium text-neutral-200">
                  {userData.phone}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-4">
                <div className="flex items-center gap-3">
                  <Scissors className="h-4 w-4 shrink-0 text-[#67DCE5]" />
                  <span className="text-sm text-neutral-400">Account type</span>
                </div>
                <span className="rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/[0.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#67DCE5]">
                  {userData.role}
                </span>
              </div>
            </div>
          </div>

          {/* Account overview */}
          <div className="rounded-3xl border border-white/[0.07] bg-[#08090A] p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.02]">
                <BadgeCheck className="h-4 w-4 text-[#67DCE5]" />
              </span>
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[#F5F5F0] sm:text-xl">
                Account Overview
              </h3>
            </div>

            <div className="mt-6 divide-y divide-white/[0.05]">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-sm text-neutral-400">Member since</span>
                <span className="text-sm font-medium text-neutral-200">
                  {userData.joinDate}
                </span>
              </div>

              {userData.lastBookingAt && (
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="flex items-center gap-2 text-sm text-neutral-400">
                    <Clock className="h-3.5 w-3.5 text-neutral-600" />
                    Last booking
                  </span>
                  <span className="max-w-[60%] truncate text-right text-sm font-medium text-neutral-200">
                    {userData.lastBookingAt}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-sm text-neutral-400">Total bookings</span>
                <span className="text-sm font-semibold text-[#67DCE5]">
                  {userData.bookings}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-sm text-neutral-400">Reviews given</span>
                <span className="text-sm font-semibold text-[#67DCE5]">
                  {userData.reviews}
                </span>
              </div>

              {typeof userData.walletBalance !== "undefined" && (
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="flex items-center gap-2 text-sm text-neutral-400">
                    <Wallet className="h-3.5 w-3.5 text-neutral-600" />
                    Wallet balance
                  </span>
                  <span className="text-sm font-semibold text-emerald-300">
                    ₹{userData.walletBalance}
                  </span>
                </div>
              )}

              {typeof userData.loyaltyPoints !== "undefined" && (
                <div className="flex items-center justify-between gap-4 py-3.5">
                  <span className="flex items-center gap-2 text-sm text-neutral-400">
                    <Award className="h-3.5 w-3.5 text-neutral-600" />
                    Loyalty points
                  </span>
                  <span className="text-sm font-semibold text-[#67DCE5]">
                    {userData.loyaltyPoints}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between gap-4 py-3.5">
                <span className="text-sm text-neutral-400">Your rating</span>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < 4
                          ? "fill-[#67DCE5] text-[#67DCE5]"
                          : "text-neutral-700"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Actions */}
        <section className="bb-section-enter mt-4 grid grid-cols-1 gap-3 sm:mt-5 sm:gap-4 md:grid-cols-3">
          <Link href="/booking" className="block">
            <Button className="h-12 w-full cursor-pointer rounded-full bg-[#67DCE5] text-sm font-semibold text-[#04191B] transition-all duration-300 hover:bg-[#8AE7EE] hover:shadow-[0_18px_40px_-20px_rgba(103,220,229,0.45)]">
              Book New Appointment
            </Button>
          </Link>

          <Link href="/my-booking" className="block">
            <Button className="h-12 w-full cursor-pointer rounded-full border border-white/[0.08] bg-white/[0.02] text-sm font-medium text-neutral-200 transition-all duration-300 hover:border-[#67DCE5]/25 hover:bg-[#67DCE5]/[0.05] hover:text-[#67DCE5]">
              View Bookings
            </Button>
          </Link>

          <Button
            onClick={handleLogout}
            className="h-12 w-full cursor-pointer rounded-full border border-rose-400/20 bg-rose-500/[0.07] text-sm font-medium text-rose-200 transition-all duration-300 hover:border-rose-400/40 hover:bg-rose-500/[0.12]"
          >
            Sign Out
          </Button>
        </section>
      </div>

      <style jsx global>{`
        .bb-section-enter {
          animation: bbSectionEnter 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes bbSectionEnter {
          from {
            opacity: 0;
            transform: translateY(16px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .bb-section-enter {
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