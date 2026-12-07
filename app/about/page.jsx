
"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import {
  Scissors,
  Users,
  Clock,
  Award,
  ArrowRight,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const stats = [
  {
    icon: Users,
    label: "Happy Customers",
    value: "5,000+",
  },
  {
    icon: Scissors,
    label: "Appointments Managed",
    value: "20,000+",
  },
  {
    icon: Clock,
    label: "Years of Innovation",
    value: "3+",
  },
  {
    icon: Award,
    label: "Trusted Barber Partners",
    value: "100+",
  },
];

const values = [
  {
    icon: Scissors,
    title: "Personalized Experience",
    description:
      "Every client gets a tailored experience — from selecting their favorite barber to managing styles and preferences with ease.",
  },
  {
    icon: Users,
    title: "Seamless Digital Booking",
    description:
      "Book appointments, get instant confirmations, and make secure payments — all through one simple, user-friendly platform.",
  },
  {
    icon: Clock,
    title: "Verified Professionals",
    description:
      "Every barber on BarberBook is verified and skilled, ensuring customers receive only the best and most professional service.",
  },
];

export default function AboutPage() {
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const cleanups = [];

    const context = gsap.context(() => {
      // =========================================
      // IMAGE GRAYSCALE TO COLOR HOVER
      // =========================================

      const aboutImage = page.querySelector(".about-image");
      const imageWrapper = page.querySelector(".about-image-wrapper");

      if (aboutImage && imageWrapper) {
        gsap.set(aboutImage, {
          filter: "grayscale(100%)",
        });

        const handleMouseEnter = () => {
          gsap.to(aboutImage, {
            filter: "grayscale(0%)",
            duration: prefersReducedMotion ? 0 : 0.9,
            ease: "power3.out",
            overwrite: "auto",
          });
        };

        const handleMouseLeave = () => {
          gsap.to(aboutImage, {
            filter: "grayscale(100%)",
            duration: prefersReducedMotion ? 0 : 0.8,
            ease: "power3.inOut",
            overwrite: "auto",
          });
        };

        imageWrapper.addEventListener("mouseenter", handleMouseEnter);
        imageWrapper.addEventListener("mouseleave", handleMouseLeave);

        cleanups.push(() => {
          imageWrapper.removeEventListener("mouseenter", handleMouseEnter);
          imageWrapper.removeEventListener("mouseleave", handleMouseLeave);
        });
      }

      // =========================================
      // REDUCED MOTION
      // =========================================

      if (prefersReducedMotion) {
        gsap.set(
          [
            ".about-eyebrow",
            ".about-heading-inner",
            ".about-description",
            ".founder-name",
            ".stat-item",
            ".story-heading-inner",
            ".story-paragraph",
            ".about-image-wrapper",
            ".about-image",
            ".about-image-caption",
            ".value-item",
            ".value-icon",
            ".value-accent",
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

        gsap.set(".value-accent", {
          scaleX: 1,
        });

        return;
      }

      // =========================================
      // HERO REVEAL
      // =========================================

      const heroTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".about-hero",
          start: "top 80%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      heroTimeline
        .fromTo(
          ".about-eyebrow",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
          }
        )
        .fromTo(
          ".about-heading-inner",
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          },
          "-=0.35"
        )
        .fromTo(
          ".about-description",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
          },
          "-=0.45"
        )
        .fromTo(
          ".founder-name",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
          },
          "-=0.35"
        );

      // =========================================
      // STATS REVEAL
      // =========================================

      const statsTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".about-stats",
          start: "top 82%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      statsTimeline.fromTo(
        ".stat-item",
        { opacity: 0, y: 32 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.1,
        }
      );

      // =========================================
      // STORY AND IMAGE REVEAL
      // =========================================

      const storyTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".about-story",
          start: "top 80%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      storyTimeline
        .fromTo(
          ".story-heading-inner",
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          }
        )
        .fromTo(
          ".story-paragraph",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.12,
          },
          "-=0.45"
        )
        .fromTo(
          ".about-image-wrapper",
          {
            clipPath: "inset(100% 0% 0% 0%)",
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.1,
          },
          0.1
        )
        .fromTo(
          ".about-image",
          { scale: 1.1 },
          {
            scale: 1,
            duration: 1.35,
          },
          0.1
        )
        .fromTo(
          ".about-image-caption",
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
          },
          "-=0.4"
        );

      // =========================================
      // VALUES REVEAL
      // =========================================

      const valuesTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".about-values",
          start: "top 80%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      valuesTimeline
        .fromTo(
          ".value-item",
          { opacity: 0, y: 34 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.12,
          }
        )
        .fromTo(
          ".value-icon",
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
          },
          "-=0.45"
        )
        .fromTo(
          ".value-accent",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.7,
            stagger: 0.12,
            transformOrigin: "left center",
          },
          "-=0.5"
        );

      // =========================================
      // CTA REVEAL
      // =========================================

      const ctaTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".about-cta",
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
      cleanups.forEach((cleanup) => cleanup());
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

        {/* =========================================
            HERO
        ========================================= */}

        <section
          aria-labelledby="about-heading"
          className="about-hero mb-20 sm:mb-24 lg:mb-28"
        >
          <p className="about-eyebrow mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5]/80">
            <span className="h-px w-8 bg-[#67DCE5]/60" />
            Built for Modern Barbers
          </p>

          <h1
            id="about-heading"
            className="max-w-4xl text-[clamp(2.75rem,7vw,6rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F1EFE9]"
          >
            <span className="block overflow-hidden">
              <span className="about-heading-inner block">
                About
              </span>
            </span>

            <span className="block overflow-hidden">
              <span className="about-heading-inner block pl-[5%]">
                Barber<span className="text-[#67DCE5]">Book.</span>
              </span>
            </span>
          </h1>

          <p className="about-description mt-7 max-w-2xl text-base leading-relaxed text-[#929292] sm:text-lg">
            Welcome to BarberBook — a smart and modern barber booking
            management platform founded by{" "}
            <span className="founder-name font-semibold text-[#F1EFE9]">
              Devanshu Sharma
            </span>
            . Our goal is to make barbering simpler, faster, and more
            connected by combining traditional craftsmanship with modern
            digital tools.
          </p>

          <div className="mt-14 h-px w-full origin-left bg-gradient-to-r from-white/20 via-white/10 to-transparent sm:mt-16" />
        </section>

        {/* =========================================
            STATS
        ========================================= */}

        <section
          aria-label="BarberBook statistics"
          className="about-stats mb-20 sm:mb-24 lg:mb-28"
        >
          <div className="grid grid-cols-2 border-l border-t border-white/10 md:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.label}
                  className="stat-item group border-b border-r border-white/10 p-6 transition-colors duration-300 hover:bg-white/[0.02] sm:p-8 lg:p-10"
                >
                  <Icon
                    className="mb-6 h-6 w-6 text-[#67DCE5]/70 transition-colors duration-300 group-hover:text-[#67DCE5]"
                    strokeWidth={1.5}
                  />

                  <p className="text-2xl font-bold leading-none tracking-[-0.03em] text-[#F1EFE9] sm:text-3xl lg:text-4xl">
                    {stat.value}
                  </p>

                  <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-[#929292] sm:text-xs">
                    {stat.label}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* =========================================
            STORY AND IMAGE
        ========================================= */}

        <section
          aria-labelledby="story-heading"
          className="about-story mb-20 sm:mb-24 lg:mb-28"
        >
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">

            {/* Story Content */}

            <div className="lg:col-span-7">
              <h2
                id="story-heading"
                className="mb-8 max-w-xl text-[clamp(2rem,4.5vw,3.75rem)] font-bold uppercase leading-[0.94] tracking-[-0.035em] text-[#F1EFE9]"
              >
                <span className="block overflow-hidden">
                  <span className="story-heading-inner block">
                    Our
                  </span>
                </span>

                <span className="block overflow-hidden">
                  <span className="story-heading-inner block pl-[5%]">
                    Story.
                  </span>
                </span>
              </h2>

              <div className="max-w-2xl space-y-6">
                <p className="story-paragraph text-base leading-relaxed text-[#929292] sm:text-lg">
                  <span className="font-semibold text-[#F1EFE9]">
                    Founded by Devanshu Sharma,
                  </span>{" "}
                  BarberBook began with a simple idea — to help barbers manage
                  their appointments and customers effortlessly through a clean
                  and efficient digital platform.
                </p>

                <p className="story-paragraph text-base leading-relaxed text-[#929292] sm:text-lg">
                  What started as a concept to connect clients with their
                  favorite barbers quickly evolved into a complete ecosystem
                  designed to handle scheduling, payments, and customer
                  engagement — all in one place.
                </p>

                <p className="story-paragraph text-base leading-relaxed text-[#929292] sm:text-lg">
                  Today, BarberBook continues to grow as a trusted digital
                  partner for barbershops, offering tools that make managing
                  appointments easier and helping customers enjoy a smooth,
                  stress-free grooming experience.
                </p>
              </div>
            </div>

            {/* Founder Image */}

            <div className="lg:col-span-5">
              <div className="relative">
                <div className="about-image-wrapper group relative aspect-[4/5] w-full overflow-hidden border border-white/10 bg-[#0A0C0E]">

                  <Image
                    src="https://ik.imagekit.io/asdf5690/barber-book/shops/Devanshuuuuuuuuuuuu.jpeg"
                    alt="BarberBook founder"
                    fill
                    priority={false}
                    className="about-image object-cover object-[center_18%] will-change-[filter,transform]"
                    sizes="(min-width: 1024px) 40vw, (min-width: 640px) 80vw, 100vw"
                  />

                  {/* Image Overlay */}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050607] via-[#050607]/15 to-transparent" />

                  {/* Image Caption */}

                  <div className="about-image-caption absolute inset-x-0 bottom-0 border-t border-white/10 bg-[#050607]/85 px-5 py-4 backdrop-blur-[2px]">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#F1EFE9]">
                      Devanshu Sharma
                    </p>

                    <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#929292]">
                      Real barbers. Real customers. Real stories.
                    </p>
                  </div>

                  {/* Hover Indicator */}

                 
                </div>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-4 -right-4 -z-10 hidden h-full w-full border border-white/10 sm:block"
                />
              </div>
            </div>
          </div>
        </section>

        {/* =========================================
            VALUES
        ========================================= */}

        <section
          aria-labelledby="values-heading"
          className="about-values mb-20 sm:mb-24 lg:mb-28"
        >
          <div className="mb-12 max-w-3xl sm:mb-16">
            <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5]/80">
              <span className="h-px w-8 bg-[#67DCE5]/60" />
              What Makes Us Different
            </p>

            <h2
              id="values-heading"
              className="text-[clamp(2rem,5vw,4rem)] font-bold uppercase leading-[0.94] tracking-[-0.035em] text-[#F1EFE9]"
            >
              Built Around A Better Experience.
            </h2>
          </div>

          <div className="grid grid-cols-1 border-t border-white/10 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <article
                  key={value.title}
                  className="value-item group border-b border-white/10 p-6 transition-colors duration-300 hover:bg-white/[0.02] sm:p-8 lg:p-10 md:border-r md:last:border-r-0"
                >
                  <div className="value-icon mb-8 flex h-11 w-11 items-center justify-center border border-white/10 text-[#67DCE5] transition-transform duration-300 group-hover:-translate-y-1">
                    <Icon
                      className="h-[18px] w-[18px]"
                      strokeWidth={1.5}
                    />
                  </div>

                  <div className="value-accent mb-6 h-px w-10 origin-left bg-[#67DCE5]/70" />

                  <h3 className="mb-4 text-xl font-bold leading-tight tracking-[-0.015em] text-[#F1EFE9] sm:text-2xl">
                    {value.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-[#929292] sm:text-base">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* =========================================
            CTA
        ========================================= */}

        <section
          aria-labelledby="about-cta-heading"
          className="about-cta relative overflow-hidden"
        >
          <div className="h-px w-full origin-left bg-gradient-to-r from-white/20 via-white/10 to-transparent" />

          <div className="pt-16 sm:pt-20 lg:pt-24">
            <p className="mb-7 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5]/80">
              <span className="h-px w-8 bg-[#67DCE5]/60" />
              Your Next Appointment
            </p>

            <h2
              id="about-cta-heading"
              className="max-w-5xl text-[clamp(2.5rem,7vw,6rem)] font-bold uppercase leading-[0.9] tracking-[-0.04em] text-[#F1EFE9]"
            >
              <span className="block overflow-hidden">
                <span className="cta-heading-inner block">
                  Ready To Experience
                </span>
              </span>

              <span className="block overflow-hidden">
                <span className="cta-heading-inner block pl-[6%]">
                  The Future Of{" "}
                  <span className="text-[#67DCE5]">
                    Grooming?
                  </span>
                </span>
              </span>
            </h2>

            <div className="mt-12 flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
              <p className="cta-description max-w-lg text-base leading-relaxed text-[#929292] sm:text-lg">
                Join thousands of barbers and customers who trust BarberBook to
                simplify their grooming experience. Book your appointment today
                and see how modern technology meets timeless style.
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
