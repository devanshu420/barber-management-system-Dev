"use client";


import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
// TEMP: socket.io temporarily disabled
// import io from "socket.io-client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Scissors,
  CalendarClock,
  Star,
  Clock,
  Gift,
  Smartphone,
  ArrowRight,
  X,
} from "lucide-react";


gsap.registerPlugin(ScrollTrigger);


const features = [
  {
    icon: Scissors,
    title: "Expert Barbers",
    description: "Professionally trained barbers for every style.",
  },
  {
    icon: CalendarClock,
    title: "Instant Booking",
    description: "Book your seat anytime, no waiting hassle.",
  },
  {
    icon: Star,
    title: "Top Rated",
    description: "4.9 stars with 1000+ happy clients.",
  },
  {
    icon: Clock,
    title: "Quick Service",
    description: "Get styled in just 15 minutes average.",
  },
  {
    icon: Gift,
    title: "Loyalty Rewards",
    description: "Earn points and redeem exciting offers.",
  },
  {
    icon: Smartphone,
    title: "Smart Reminders",
    description: "Never miss your appointment again.",
  },
];


const HERO_VIDEO_URL =
  "https://ik.imagekit.io/asdf5690/barber-book/Intro%20Video/Fire_Barber_Shop_Promo_-_ATLMDERON_1080P.mp4";


// --------------------------------------------------
// BUTTON COMPONENT
// --------------------------------------------------


const Button = ({
  children,
  variant = "primary",
  size = "default",
  className = "",
  ...props
}) => {
  const base =
    "group inline-flex items-center justify-center gap-3 border text-sm font-semibold uppercase tracking-[0.08em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67DCE5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090A] disabled:pointer-events-none disabled:opacity-50";


  const variants = {
    primary:
      "border-[#67DCE5] bg-[#67DCE5] text-[#04191B] hover:border-[#8FE7EE] hover:bg-[#8FE7EE]",
    outline:
      "border-white/20 bg-transparent text-[#F5F5F0] hover:border-[#67DCE5]/60 hover:bg-[#67DCE5]/5 hover:text-white",
  };


  const sizes = {
    default: "px-6 py-3",
    large: "px-8 py-4",
  };


  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size] || sizes.default} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};


// --------------------------------------------------
// HOME COMPONENT
// --------------------------------------------------


const Home = () => {
  const router = useRouter();


  const pageRef = useRef(null);
  const heroRef = useRef(null);
  const featuresRef = useRef(null);
  const [notifications, setNotifications] = useState([]);
  const [activeNotification, setActiveNotification] = useState(null);


  // --------------------------------------------------
  // BARBER REDIRECT
  // --------------------------------------------------


  useEffect(() => {
    if (typeof window === "undefined") return;


    const role = window.localStorage.getItem("userRole");


    if (role === "barber") {
      router.replace(
        "https://barber-book-dev.vercel.app/barber-shop"
      );
    }
  }, [router]);


  // --------------------------------------------------
  // TEMP: SOCKET.IO BOOKING NOTIFICATIONS DISABLED
  // --------------------------------------------------


  // useEffect(() => {
  //   if (typeof window === "undefined") return;


  //   const userId = window.localStorage.getItem("userId");


  //   if (!userId) return;


  //   const socket = io(process.env.NEXT_PUBLIC_API_URL);


  //   socket.emit("joinUserRoom", userId);


  //   const handleBookingUpdate = (data) => {
  //     setNotifications((previous) => [...previous, data]);
  //     setActiveNotification(data);
  //   };


  //   socket.on("bookingUpdate", handleBookingUpdate);


  //   return () => {
  //     socket.off("bookingUpdate", handleBookingUpdate);
  //     socket.disconnect();
  //   };
  // }, []);


  // --------------------------------------------------
  // GSAP ANIMATIONS
  // --------------------------------------------------


  useEffect(() => {
    const page = pageRef.current;


    if (!page) return;


    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;


    const context = gsap.context(() => {
      // Reduced motion accessibility
      if (prefersReducedMotion) {
        gsap.set(
          [
            ".hero-eyebrow",
            ".hero-heading-line",
            ".hero-description",
            ".hero-actions > *",
            ".feature-header-item",
            ".feature-item",
            ".feature-icon",
            ".feature-separator",
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
          }
        );


        gsap.set(".feature-separator", {
          scaleX: 1,
        });


        return;
      }


      // HERO ENTRANCE ANIMATION
      const heroTimeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });


      heroTimeline
        .fromTo(
          ".hero-eyebrow",
          {
            opacity: 0,
            y: 20,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            delay: 0.25,
          }
        )
        .fromTo(
          ".hero-heading-line",
          {
            opacity: 0,
            y: 55,
            rotateX: 8,
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            duration: 1,
            stagger: 0.16,
          },
          "-=0.4"
        )
        .fromTo(
          ".hero-description",
          {
            opacity: 0,
            y: 25,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          "-=0.5"
        )
        .fromTo(
          ".hero-actions > *",
          {
            opacity: 0,
            y: 22,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.14,
          },
          "-=0.35"
        );


      // FEATURES SECTION ANIMATION
      const featureTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: featuresRef.current,
          start: "top 78%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });


      featureTimeline
        .fromTo(
          ".feature-header-item",
          {
            opacity: 0,
            y: 35,
          },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.15,
          }
        )
        .fromTo(
          ".feature-item",
          {
            opacity: 0,
            y: 55,
            scale: 0.97,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.85,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.45"
        )
        .fromTo(
          ".feature-separator",
          {
            scaleX: 0,
          },
          {
            scaleX: 1,
            duration: 0.7,
            stagger: 0.08,
            transformOrigin: "left center",
          },
          "-=0.5"
        );


    }, pageRef);


    return () => {
      context.revert();
    };
  }, []);


  // --------------------------------------------------
  // JSX
  // --------------------------------------------------


  return (
    <div
      ref={pageRef}
      className="relative min-h-screen w-full overflow-x-hidden bg-[#050607] text-[#F5F5F0]"
    >
      {/* --------------------------------------------- */}
      {/* BOOKING NOTIFICATION */}
      {/* --------------------------------------------- */}


      {activeNotification && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 border border-white/10 bg-[#0D0F11] px-5 py-4 shadow-lg"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#67DCE5]">
                Booking Update
              </p>


              <p className="mt-1.5 text-sm leading-relaxed text-[#F5F5F0]/85">
                {activeNotification.message}
              </p>
            </div>


            <button
              type="button"
              onClick={() => setActiveNotification(null)}
              aria-label="Dismiss notification"
              className="rounded-sm p-1 text-[#929292] transition-colors hover:text-[#F5F5F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67DCE5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}


      {/* ============================================= */}
      {/* HERO SECTION */}
      {/* ============================================= */}


      <section
        ref={heroRef}
        aria-label="BarberBook introduction"
        className="relative flex min-h-screen w-full items-center justify-center overflow-hidden text-center"
      >
        {/* Background Video */}


        <div className="absolute inset-0">
          <video
            className="h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            aria-hidden="true"
          >
            <source src={HERO_VIDEO_URL} type="video/mp4" />
          </video>


          {/* Cinematic overlays */}


          <div className="absolute inset-0 bg-gradient-to-b from-[#050607]/60 via-[#050607]/55 to-[#050607]" />


          <div className="absolute inset-0 bg-[#050607]/30" />


          <div className="absolute inset-0 bg-gradient-to-r from-[#050607]/25 via-transparent to-[#050607]/25" />
        </div>


        {/* Hero Content */}


        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-5 pb-12 pt-28 sm:px-8 lg:px-10">


          {/* Eyebrow */}


          <p className="hero-eyebrow mb-8 flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.32em] text-[#67DCE5] sm:text-xs">
            <span className="h-px w-8 bg-[#67DCE5]/70" />


            Modern Barber Management


            <span className="h-px w-8 bg-[#67DCE5]/70" />
          </p>


          {/* Main Heading */}


          <h1 className="max-w-5xl text-[clamp(3rem,8vw,7.5rem)] font-bold uppercase leading-[0.94] tracking-[-0.065em] text-[#F5F5F0]">
            <span className="hero-heading-line block">
              Elevate Your
            </span>


            <span className="hero-heading-line block">
              Barber{" "}
              <span className="text-[#67DCE5]">
                Business.
              </span>
            </span>
          </h1>


          {/* Description */}


          <p className="hero-description mx-auto mt-8 max-w-2xl text-sm leading-[1.9] text-[#D6D4CE]/75 sm:text-base lg:text-lg">
            A modern Barber Management System designed to
            streamline bookings, manage staff, track inventory,
            and enhance your customer experience — all in one
            smart platform.
          </p>


          {/* Buttons */}


          <div className="hero-actions mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">


            <Link href="/booking" className="w-full sm:w-auto">
              <Button size="large" className="w-full cursor-pointer">
                Get Started


                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Button>
            </Link>


            <Link href="#features" className="w-full sm:w-auto">
              <Button
                variant="outline"
                size="large"
                className="w-full cursor-pointer"
              >
                Explore Features
              </Button>
            </Link>


          </div>


          {/* Scroll Indicator */}


          <div className="mt-16 flex items-center gap-3 text-[9px] font-medium uppercase tracking-[0.28em] text-white/35 sm:mt-20">
            <span className="h-px w-10 bg-white/20" />


            Scroll to discover


            <span className="h-px w-10 bg-white/20" />
          </div>


        </div>
      </section>


      {/* ============================================= */}
      {/* FEATURES SECTION */}
      {/* ============================================= */}


      <main>
        <section
          ref={featuresRef}
          id="features"
          aria-label="BarberBook features"
          className="relative w-full overflow-hidden bg-[#08090A]"
        >
          {/* Background Glow */}


          <div className="pointer-events-none absolute -left-40 top-40 h-96 w-96 rounded-full bg-[#67DCE5]/[0.035] blur-[120px]" />


          <div className="pointer-events-none absolute -right-40 bottom-20 h-96 w-96 rounded-full bg-[#67DCE5]/[0.025] blur-[120px]" />


          <div className="relative mx-auto w-full max-w-7xl px-5 py-24 sm:px-8 sm:py-28 lg:px-10 lg:py-36">


            {/* Section Header */}


            <div className="mb-16 flex flex-col gap-8 lg:mb-24 lg:flex-row lg:items-end lg:justify-between">


              <div className="max-w-3xl">


                <p className="feature-header-item mb-7 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5] sm:text-xs">
                  <span className="h-px w-8 bg-[#67DCE5]" />


                  The BarberBook Experience
                </p>


                <h2 className="feature-header-item text-4xl font-bold uppercase leading-[1.02] tracking-[-0.055em] text-[#F5F5F0] sm:text-5xl lg:text-7xl">
                  Everything
                  <br />
                  Your Business
                  <br />
                  <span className="text-[#67DCE5]">
                    Needs.
                  </span>
                </h2>


              </div>


              {/* Header Description */}


              <div className="feature-header-item max-w-sm lg:pb-3">


                <p className="text-sm leading-[1.9] text-white/45 sm:text-base">
                  More than just a booking platform. Everything
                  you need to manage your barbershop, connect
                  with customers and deliver an exceptional
                  grooming experience.
                </p>


                <div className="mt-7 flex items-center gap-3">
                  <span className="h-px w-10 bg-[#67DCE5]" />


                  <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/50">
                    Built for modern barbers
                  </span>
                </div>


              </div>


            </div>


            {/* Feature Cards Grid */}


            <div className="grid grid-cols-1 gap-px overflow-hidden border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2 lg:grid-cols-3">


              {features.map((feature, index) => {
                const Icon = feature.icon;


                return (
                  <article
                    key={feature.title}
                    className="feature-item group relative min-h-[270px] overflow-hidden bg-[#0A0C0D] px-7 py-9 transition-colors duration-500 hover:bg-[#101719] sm:px-9 sm:py-11 lg:min-h-[310px] lg:px-10 lg:py-12"
                  >
                    {/* Hover Glow */}


                    <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-[#67DCE5]/[0.07] opacity-0 blur-[70px] transition-opacity duration-700 group-hover:opacity-100" />


                    <div className="relative z-10 flex h-full flex-col">


                      {/* Icon + Number */}


                      <div className="mb-12 flex items-center justify-between">


                        <div className="feature-icon flex h-12 w-12 items-center justify-center border border-[#67DCE5]/20 bg-[#67DCE5]/[0.05] text-[#67DCE5] transition-all duration-500 group-hover:border-[#67DCE5]/60 group-hover:bg-[#67DCE5] group-hover:text-[#050607]">
                          <Icon
                            className="h-5 w-5"
                            strokeWidth={1.5}
                          />
                        </div>


                        <span className="text-xs font-medium tracking-[0.2em] text-white/20 transition-colors duration-300 group-hover:text-[#67DCE5]">
                          {String(index + 1).padStart(2, "0")}
                        </span>


                      </div>


                      {/* Feature Content */}


                      <div className="mt-auto">


                        <h3 className="mb-4 text-xl font-bold tracking-tight text-[#F5F5F0] transition-transform duration-500 group-hover:translate-x-1 sm:text-2xl">
                          {feature.title}
                        </h3>


                        <p className="max-w-xs text-sm leading-[1.9] text-white/40 transition-colors duration-300 group-hover:text-white/65">
                          {feature.description}
                        </p>


                        {/* Accent Line */}


                        <div className="feature-separator mt-8 h-px w-10 origin-left bg-[#67DCE5] transition-all duration-500 group-hover:w-full" />


                      </div>


                    </div>
                  </article>
                );
              })}


            </div>


            {/* Bottom Content */}


            <div className="feature-header-item mt-16 flex flex-col items-start justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center">


              <p className="max-w-md text-xs leading-relaxed text-white/35 sm:text-sm">
                One platform. Smarter management. Better experiences.
              </p>


              <Link
                href="/booking"
                className="group inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#67DCE5] transition-colors hover:text-white"
              >
                Get Started


                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-2" />
              </Link>


            </div>


          </div>
        </section>


        {/* ============================================= */}
        {/* OPTIONAL CTA SECTION */}
        {/* ============================================= */}


        {/*
        <section
          ref={ctaRef}
          aria-label="Book an appointment"
          className="relative w-full bg-[#050607]"
        >
          <div className="mx-auto w-full max-w-7xl px-5 pb-24 pt-4 sm:px-8 sm:pb-28 lg:px-10 lg:pb-32">


            <div className="border border-white/10 bg-[#08090A] px-6 py-16 sm:px-10 sm:py-20 lg:px-16 lg:py-24">


              <div className="flex flex-col gap-12 lg:flex-row lg:items-end lg:justify-between">


                <div className="max-w-3xl">


                  <p className="cta-item mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80">
                    <span className="h-px w-8 bg-[#67DCE5]/60" />
                    Book With Confidence
                  </p>


                  <h2 className="cta-item text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-[#F5F5F0] sm:text-5xl lg:text-6xl">
                    Experience{" "}
                    <span className="text-[#67DCE5]">
                      Luxury
                    </span>{" "}
                    in Every Cut
                  </h2>


                  <p className="cta-item mt-6 max-w-xl text-base leading-relaxed text-[#929292] sm:text-lg">
                    Book your next transformation today and join
                    thousands of satisfied clients.
                  </p>


                </div>


                <div className="cta-item">
                  <Link href="/booking" className="inline-flex">
                    <Button size="large">
                      Get Started
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>


              </div>


            </div>
          </div>
        </section>
        */}
      </main>
    </div>
  );
};


export default Home;