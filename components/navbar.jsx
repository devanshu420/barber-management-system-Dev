"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import {
  Menu,
  X,
  User,
  LogOut,
  ChevronDown,
  Bell,
  AlertCircle,
  Scissors,
  ArrowUpRight,
} from "lucide-react";

// TEMP: socket.io temporarily disabled
// import { io } from "socket.io-client";

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userName, setUserName] = useState("");
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [userAvatar, setUserAvatar] = useState(null);

  const router = useRouter();
  const pathname = usePathname();

  const navLinks = [
    { name: "Services", href: "/services" },
    { name: "About", href: "/about" },
    { name: "Contact", href: "/contact" },
    { name: "Bookings", href: "/my-booking" },
    { name: "AI Hairstyle", href: "/hairstyle-generation" },
  ];

  // =========================================
  // AUTHENTICATION
  // =========================================

  useEffect(() => {
    try {
      const token = localStorage.getItem("token");
      const storedName = localStorage.getItem("userName");

      setIsAuthenticated(!!token);
      setUserName(storedName || "User");
      setUserAvatar(localStorage.getItem("userProfilePhoto") || null);
    } catch (error) {
      console.error("Error reading user data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // =========================================
  // TEMP: SOCKET.IO NOTIFICATIONS DISABLED
  // =========================================

  // useEffect(() => {
  //   const userId = localStorage.getItem("userId");

  //   if (!userId) return;

  //   const socket = io(process.env.NEXT_PUBLIC_API_URL, {
  //     transports: ["websocket"],
  //   });

  //   socket.on("connect", () => {
  //     socket.emit("joinUserRoom", userId);
  //     console.log("Navbar socket connected:", userId);
  //   });

  //   socket.on("bookingUpdate", (data) => {
  //     addNotification(data);
  //   });

  //   return () => {
  //     socket.disconnect();
  //   };
  // }, []);

  // =========================================
  // GLOBAL BOOKING EVENT
  // =========================================

  const addNotification = (data = {}) => {
    const message =
      data.message ||
      (data.type === "cancelled"
        ? "Your booking was cancelled"
        : data.type === "rescheduled"
          ? "Your booking was rescheduled"
          : "Your booking has been updated");

    setNotifications((prev) => [
      {
        message,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
      ...prev,
    ]);
  };

  useEffect(() => {
    const handler = (event) => {
      addNotification(event.detail || {});
    };

    window.addEventListener("bb-booking-update", handler);

    return () => {
      window.removeEventListener("bb-booking-update", handler);
    };
  }, []);

  // =========================================
  // CLOSE DROPDOWNS ON OUTSIDE CLICK
  // =========================================

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".profile-dropdown")) {
        setIsProfileOpen(false);
      }

      if (!event.target.closest(".notification-dropdown")) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsProfileOpen(false);
    setShowNotifications(false);
  }, [pathname]);

  // =========================================
  // HANDLERS
  // =========================================

  const handleLogout = () => {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("userName");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("userId");
      localStorage.removeItem("userRole");

      setIsAuthenticated(false);
      setUserName("");
      setUserAvatar(null);
      setIsMenuOpen(false);
      setIsProfileOpen(false);
      setShowNotifications(false);

      router.push("https://barber-book-dev.vercel.app/");
    } catch (error) {
      console.error("Error during logout:", error);
    }
  };

  const handleSignIn = () => {
    setIsMenuOpen(false);
    router.push("/auth/login");
  };

  const isActive = (href) => {
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // =========================================
  // NOTIFICATION COMPONENT
  // =========================================

  const NotificationList = () => (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#67DCE5]/15 bg-[#67DCE5]/[0.08]">
            <Bell size={15} className="text-[#67DCE5]" />
          </div>

          <div>
            <p className="text-sm font-semibold tracking-wide text-[#F1EFE9]">
              Notifications
            </p>
            <p className="text-[11px] text-white/40">
              Your latest updates
            </p>
          </div>
        </div>

        <span className="rounded-full border border-[#67DCE5]/20 bg-[#67DCE5]/10 px-2.5 py-1 text-[10px] font-semibold text-[#67DCE5]">
          {notifications.length} NEW
        </span>
      </div>

      {/* Notification items */}
      <div className="max-h-72 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.03]">
              <AlertCircle size={21} className="text-white/30" />
            </div>

            <p className="text-sm font-medium text-white/75">
              All caught up
            </p>

            <p className="mt-1 text-xs text-white/35">
              No new notifications at the moment.
            </p>
          </div>
        ) : (
          notifications.map((notification, index) => (
            <div
              key={`${notification.time}-${index}`}
              className="group flex gap-3 border-b border-white/[0.05] px-5 py-4 transition-colors last:border-0 hover:bg-white/[0.035]"
            >
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#67DCE5]/[0.08]">
                <Bell size={14} className="text-[#67DCE5]" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-[13px] leading-relaxed text-white/80">
                  {notification.message}
                </p>

                <p className="mt-1.5 text-[10px] text-white/35">
                  {notification.time}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  // =========================================
  // LOADING STATE
  // =========================================

  if (isLoading) {
    return (
      <nav className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#08090A]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/barberbook-logo.png"
              alt="BarberBook"
              width={38}
              height={38}
              priority
              className="object-contain"
            />

            <span className="text-lg font-bold tracking-tight text-white">
              Barber<span className="text-[#67DCE5]">Book</span>
            </span>
          </Link>

          <div className="h-9 w-9 animate-pulse rounded-full bg-white/[0.07]" />
        </div>
      </nav>
    );
  }

  // =========================================
  // MAIN NAVBAR
  // =========================================

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/[0.07] bg-[#08090A]/100 text-[#F1EFE9] shadow-[0_8px_30px_rgba(0,0,0,0.18)] backdrop-blur-2xl">

      {/* =====================================
          DESKTOP NAVBAR
      ===================================== */}

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="flex h-[76px] items-center justify-between gap-6">

          {/* LOGO */}

          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2.5"
          >
            <div className="relative flex h-10 w-10 items-center justify-center">
              <Image
                src="/barberbook-logo.png"
                alt="BarberBook Logo"
                width={40}
                height={40}
                priority
                className="object-contain transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-105"
              />
            </div>

            <div className="flex flex-col">
              <span className="text-[19px] font-bold leading-none tracking-[-0.7px] text-[#F1EFE9]">
                Barber<span className="text-[#67DCE5]">Book</span>
              </span>

              <span className="mt-1 text-[8px] font-medium uppercase tracking-[2.8px] text-white/35">
                The Art of Grooming
              </span>
            </div>
          </Link>

          {/* DESKTOP LINKS */}

          <div className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href);

              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`group relative flex h-10 items-center px-3.5 text-[13px] font-medium tracking-wide transition-colors duration-300 ${
                    active
                      ? "text-[#67DCE5]"
                      : "text-white/60 hover:text-[#F1EFE9]"
                  }`}
                >
                  {link.name}

                  <span
                    className={`absolute bottom-[3px] left-3.5 right-3.5 h-px origin-left bg-[#67DCE5] transition-transform duration-300 ${
                      active
                        ? "scale-x-100"
                        : "scale-x-0 group-hover:scale-x-100"
                    }`}
                  />
                </Link>
              );
            })}
          </div>

          {/* DESKTOP ACTIONS */}

          <div className="hidden shrink-0 items-center gap-4 lg:flex">

            {isAuthenticated ? (
              <>
                {/* NOTIFICATIONS */}

                <div className="notification-dropdown relative">
                  <button
                    type="button"
                    aria-label="Notifications"
                    aria-expanded={showNotifications}
                    aria-haspopup="true"
                    onClick={() =>
                      setShowNotifications((prev) => !prev)
                    }
                    className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border transition-all duration-300 ${
                      showNotifications
                        ? "border-[#67DCE5]/30 bg-[#67DCE5]/10"
                        : "border-transparent hover:border-white/10 hover:bg-white/[0.05]"
                    }`}
                  >
                    <Bell
                      size={19}
                      className={
                        showNotifications
                          ? "text-[#67DCE5]"
                          : "text-white/65"
                      }
                    />

                    {notifications.length > 0 && (
                      <span className="absolute right-1 top-1 flex h-[15px] min-w-[15px] items-center justify-center rounded-full border-2 border-[#08090A] bg-[#67DCE5] px-1 text-[8px] font-bold text-black">
                        {notifications.length > 9
                          ? "9+"
                          : notifications.length}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <div className="dropdown-enter absolute right-0 top-[calc(100%+14px)] z-[60] w-[340px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101214] shadow-[0_20px_60px_rgba(0,0,0,0.55)]">
                      <NotificationList />
                    </div>
                  )}
                </div>

                {/* SEPARATOR */}

                <div className="h-7 w-px bg-white/[0.10]" />

                {/* PROFILE */}

                <div className="profile-dropdown relative">
                  <button
                    type="button"
                    aria-expanded={isProfileOpen}
                    aria-haspopup="true"
                    onClick={() =>
                      setIsProfileOpen((prev) => !prev)
                    }
                    className={`group flex cursor-pointer items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-3 transition-all duration-300 ${
                      isProfileOpen
                        ? "border-white/[0.13] bg-white/[0.06]"
                        : "border-transparent hover:border-white/[0.08] hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border border-[#67DCE5]/30 bg-[#67DCE5]/10 text-xs font-bold text-[#67DCE5]">
                      {userAvatar ? (
                        <img
                          src={userAvatar}
                          alt={userName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        userName?.charAt(0).toUpperCase()
                      )}
                    </div>

                    <span className="max-w-[105px] truncate text-[12px] font-medium text-white/80 transition group-hover:text-white">
                      {userName}
                    </span>

                    <ChevronDown
                      size={14}
                      className={`text-white/40 transition-transform duration-300 ${
                        isProfileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {isProfileOpen && (
                    <div className="dropdown-enter absolute right-0 top-[calc(100%+14px)] z-[60] w-[230px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101214] p-2 shadow-[0_20px_60px_rgba(0,0,0,0.55)]">

                      {/* USER INFO */}

                      <div className="mb-2 flex items-center gap-3 border-b border-white/[0.07] px-3 py-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#67DCE5]/30 bg-[#67DCE5]/10 text-sm font-bold text-[#67DCE5]">
                          {userAvatar ? (
                            <img
                              src={userAvatar}
                              alt={userName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            userName?.charAt(0).toUpperCase()
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">
                            {userName}
                          </p>
                          <p className="mt-0.5 text-[10px] uppercase tracking-wider text-white/35">
                            BarberBook Member
                          </p>
                        </div>
                      </div>

                      {/* DASHBOARD */}

                      <Link
                        href="/dashboard/customer"
                        onClick={() => setIsProfileOpen(false)}
                        className="group flex items-center justify-between rounded-xl px-3 py-2.5 text-[13px] text-white/65 transition-all duration-200 hover:bg-white/[0.05] hover:text-[#67DCE5]"
                      >
                        <span className="flex items-center gap-3">
                          <User size={16} />
                          Dashboard
                        </span>

                        <ArrowUpRight
                          size={14}
                          className="opacity-0 transition group-hover:opacity-100"
                        />
                      </Link>

                      {/* LOGOUT */}

                      <button
                        onClick={handleLogout}
                        className="mt-1 flex w-full cursor-pointer items-center gap-3 rounded-xl border-t border-white/[0.07] px-3 py-3 text-left text-[13px] text-white/55 transition-all duration-200 hover:bg-red-500/[0.07] hover:text-red-400"
                      >
                        <LogOut size={16} />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <button
                onClick={handleSignIn}
                className="group flex h-10 cursor-pointer items-center gap-3 rounded-full bg-[#67DCE5] px-6 text-[12px] font-bold uppercase tracking-[1.2px] text-[#08090A] transition-all duration-300 hover:bg-[#8CE8EE] hover:shadow-[0_5px_25px_rgba(103,220,229,0.12)]"
              >
                Sign In
                <ArrowUpRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            )}
          </div>

          {/* MOBILE RIGHT ACTIONS */}

          <div className="ml-auto flex items-center gap-2 lg:hidden">

            {isAuthenticated && (
              <div className="notification-dropdown relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  aria-expanded={showNotifications}
                  onClick={() =>
                    setShowNotifications((prev) => !prev)
                  }
                  className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.07] bg-white/[0.03] transition hover:bg-white/[0.07]"
                >
                  <Bell size={18} className="text-white/75" />

                  {notifications.length > 0 && (
                    <span className="absolute right-1 top-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-[#67DCE5] px-1 text-[8px] font-bold text-black">
                      {notifications.length > 9
                        ? "9+"
                        : notifications.length}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="dropdown-enter absolute right-0 top-[calc(100%+12px)] z-[70] w-[min(340px,calc(100vw-32px))] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101214] shadow-2xl">
                    <NotificationList />
                  </div>
                )}
              </div>
            )}

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              onClick={() => {
                setIsMenuOpen((prev) => !prev);
                setShowNotifications(false);
              }}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] transition-all duration-300 hover:border-[#67DCE5]/30 hover:bg-[#67DCE5]/[0.06]"
            >
              {isMenuOpen ? (
                <X size={20} className="text-[#67DCE5]" />
              ) : (
                <Menu size={20} className="text-white/80" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* =====================================
          MOBILE NAVIGATION
      ===================================== */}

      {isMenuOpen && (
        <div className="mobile-menu-enter absolute left-0 right-0 top-full z-50 max-h-[calc(100dvh-76px)] overflow-y-auto border-b border-white/[0.08] bg-[#090B0C]/[0.98] shadow-[0_25px_50px_rgba(0,0,0,0.55)] backdrop-blur-2xl lg:hidden">

          <div className="mx-auto max-w-7xl px-5 pb-6 pt-5 sm:px-8">

            {/* MOBILE NAV LINKS */}

            <div className="mb-5">
              <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-[2.5px] text-white/30">
                Navigation
              </p>

              <div className="space-y-1">
                {navLinks.map((link, index) => {
                  const active = isActive(link.href);

                  return (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setIsMenuOpen(false)}
                      style={{
                        animationDelay: `${index * 45}ms`,
                      }}
                      className={`mobile-link-enter group flex min-h-[48px] items-center justify-between rounded-xl px-4 text-[14px] font-medium transition-all duration-300 ${
                        active
                          ? "bg-[#67DCE5]/[0.07] text-[#67DCE5]"
                          : "text-white/65 hover:bg-white/[0.04] hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        {active && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#67DCE5]" />
                        )}
                        {link.name}
                      </span>

                      <ArrowUpRight
                        size={15}
                        className={`transition-all duration-300 ${
                          active
                            ? "text-[#67DCE5]"
                            : "text-white/20 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#67DCE5]"
                        }`}
                      />
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* DIVIDER */}

            <div className="mb-5 h-px bg-white/[0.07]" />

            {/* AUTHENTICATED USER */}

            {isAuthenticated ? (
              <div className="space-y-2">

                {/* USER CARD */}

                <div className="mb-3 flex items-center gap-3 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#67DCE5]/30 bg-[#67DCE5]/10 text-sm font-bold text-[#67DCE5]">
                    {userAvatar ? (
                      <img
                        src={userAvatar}
                        alt={userName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      userName?.charAt(0).toUpperCase()
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {userName}
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-[1.5px] text-white/35">
                      BarberBook Member
                    </p>
                  </div>

                  <Scissors
                    size={19}
                    className="text-[#67DCE5]/60"
                  />
                </div>

                {/* DASHBOARD */}

                <Link
                  href="/dashboard/customer"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex min-h-12 items-center gap-3 rounded-xl px-4 text-sm text-white/65 transition hover:bg-white/[0.05] hover:text-[#67DCE5]"
                >
                  <User size={18} />
                  Dashboard
                </Link>

                {/* NOTIFICATIONS */}

                <div className="notification-dropdown">
                  <button
                    type="button"
                    aria-expanded={showNotifications}
                    onClick={() =>
                      setShowNotifications((prev) => !prev)
                    }
                    className="flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl px-4 text-sm text-white/65 transition hover:bg-white/[0.05] hover:text-[#67DCE5]"
                  >
                    <Bell size={18} />

                    <span>Notifications</span>

                    {notifications.length > 0 && (
                      <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-[#67DCE5] px-1.5 text-[10px] font-bold text-black">
                        {notifications.length > 9
                          ? "9+"
                          : notifications.length}
                      </span>
                    )}

                    <ChevronDown
                      size={15}
                      className={`ml-auto transition-transform ${
                        showNotifications ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {showNotifications && (
                    <div className="mx-1 mt-2 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#101214]">
                      <NotificationList />
                    </div>
                  )}
                </div>

                {/* LOGOUT */}

                <button
                  onClick={handleLogout}
                  className="mt-3 flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-xl border border-red-400/10 bg-red-400/[0.04] px-4 text-sm font-medium text-red-400 transition hover:bg-red-400/[0.09]"
                >
                  <LogOut size={18} />
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                onClick={handleSignIn}
                className="group flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#67DCE5] text-sm font-bold uppercase tracking-[1.2px] text-[#08090A] transition-all duration-300 hover:bg-[#8CE8EE]"
              >
                Sign In
                <ArrowUpRight
                  size={17}
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </button>
            )}

            {/* MOBILE FOOTER */}

            <div className="mt-6 flex items-center justify-between border-t border-white/[0.06] pt-4">
              <span className="text-[9px] font-medium uppercase tracking-[2px] text-white/25">
                The Art of Grooming
              </span>

              <span className="text-[10px] font-medium text-[#67DCE5]/50">
                BarberBook ©
              </span>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          ANIMATIONS
      ===================================== */}

      <style jsx>{`
        @keyframes dropdownEnter {
          from {
            opacity: 0;
            transform: translateY(-8px) scale(0.98);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes mobileMenuEnter {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes mobileLinkEnter {
          from {
            opacity: 0;
            transform: translateY(8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .dropdown-enter {
          animation: dropdownEnter 0.22s ease-out both;
          transform-origin: top right;
        }

        .mobile-menu-enter {
          animation: mobileMenuEnter 0.25s ease-out both;
        }

        .mobile-link-enter {
          animation: mobileLinkEnter 0.35s ease-out both;
        }

        @media (prefers-reduced-motion: reduce) {
          .dropdown-enter,
          .mobile-menu-enter,
          .mobile-link-enter {
            animation: none;
          }
        }
      `}</style>
    </nav>
  );
}