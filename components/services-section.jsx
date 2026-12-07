
"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Scissors,
  Sparkles,
  Blend,
  Crown,
  ArrowUpRight,
  MoveRight,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

const services = [
  {
    number: "01",
    title: "Classic Haircut",
    description:
      "Professional haircut tailored to your style and preferences.",
    detail: "THE CLASSIC",
    visual: "haircut",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQF-ivAvLf1C5F-KSQHDjRVLa0Fj9CgC0ZrnwRT0ts1w9xsrcipQaLvQAQ&s=10",
    imageAlt: "Professional classic men's haircut",
  },
  {
    number: "02",
    title: "Beard Trim & Shave",
    description:
      "Precision beard trimming and traditional hot towel shave.",
    detail: "THE DETAILS",
    visual: "beard",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQt4jQtFNBjf49AGe1Az0pkaa7hmIGHgsLiXcEbUd2zmIuzGOBt61cJhQs&s=10",
    imageAlt: "Professional beard trimming and grooming",
  },
  {
    number: "03",
    title: "Hair Styling",
    description:
      "Complete styling with premium products for special occasions.",
    detail: "THE FINISH",
    visual: "styling",
    image: "https://mxp-media.ilnmedia.com/media/photogallery/2024/Jul/440149531_18431368153033756_6116606697340727937_n_66822ea332cf7.jpeg",
    imageAlt: "Professional men's hair styling",
  },
  {
    number: "04",
    title: "Premium Package",
    description:
      "Full service including cut, shave, styling, and grooming.",
    detail: "THE COMPLETE EXPERIENCE",
    visual: "premium",
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6KP9yNHkggpZeAYRRu7CU3VZ5f0A75jIB_WnMUHoKx7XzSypgnaAReOY&s=10",
    imageAlt: "Luxury premium barber grooming experience",
  },
];


function ServiceVisual({ service }) {
  return (
    <>
      <img
        src={service.image}
        alt={service.title}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-[1200ms] ease-out group-hover:scale-110"
      />

      {/* Dark cinematic overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050607]/80 via-[#050607]/10 to-[#050607]/20" />

      {/* Subtle cyan overlay */}
      <div className="pointer-events-none absolute inset-0 bg-[#67DCE5]/[0.035] mix-blend-screen" />

      {/* Service label */}
      <div className="absolute bottom-5 left-5 z-10 flex items-center gap-3 sm:bottom-7 sm:left-7">
        <span className="h-1.5 w-1.5 rounded-full bg-[#67DCE5]" />
        <span className="text-[9px] font-semibold uppercase tracking-[0.25em] text-white/80">
          {service.detail}
        </span>
      </div>

      {/* Service number */}
      <span className="absolute right-5 top-5 z-10 text-5xl font-semibold tracking-[-0.08em] text-white/30">
        {service.number}
      </span>
    </>
  );
}



export function ServicesSection() {
  const sectionRef = useRef(null);
  const trackRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;

    if (!section || !track) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // -----------------------------------------
      // DESKTOP — PINNED HORIZONTAL EXPERIENCE
      // -----------------------------------------

      mm.add("(min-width: 1024px)", () => {
        const panels = gsap.utils.toArray(
          ".service-panel",
          track
        );

        const getScrollDistance = () => {
          return Math.max(
            0,
            track.scrollWidth - window.innerWidth
          );
        };

        const horizontalTween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: () => `+=${getScrollDistance()}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Reveal each panel as it enters the viewport
        panels.forEach((panel) => {
          const visual = panel.querySelector(".service-visual");
          const content = panel.querySelectorAll(".service-content");
          const accent = panel.querySelector(".service-accent");

          gsap.fromTo(
            visual,
            {
              clipPath: "inset(0 0 0 12%)",
              scale: 0.96,
            },
            {
              clipPath: "inset(0 0 0 0%)",
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontalTween,
                start: "left 80%",
                end: "left 25%",
                scrub: true,
              },
            }
          );

          gsap.fromTo(
            content,
            {
              opacity: 0.25,
              y: 28,
            },
            {
              opacity: 1,
              y: 0,
              stagger: 0.12,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontalTween,
                start: "left 75%",
                end: "left 35%",
                scrub: true,
              },
            }
          );

          gsap.fromTo(
            accent,
            { scaleX: 0 },
            {
              scaleX: 1,
              transformOrigin: "left center",
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                containerAnimation: horizontalTween,
                start: "left 75%",
                end: "left 40%",
                scrub: true,
              },
            }
          );
        });

        return () => {
          horizontalTween.scrollTrigger?.kill();
          horizontalTween.kill();
        };
      });

      // -----------------------------------------
      // MOBILE / TABLET — NATURAL SCROLL REVEALS
      // -----------------------------------------

      mm.add("(max-width: 1023px)", () => {
        const panels = gsap.utils.toArray(
          ".service-panel",
          section
        );

        panels.forEach((panel) => {
          const visual = panel.querySelector(".service-visual");
          const content = panel.querySelectorAll(".service-content");

          gsap.fromTo(
            visual,
            {
              opacity: 0.6,
              scale: 0.97,
            },
            {
              opacity: 1,
              scale: 1,
              duration: 0.9,
              ease: "power3.out",
              scrollTrigger: {
                trigger: panel,
                start: "top 85%",
                once: true,
              },
            }
          );

          gsap.fromTo(
            content,
            {
              opacity: 0,
              y: 20,
            },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              stagger: 0.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: panel,
                start: "top 78%",
                once: true,
              },
            }
          );
        });
      });

      // -----------------------------------------
      // HEADER — EDITORIAL REVEAL
      // -----------------------------------------

      const header = section.querySelector(".services-header");

      if (header) {
        const eyebrow = header.querySelector(".services-eyebrow");
        const heading = header.querySelectorAll(".services-heading-line");
        const description = header.querySelector(".services-description");
        const meta = header.querySelector(".services-meta");

        const headerTimeline = gsap.timeline({
          scrollTrigger: {
            trigger: header,
            start: "top 82%",
            once: true,
          },
        });

        headerTimeline
          .fromTo(
            eyebrow,
            { opacity: 0, x: -18 },
            {
              opacity: 1,
              x: 0,
              duration: 0.7,
              ease: "power3.out",
            }
          )
          .fromTo(
            heading,
            { yPercent: 110 },
            {
              yPercent: 0,
              duration: 0.95,
              stagger: 0.12,
              ease: "power4.out",
            },
            "-=0.35"
          )
          .fromTo(
            description,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              ease: "power3.out",
            },
            "-=0.45"
          )
          .fromTo(
            meta,
            { opacity: 0 },
            {
              opacity: 1,
              duration: 0.6,
            },
            "-=0.3"
          );
      }

      return () => mm.revert();
    }, section);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="services"
      aria-label="BarberBook grooming services"
      className="relative isolate w-full overflow-hidden bg-[#050607] text-[#F1EFE9]"
    >
      {/* =========================================
          DESKTOP EXPERIENCE
      ========================================= */}

      <div className="hidden lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:overflow-hidden">
        {/* Editorial header */}

        <div className="services-header relative z-10 mx-auto w-full max-w-[1600px] px-12 pb-10 pt-14 xl:px-20 xl:pb-12">
          <div className="flex items-end justify-between gap-12">
            <div className="max-w-3xl">
              <p className="services-eyebrow mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5]">
                <span className="h-px w-9 bg-[#67DCE5]" />
                The Art of Grooming
              </p>

              <h2 className="text-[clamp(3.5rem,5.5vw,6rem)] font-semibold leading-[0.94] tracking-[-0.065em] text-[#F1EFE9]">
                <span className="services-heading-mask block overflow-hidden">
                  <span className="services-heading-line block">
                    Services That
                  </span>
                </span>

                <span className="services-heading-mask block overflow-hidden">
                  <span className="services-heading-line block">
                    Define Your{" "}
                    <span className="font-light italic text-[#67DCE5]">
                      Style.
                    </span>
                  </span>
                </span>
              </h2>
            </div>

            <div className="max-w-[310px] pb-2">
              <p className="services-description text-sm leading-[1.9] text-white/45 xl:text-base">
                Considered grooming, precise detail, and a calm,
                professional experience — designed around the way
                you want to look and feel.
              </p>

              <div className="services-meta mt-7 flex items-center gap-4 text-[9px] font-medium uppercase tracking-[0.22em] text-white/35">
                <span className="text-[#67DCE5]">01</span>
                <span className="h-px w-12 bg-white/20" />
                <span>04 Services</span>
                <MoveRight className="ml-auto h-4 w-4 text-[#67DCE5]" />
              </div>
            </div>
          </div>
        </div>

        {/* Horizontal service track */}

        <div className="relative w-full overflow-hidden">
          <div
            ref={trackRef}
            className="flex w-max items-stretch gap-5 pl-12 pr-12 will-change-transform xl:gap-7 xl:pl-20 xl:pr-20"
          >
            {services.map((service, index) => (
              <article
                key={service.title}
                className="service-panel group relative flex h-[53vh] min-h-[390px] max-h-[540px] w-[66vw] shrink-0 items-stretch gap-0 xl:w-[62vw]"
              >
                {/* Image / visual */}

                <div className="service-visual relative h-full w-[48%] shrink-0 overflow-hidden bg-[#101315]">
                  <ServiceVisual service={service} />

                  {/* Hover image treatment */}
                  <div className="pointer-events-none absolute inset-0 bg-black/0 transition-colors duration-700 group-hover:bg-black/10" />
                </div>

                {/* Content */}

                <div className="relative flex min-w-0 flex-1 flex-col justify-between border-b border-white/[0.12] bg-[#090B0D] px-8 py-8 xl:px-11 xl:py-10">
                  <div className="flex items-center justify-between">
                    <span className="service-content text-[10px] font-medium uppercase tracking-[0.25em] text-white/35">
                      SERVICE / {service.number}
                    </span>

                    <span className="service-content text-[9px] uppercase tracking-[0.18em] text-[#67DCE5]/65">
                      BARBERBOOK
                    </span>
                  </div>

                  <div className="relative">
                    <span className="service-content mb-6 block text-[clamp(4rem,6vw,6.5rem)] font-semibold leading-none tracking-[-0.08em] text-white/[0.07]">
                      {service.number}
                    </span>

                    <div className="service-accent mb-6 h-px w-12 bg-[#67DCE5]" />

                    <h3 className="service-content max-w-md text-[clamp(2rem,3vw,3.5rem)] font-semibold leading-[1.03] tracking-[-0.045em] text-[#F1EFE9]">
                      {service.title}
                    </h3>

                    <p className="service-content mt-5 max-w-[320px] text-sm leading-[1.9] text-white/45 xl:text-base">
                      {service.description}
                    </p>
                  </div>

                  <Link
                    href="/booking"
                    className="service-content group/link flex w-fit items-center gap-4 border-b border-white/20 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75 transition-colors duration-300 hover:border-[#67DCE5] hover:text-[#67DCE5]"
                  >
                    Explore Service

                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1" />
                  </Link>

                  {/* Side accent */}
                  <span className="absolute right-0 top-0 h-16 w-px bg-gradient-to-b from-[#67DCE5]/50 to-transparent" />
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom editorial note */}

        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between px-12 pb-8 pt-5 xl:px-20">
          <p className="text-[9px] uppercase tracking-[0.24em] text-white/25">
            Precision in every detail
          </p>

          <p className="flex items-center gap-3 text-[9px] uppercase tracking-[0.2em] text-white/30">
            <span className="h-1.5 w-1.5 rounded-full bg-[#67DCE5]" />
            Scroll to explore
          </p>
        </div>
      </div>

      {/* =========================================
          MOBILE / TABLET EXPERIENCE
      ========================================= */}

      <div className="lg:hidden">
        {/* Header */}

        <div className="services-header px-5 pb-10 pt-24 sm:px-8 sm:pt-28">
          <p className="services-eyebrow mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]">
            <span className="h-px w-8 bg-[#67DCE5]" />
            The Art of Grooming
          </p>

          <h2 className="text-[clamp(2.8rem,9vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.06em] text-[#F1EFE9]">
            <span className="services-heading-mask block overflow-hidden">
              <span className="services-heading-line block">
                Services That
              </span>
            </span>

            <span className="services-heading-mask block overflow-hidden">
              <span className="services-heading-line block">
                Define Your
              </span>
            </span>

            <span className="services-heading-mask block overflow-hidden">
              <span className="services-heading-line block font-light italic text-[#67DCE5]">
                Style.
              </span>
            </span>
          </h2>

          <p className="services-description mt-6 max-w-md text-sm leading-[1.9] text-white/45 sm:text-base">
            Considered grooming, precise detail, and a calm,
            professional experience — designed around the way you
            want to look and feel.
          </p>

          <div className="services-meta mt-8 flex items-center gap-4 text-[9px] uppercase tracking-[0.22em] text-white/35">
            <span className="text-[#67DCE5]">01</span>
            <span className="h-px w-10 bg-white/20" />
            <span>04 Services</span>
          </div>
        </div>

        {/* Service cards */}

        <div className="flex flex-col gap-5 px-5 pb-24 sm:px-8 sm:pb-28">
          {services.map((service) => (
            <article
              key={service.title}
              className="service-panel group overflow-hidden bg-[#090B0D]"
            >
              {/* Visual */}

              <div className="service-visual relative h-[240px] overflow-hidden bg-[#101315] sm:h-[320px]">
                <ServiceVisual service={service} />
              </div>

              {/* Content */}

              <div className="relative border-b border-white/[0.12] px-6 py-7 sm:px-8 sm:py-9">
                <div className="mb-8 flex items-center justify-between">
                  <span className="service-content text-[9px] font-medium uppercase tracking-[0.23em] text-white/35">
                    SERVICE / {service.number}
                  </span>

                  <span className="service-content text-[9px] uppercase tracking-[0.2em] text-[#67DCE5]/70">
                    {service.detail}
                  </span>
                </div>

                <div className="service-accent mb-5 h-px w-10 bg-[#67DCE5]" />

                <h3 className="service-content text-3xl font-semibold leading-tight tracking-[-0.04em] text-[#F1EFE9] sm:text-4xl">
                  {service.title}
                </h3>

                <p className="service-content mt-4 max-w-md text-sm leading-[1.9] text-white/45">
                  {service.description}
                </p>

                <Link
                  href="/booking"
                  className="service-content group/link mt-8 inline-flex items-center gap-4 border-b border-white/20 pb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75 transition-colors duration-300 hover:border-[#67DCE5] hover:text-[#67DCE5]"
                >
                  Explore Service

                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1 group-hover/link:-translate-y-1" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Visual styling */}

      <style jsx>{`
        .service-visual-bg {
          background:
            radial-gradient(
              ellipse at 50% 45%,
              rgba(103, 220, 229, 0.1),
              transparent 55%
            ),
            linear-gradient(145deg, #171b1d 0%, #0b0d0f 60%, #090b0d 100%);
          transition: transform 1s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .service-panel:hover .service-visual-bg {
          transform: scale(1.06);
        }

        .service-visual-ring {
          transition:
            transform 1s cubic-bezier(0.2, 0.7, 0.2, 1),
            border-color 0.5s ease;
        }

        .service-panel:hover .service-visual-ring {
          transform: scale(1.12);
          border-color: rgba(103, 220, 229, 0.25);
        }

        .service-visual-ring--inner {
          transition-delay: 0.05s;
        }

        .service-visual-object {
          transition: transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1);
        }

        .service-panel:hover .service-visual-object {
          transform: scale(1.06);
        }

        .service-visual-number {
          transition: color 0.5s ease;
        }

        .service-panel:hover .service-visual-number {
          color: rgba(103, 220, 229, 0.1);
        }

        .service-visual--haircut .service-visual-bg {
          background:
            radial-gradient(
              ellipse at 65% 35%,
              rgba(103, 220, 229, 0.12),
              transparent 40%
            ),
            linear-gradient(135deg, #24292a, #0b0d0e 75%);
        }

        .service-visual--beard .service-visual-bg {
          background:
            radial-gradient(
              ellipse at 35% 55%,
              rgba(190, 180, 160, 0.1),
              transparent 45%
            ),
            linear-gradient(145deg, #242321, #0b0c0c 75%);
        }

        .service-visual--styling .service-visual-bg {
          background:
            radial-gradient(
              ellipse at 65% 40%,
              rgba(103, 220, 229, 0.1),
              transparent 45%
            ),
            linear-gradient(135deg, #1a2224, #0a0c0d 75%);
        }

        .service-visual--premium .service-visual-bg {
          background:
            radial-gradient(
              ellipse at 50% 45%,
              rgba(180, 170, 140, 0.12),
              transparent 45%
            ),
            linear-gradient(145deg, #262522, #0b0c0d 75%);
        }

        @media (prefers-reduced-motion: reduce) {
          .service-visual-bg,
          .service-visual-ring,
          .service-visual-object,
          .service-visual-number {
            transition: none !important;
          }
        }
      `}</style>
    </section>
  );
}

export default ServicesSection;
