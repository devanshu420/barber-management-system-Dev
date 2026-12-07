"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import {
  Scissors,
  Blend,
  Droplets,
  Crown,
  Baby,
  UserRound,
  ArrowRight,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    number: "01",
    icon: Scissors,
    name: "Classic Haircut",
    description: "Traditional men's haircut with styling",
    duration: "Approx. 30–45 mins",
    visualTone: "charcoal",
  },
  {
    number: "02",
    icon: Blend,
    name: "Beard Trim",
    description: "Professional beard shaping and trimming",
    duration: "Approx. 20–30 mins",
    visualTone: "deep",
  },
  {
    number: "03",
    icon: Droplets,
    name: "Hair Wash & Style",
    description: "Complete wash, cut, and styling service",
    duration: "Approx. 40–55 mins",
    visualTone: "charcoal",
  },
  {
    number: "04",
    icon: Crown,
    name: "Deluxe Package",
    description: "Haircut, beard trim, and hot towel treatment",
    duration: "Approx. 60–75 mins",
    visualTone: "deep",
  },
  {
    number: "05",
    icon: Baby,
    name: "Kids Haircut",
    description: "Gentle haircut service for children under 12",
    duration: "Approx. 25–35 mins",
    visualTone: "charcoal",
  },
  {
    number: "06",
    icon: UserRound,
    name: "Senior Haircut",
    description: "Special pricing for seniors 65+",
    duration: "Approx. 30–40 mins",
    visualTone: "deep",
  },
];

const visualStyles = {
  charcoal:
    "bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.055),transparent_58%),linear-gradient(145deg,#101316,#0A0C0E)]",
  deep: "bg-[radial-gradient(circle_at_75%_80%,rgba(103,220,229,0.065),transparent_58%),linear-gradient(145deg,#0B0E10,#07090A)]",
};

export default function ServicesPage() {
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const context = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            ".services-eyebrow",
            ".services-heading-inner",
            ".services-description",
            ".service-card",
            ".service-icon",
            ".service-accent",
            ".cta-heading-inner",
            ".cta-description",
            ".cta-button",
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
          }
        );

        gsap.set(".service-accent", {
          scaleX: 1,
        });

        return;
      }

      // Hero reveal
      const heroTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".services-hero",
          start: "top 80%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      heroTimeline
        .fromTo(
          ".services-eyebrow",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
          }
        )
        .fromTo(
          ".services-heading-inner",
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          },
          "-=0.35"
        )
        .fromTo(
          ".services-description",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
          },
          "-=0.45"
        );

      // Service cards reveal
      const cardsTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".services-grid",
          start: "top 82%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      cardsTimeline
        .fromTo(
          ".service-card",
          { opacity: 0, y: 38 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.1,
          }
        )
        .fromTo(
          ".service-icon",
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.1,
          },
          "-=0.45"
        )
        .fromTo(
          ".service-accent",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.7,
            stagger: 0.1,
            transformOrigin: "left center",
          },
          "-=0.5"
        );

      // CTA reveal
      const ctaTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".services-cta",
          start: "top 82%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      ctaTimeline
        .fromTo(
          ".cta-heading-inner",
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          }
        )
        .fromTo(
          ".cta-description",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
          },
          "-=0.45"
        )
        .fromTo(
          ".cta-button",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
          },
          "-=0.35"
        );
    }, pageRef);

    return () => {
      context.revert();
    };
  }, []);

  return (
    <div
      ref={pageRef}
      className="min-h-screen w-full overflow-x-hidden bg-[#050607] text-[#F1EFE9]"
    >
      <Navbar />

      <main className="mx-auto w-full max-w-7xl px-5 pb-24 pt-28 sm:px-8 sm:pt-32 lg:px-10 lg:pb-32 lg:pt-36">
        {/* Hero */}
        <section
          aria-labelledby="services-heading"
          className="services-hero relative mb-16 sm:mb-20 lg:mb-24"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="services-eyebrow mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5]/80">
                <span className="h-px w-8 bg-[#67DCE5]/60" />
                The Art of Grooming
              </p>

              <h1
                id="services-heading"
                className="text-[clamp(2.75rem,7vw,6rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F1EFE9]"
              >
                <span className="block overflow-hidden">
                  <span className="services-heading-inner block">
                    Refined Cuts.
                  </span>
                </span>

                <span className="block overflow-hidden">
                  <span className="services-heading-inner block pl-[6%]">
                    Timeless{" "}
                    <span className="text-[#67DCE5]">Confidence.</span>
                  </span>
                </span>
              </h1>

              <p className="services-description mt-7 max-w-xl text-base leading-relaxed text-[#929292] sm:text-lg">
                From a precise classic cut to a complete grooming ritual,
                choose a service shaped around your style, schedule, and
                standard of care.
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="relative hidden aspect-[4/5] w-full overflow-hidden border border-white/10 bg-[#0A0C0E] lg:block">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_75%,rgba(103,220,229,0.07),transparent_58%),linear-gradient(145deg,#0B0E10,#07090A)]" />

                <div className="absolute inset-0 flex items-center justify-center">
                  <Scissors
                    className="h-28 w-28 text-[#67DCE5]/20"
                    strokeWidth={0.7}
                  />
                </div>

                <div className="absolute inset-x-6 bottom-6 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#929292]">
                    BarberBook
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#929292]/70">
                    Est. Grooming
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-16 h-px w-full origin-left bg-gradient-to-r from-white/20 via-white/10 to-transparent sm:mt-20" />
        </section>

        {/* Services grid */}
        <section
          aria-labelledby="services-heading"
          className="services-grid grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
        >
          {services.map((service) => {
            const Icon = service.icon;

            return (
              <article
                key={service.name}
                className="service-card group relative flex h-full flex-col border border-white/10 bg-[#0A0C0E] transition-colors duration-300 hover:-translate-y-1 hover:border-[#67DCE5]/35"
              >
                {/* Visual area */}
                <div
                  className={`relative h-44 shrink-0 overflow-hidden border-b border-white/10 ${visualStyles[service.visualTone]}`}
                >
                  <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(255,255,255,0.04),transparent_60%)]" />

                  <div className="absolute inset-0 flex items-center justify-center">
                    <Icon
                      className="service-icon h-16 w-16 text-[#67DCE5]/20 transition-all duration-500 group-hover:-translate-y-1 group-hover:text-[#67DCE5]/40"
                      strokeWidth={0.7}
                    />
                  </div>

                  <span className="absolute right-5 top-5 text-3xl font-bold leading-none tracking-[-0.05em] text-white/10">
                    {service.number}
                  </span>

                  <span className="absolute bottom-4 left-5 text-[10px] uppercase tracking-[0.25em] text-[#929292]">
                    BarberBook
                  </span>
                </div>

                {/* Content */}
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <div className="service-accent mb-5 h-px w-10 origin-left bg-[#67DCE5]/70" />

                  <h2 className="mb-3 text-xl font-bold uppercase leading-tight tracking-[-0.02em] text-[#F1EFE9] sm:text-2xl">
                    {service.name}
                  </h2>

                  <p className="mb-8 text-sm leading-relaxed text-[#929292]">
                    {service.description}
                  </p>

                  <div className="mt-auto border-t border-white/10 pt-5">
                    <div className="mb-5 flex items-center justify-between gap-4">
                      <span className="text-[11px] uppercase tracking-[0.16em] text-[#929292]">
                        {service.duration}
                      </span>

                      <span className="text-[11px] uppercase tracking-[0.16em] text-[#929292]/70">
                        {service.number}
                      </span>
                    </div>

                    <Link
                      href="/booking"
                      aria-label={`View available slots for ${service.name}`}
                      className="group/link inline-flex items-center gap-2.5 border-b border-white/15 pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#F1EFE9]/85 transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#F1EFE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67DCE5]/60"
                    >
                      View Slots
                      <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:text-[#67DCE5]" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </section>

        {/* Booking CTA */}
        <section
          aria-labelledby="services-cta-heading"
          className="services-cta relative mt-24 overflow-hidden sm:mt-28 lg:mt-32"
        >
          <div className="h-px w-full origin-left bg-gradient-to-r from-white/20 via-white/10 to-transparent" />

          <div className="pt-16 sm:pt-20 lg:pt-24">
            <p className="mb-7 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5]/80">
              <span className="h-px w-8 bg-[#67DCE5]/60" />
              Your Next Appointment
            </p>

            <h2
              id="services-cta-heading"
              className="max-w-5xl text-[clamp(2.5rem,7vw,6rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-[#F1EFE9]"
            >
              <span className="block overflow-hidden">
                <span className="cta-heading-inner block">
                  Your Next Great
                </span>
              </span>

              <span className="block overflow-hidden">
                <span className="cta-heading-inner block pl-[6%]">
                  Look Starts{" "}
                  <span className="text-[#67DCE5]">Here.</span>
                </span>
              </span>
            </h2>

            <div className="mt-12 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <p className="cta-description max-w-lg text-base leading-relaxed text-[#929292] sm:text-lg">
                Choose your service, find a time that suits you, and step into
                an appointment designed around looking and feeling your best.
              </p>

              <div className="cta-button">
                <Link href="/booking" className="inline-flex">
                  <Button
                    size="lg"
                    className="group border-[#67DCE5] bg-[#67DCE5] px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#04191B] hover:bg-[#8FE7EE]"
                  >
                    Book Your Appointment
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}