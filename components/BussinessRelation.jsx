"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, TrendingUp } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const features = [
  "Empowering local barbers to grow their business digitally",
  "Helping salons reach more clients through our smart booking system",
  "Building long-term trust between customers and skilled barbers",
  "Providing growth tools and analytics to boost productivity",
  "Creating new opportunities for barbers to earn and expand",
];

const BusinessRelation = () => {
  const sectionRef = useRef(null);
  const imageRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const context = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(
          [
            ".business-eyebrow",
            ".business-heading-line",
            ".business-description",
            ".business-feature",
            ".business-number",
            ".business-separator",
            ".business-image-wrapper",
            ".business-image",
            ".business-caption",
            ".business-cta-heading",
            ".business-cta-button",
          ],
          {
            opacity: 1,
            y: 0,
            x: 0,
            scale: 1,
            clipPath: "none",
          }
        );

        gsap.set(".business-separator", {
          scaleX: 1,
        });

        return;
      }

      // Header reveal
      const headerTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".business-header",
          start: "top 80%",
          once: true,
        },
      });

      headerTimeline
        .fromTo(
          ".business-eyebrow",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
          }
        )
        .fromTo(
          ".business-heading-line",
          { opacity: 0, y: 38 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.12,
            ease: "power3.out",
          },
          "-=0.35"
        )
        .fromTo(
          ".business-description",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.08,
            ease: "power3.out",
          },
          "-=0.45"
        );

      // Feature rows reveal
      const featureTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".business-features",
          start: "top 80%",
          once: true,
        },
      });

      featureTimeline
        .fromTo(
          ".business-feature",
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.15,
            ease: "power3.out",
          }
        )
        .fromTo(
          ".business-number",
          { opacity: 0, x: -14 },
          {
            opacity: 1,
            x: 0,
            duration: 0.6,
            stagger: 0.15,
            ease: "power3.out",
          },
          0.08
        )
        .fromTo(
          ".business-separator",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.75,
            stagger: 0.15,
            ease: "power3.out",
            transformOrigin: "left center",
          },
          0.12
        );

      // Image reveal
      const imageTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".business-image-wrapper",
          start: "top 80%",
          once: true,
        },
      });

      imageTimeline
        .fromTo(
          ".business-image-wrapper",
          {
            clipPath: "inset(100% 0% 0% 0%)",
          },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.1,
            ease: "power3.out",
          }
        )
        .fromTo(
          ".business-image",
          { scale: 1.12 },
          {
            scale: 1,
            duration: 1.35,
            ease: "power3.out",
          },
          0
        )
        .fromTo(
          ".business-caption",
          { opacity: 0, y: 14 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            ease: "power3.out",
          },
          "-=0.4"
        );

      // Subtle image parallax
      gsap.fromTo(
        imageRef.current,
        { yPercent: -3 },
        {
          yPercent: 3,
          ease: "none",
          scrollTrigger: {
            trigger: ".business-image-wrapper",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        }
      );

      // CTA reveal
      const ctaTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".business-cta",
          start: "top 80%",
          once: true,
        },
      });

      ctaTimeline
        .fromTo(
          ".business-cta-heading",
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
          }
        )
        .fromTo(
          ".business-cta-button",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
          },
          "-=0.35"
        );
    }, sectionRef);

    return () => {
      context.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="business-relation"
      className="relative w-full overflow-hidden bg-[#08090A] text-[#F5F5F0]"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-32">
        {/* Header */}
        <div className="business-header mb-16 max-w-4xl sm:mb-20 lg:mb-28">
          <p className="business-eyebrow mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80">
            <span className="h-px w-8 bg-[#67DCE5]/60" />
            Built on Partnership
          </p>

          <h2 className="text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-[#F5F5F0] sm:text-5xl lg:text-7xl">
            <span className="business-heading-line block">We Grow</span>
            <span className="business-heading-line block">
              <span className="text-[#67DCE5]">Together.</span>
            </span>
          </h2>

          <p className="business-description mt-7 max-w-2xl text-base leading-relaxed text-[#929292] sm:text-lg">
            At BarberBook, we believe success comes when our barbers and our
            brand rise together. Our tools and platform are designed to help
            barbers in Indore build their presence, attract clients, and grow
            stronger every day.
          </p>
        </div>

        {/* Main editorial layout */}
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-16 xl:gap-24">
          {/* Benefits */}
          <div className="business-features">
            <ul className="border-t border-white/10">
              {features.map((feature, index) => (
                <li
                  key={feature}
                  className="business-feature group border-b border-white/10"
                >
                  <div className="flex items-start gap-6 py-7 transition-transform duration-500 ease-out group-hover:translate-x-2 sm:py-8">
                    <span className="business-number mt-1 shrink-0 text-lg font-semibold tracking-[0.08em] text-[#67DCE5]/75 sm:text-xl">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="w-full">
                      <div className="business-separator mb-5 h-px w-full origin-left bg-white/10" />

                      <p className="max-w-xl text-base leading-relaxed text-[#F5F5F0]/85 transition-colors duration-300 group-hover:text-[#F5F5F0] sm:text-lg">
                        {feature}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* CTA */}
            <div className="business-cta mt-14 sm:mt-16">
              <h3 className="business-cta-heading mb-7 max-w-md text-2xl font-bold leading-tight tracking-[-0.02em] text-[#F5F5F0] sm:text-3xl">
                Let&apos;s Build Something
                <br />
                Better Together.
              </h3>

              <a
                href="#"
                className="business-cta-button group inline-flex items-center gap-3 bg-[#67DCE5] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE]"
              >
                Join the Growth Journey
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </a>
            </div>
          </div>

          {/* Visual storytelling */}
          <div className="relative lg:sticky lg:top-24">
            <div className="business-image-wrapper relative overflow-hidden border border-white/10">
              <div
                ref={imageRef}
                className="relative aspect-[3/4] w-full overflow-hidden bg-[#0D0F11]"
              >
                <img
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ9TYYebscC0EO-JoOulkF8zDzp8I0p8ciqWqRifsCZEQvWD1bOrsDrBsow&s=10"
                  alt="Indian barber working with client"
                  loading="lazy"
                  className="business-image h-full w-full object-cover object-center opacity-85"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-[#08090A] via-[#08090A]/10 to-transparent" />
              </div>

              {/* Editorial caption */}
              <div className="business-caption absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 border-t border-white/10 bg-[#08090A]/85 px-5 py-4 backdrop-blur-[2px]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[#F5F5F0]/75">
                  Growing Together, Every Day.
                </p>

                <TrendingUp
                  className="h-4 w-4 shrink-0 text-[#67DCE5]"
                  strokeWidth={1.5}
                />
              </div>
            </div>

            {/* Offset frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 -right-4 -z-10 hidden h-full w-full border border-white/10 sm:block"
            />

            {/* Small accent detail */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-3 top-10 hidden h-16 w-px bg-[#67DCE5]/40 lg:block"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default BusinessRelation;