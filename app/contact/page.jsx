"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Navbar } from "@/components/navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const locations = [
  {
    number: "01",
    name: "Vijay Nagar, Indore",
    address:
      "Shop 23, Sapphire Heights, Vijay Nagar, Indore, MP 452010",
    phone: "+91 86040 05690",
    email: "vijaynagar@barberbook.com",
    hours: {
      weekdays: "9:00 AM - 8:00 PM",
      saturday: "8:00 AM - 6:00 PM",
      sunday: "10:00 AM - 5:00 PM",
    },
  },
  {
    number: "02",
    name: "Palasia, Indore",
    address: "21 MG Road, Near C21 Mall, Palasia, Indore, MP 452001",
    phone: "+91 86040 05690",
    email: "palasia@barberbook.com",
    hours: {
      weekdays: "9:00 AM - 8:00 PM",
      saturday: "8:00 AM - 6:00 PM",
      sunday: "10:00 AM - 5:00 PM",
    },
  },
];

const inputClasses =
  "mt-2 w-full border-white/15 bg-white/[0.03] text-[#F1EFE9] placeholder:text-[#6E6E6E] focus-visible:ring-[#67DCE5]/60 focus-visible:border-[#67DCE5]/50";

export default function ContactPage() {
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
            ".contact-eyebrow",
            ".contact-heading-inner",
            ".contact-description",
            ".form-panel",
            ".form-field",
            ".location-item",
            ".location-accent",
            ".support-heading-inner",
            ".support-description",
            ".support-actions > *",
          ],
          {
            opacity: 1,
            y: 0,
            scale: 1,
          }
        );

        gsap.set(".location-accent", {
          scaleX: 1,
        });

        return;
      }

      // Header reveal
      const headerTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".contact-hero",
          start: "top 80%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      headerTimeline
        .fromTo(
          ".contact-eyebrow",
          { opacity: 0, y: 18 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
          }
        )
        .fromTo(
          ".contact-heading-inner",
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          },
          "-=0.35"
        )
        .fromTo(
          ".contact-description",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
          },
          "-=0.45"
        );

      // Form reveal
      const formTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".contact-form",
          start: "top 82%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      formTimeline
        .fromTo(
          ".form-panel",
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
          }
        )
        .fromTo(
          ".form-field",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.08,
          },
          "-=0.35"
        );

      // Locations reveal
      const locationsTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".contact-locations",
          start: "top 82%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      locationsTimeline
        .fromTo(
          ".location-item",
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.12,
          }
        )
        .fromTo(
          ".location-accent",
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.7,
            stagger: 0.12,
            transformOrigin: "left center",
          },
          "-=0.45"
        );

      // Support CTA reveal
      const supportTimeline = gsap.timeline({
        scrollTrigger: {
          trigger: ".contact-support",
          start: "top 82%",
          once: true,
        },
        defaults: {
          ease: "power3.out",
        },
      });

      supportTimeline
        .fromTo(
          ".support-heading-inner",
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          }
        )
        .fromTo(
          ".support-description",
          { opacity: 0, y: 22 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
          },
          "-=0.45"
        )
        .fromTo(
          ".support-actions > *",
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.12,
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
          aria-labelledby="contact-heading"
          className="contact-hero mb-16 sm:mb-20 lg:mb-24"
        >
          <p className="contact-eyebrow mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#67DCE5]/80">
            <span className="h-px w-8 bg-[#67DCE5]/60" />
            BarberBook Support
          </p>

          <h1
            id="contact-heading"
            className="max-w-4xl text-[clamp(2.75rem,7vw,6rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F1EFE9]"
          >
            <span className="block overflow-hidden">
              <span className="contact-heading-inner block">Contact</span>
            </span>

            <span className="block overflow-hidden">
              <span className="contact-heading-inner block pl-[5%]">
                Barber<span className="text-[#67DCE5]">Book.</span>
              </span>
            </span>
          </h1>

          <p className="contact-description mt-7 max-w-2xl text-base leading-relaxed text-[#929292] sm:text-lg">
            Questions about bookings, barbershop onboarding, or support? Our
            team in Indore is ready to help you keep every fade and appointment
            on time.
          </p>

          <div className="mt-14 h-px w-full origin-left bg-gradient-to-r from-white/20 via-white/10 to-transparent sm:mt-16" />
        </section>

        {/* Form and locations */}
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 xl:gap-20">
          {/* Contact form */}
          <section
            aria-labelledby="contact-form-heading"
            className="contact-form"
          >
            <div className="form-panel border border-white/10 bg-[#0A0C0E] p-6 sm:p-8 lg:p-10">
              <h2
                id="contact-form-heading"
                className="text-2xl font-bold uppercase leading-tight tracking-[-0.02em] text-[#F1EFE9] sm:text-3xl"
              >
                Send Us A Message
              </h2>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-[#929292] sm:text-base">
                Share your query, feedback, or partnership idea. We usually
                reply within a few hours during working days.
              </p>

              <form
                className="mt-10 space-y-7"
                onSubmit={(event) => event.preventDefault()}
              >
                <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
                  <div className="form-field">
                    <Label
                      htmlFor="firstName"
                      className="text-[11px] uppercase tracking-[0.18em] text-[#929292]"
                    >
                      First Name
                    </Label>

                    <Input
                      id="firstName"
                      name="firstName"
                      placeholder="Devanshu"
                      className={inputClasses}
                    />
                  </div>

                  <div className="form-field">
                    <Label
                      htmlFor="lastName"
                      className="text-[11px] uppercase tracking-[0.18em] text-[#929292]"
                    >
                      Last Name
                    </Label>

                    <Input
                      id="lastName"
                      name="lastName"
                      placeholder="Sharma"
                      className={inputClasses}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <Label
                    htmlFor="email"
                    className="text-[11px] uppercase tracking-[0.18em] text-[#929292]"
                  >
                    Email
                  </Label>

                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    className={inputClasses}
                  />
                </div>

                <div className="form-field">
                  <Label
                    htmlFor="phone"
                    className="text-[11px] uppercase tracking-[0.18em] text-[#929292]"
                  >
                    Phone Number
                  </Label>

                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="+91 8604005690"
                    className={inputClasses}
                  />
                </div>

                <div className="form-field">
                  <Label
                    htmlFor="location"
                    className="text-[11px] uppercase tracking-[0.18em] text-[#929292]"
                  >
                    Preferred Location
                  </Label>

                  <select
                    id="location"
                    name="location"
                    defaultValue=""
                    className="mt-2 w-full appearance-none border border-white/15 bg-white/[0.03] px-4 py-3 text-sm text-[#F1EFE9] outline-none transition-colors duration-300 focus:border-[#67DCE5]/50 focus-visible:ring-2 focus-visible:ring-[#67DCE5]/60"
                  >
                    <option value="" disabled>
                      Select a barbershop location
                    </option>
                    <option value="vijaynagar">Vijay Nagar, Indore</option>
                    <option value="palasia">Palasia, Indore</option>
                    <option value="rajwada">Rajwada, Indore</option>
                  </select>
                </div>

                <div className="form-field">
                  <Label
                    htmlFor="message"
                    className="text-[11px] uppercase tracking-[0.18em] text-[#929292]"
                  >
                    Message
                  </Label>

                  <Textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder="Tell us how we can help you with your barbershop or booking..."
                    className={`${inputClasses} resize-none`}
                  />
                </div>

                <Button
                  type="submit"
                  className="group w-full border-[#67DCE5] bg-[#67DCE5] py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#04191B] hover:bg-[#8FE7EE]"
                >
                  Send Message
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </Button>

                <p className="pt-1 text-center text-xs leading-relaxed text-[#6E6E6E]">
                  By submitting, you agree to be contacted about BarberBook
                  appointments and barbershop tools.
                </p>
              </form>
            </div>
          </section>

          {/* Locations */}
          <section
            aria-labelledby="locations-heading"
            className="contact-locations"
          >
            <h2
              id="locations-heading"
              className="text-2xl font-bold uppercase leading-tight tracking-[-0.02em] text-[#F1EFE9] sm:text-3xl"
            >
              Our Indore Barbershop Network
            </h2>

            <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#929292] sm:text-base">
              Visit any of our partnered barbershops in Indore or use BarberBook
              to manage bookings across all your favorite chairs from one place.
            </p>

            <div className="mt-10 space-y-5">
              {locations.map((location) => (
                <article
                  key={location.name}
                  className="location-item group border border-white/10 bg-[#0A0C0E] p-6 transition-colors duration-300 hover:border-[#67DCE5]/30 sm:p-8"
                >
                  <div className="flex items-start justify-between gap-6">
                    <div>
                      <div className="mb-5 flex items-center gap-3">
                        <MapPin
                          className="h-4 w-4 text-[#67DCE5]"
                          strokeWidth={1.75}
                        />
                        <h3 className="text-lg font-bold uppercase tracking-[-0.01em] text-[#F1EFE9] sm:text-xl">
                          {location.name}
                        </h3>
                      </div>

                      <div className="location-accent mb-6 h-px w-10 origin-left bg-[#67DCE5]/70" />
                    </div>

                    <span className="text-2xl font-bold leading-none tracking-[-0.05em] text-white/10">
                      {location.number}
                    </span>
                  </div>

                  <dl className="space-y-4 text-sm">
                    <div className="flex items-start gap-3">
                      <MapPin
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#929292]"
                        strokeWidth={1.75}
                      />
                      <dd className="leading-relaxed text-[#B9B7B1]">
                        {location.address}
                      </dd>
                    </div>

                    <div className="flex items-center gap-3">
                      <Phone
                        className="h-4 w-4 shrink-0 text-[#929292]"
                        strokeWidth={1.75}
                      />
                      <dd>
                        <a
                          href={`tel:${location.phone.replace(/\s/g, "")}`}
                          className="text-[#B9B7B1] transition-colors duration-300 hover:text-[#F1EFE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67DCE5]/60"
                        >
                          {location.phone}
                        </a>
                      </dd>
                    </div>

                    <div className="flex items-center gap-3">
                      <Mail
                        className="h-4 w-4 shrink-0 text-[#929292]"
                        strokeWidth={1.75}
                      />
                      <dd>
                        <a
                          href={`mailto:${location.email}`}
                          className="text-[#B9B7B1] transition-colors duration-300 hover:text-[#F1EFE9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67DCE5]/60"
                        >
                          {location.email}
                        </a>
                      </dd>
                    </div>

                    <div className="flex items-start gap-3">
                      <Clock
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#929292]"
                        strokeWidth={1.75}
                      />
                      <dd className="space-y-1 text-[#B9B7B1]">
                        <p>
                          <span className="font-semibold text-[#F1EFE9]">
                            Mon–Fri:
                          </span>{" "}
                          {location.hours.weekdays}
                        </p>
                        <p>
                          <span className="font-semibold text-[#F1EFE9]">
                            Saturday:
                          </span>{" "}
                          {location.hours.saturday}
                        </p>
                        <p>
                          <span className="font-semibold text-[#F1EFE9]">
                            Sunday:
                          </span>{" "}
                          {location.hours.sunday}
                        </p>
                      </dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          </section>
        </div>

        {/* Quick support CTA */}
        <section
          aria-labelledby="support-heading"
          className="contact-support mt-24 sm:mt-28 lg:mt-32"
        >
          <div className="h-px w-full origin-left bg-gradient-to-r from-white/20 via-white/10 to-transparent" />

          <div className="pt-16 sm:pt-20 lg:pt-24">
            <h2
              id="support-heading"
              className="max-w-4xl text-[clamp(2.25rem,6vw,5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F1EFE9]"
            >
              <span className="block overflow-hidden">
                <span className="support-heading-inner block">
                  Need An Urgent
                </span>
              </span>

              <span className="block overflow-hidden">
                <span className="support-heading-inner block pl-[6%]">
                  Cut Or Quick Help?
                </span>
              </span>
            </h2>

            <p className="support-description mt-7 max-w-xl text-base leading-relaxed text-[#929292] sm:text-lg">
              For last-minute bookings or barbershop support, call us directly
              or reserve your slot online in a few taps with BarberBook.
            </p>

            <div className="support-actions mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
              <a
                href="tel:+918604005690"
                className="group inline-flex items-center justify-center gap-3 border border-white/20 px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#F1EFE9] transition-colors duration-300 hover:border-[#67DCE5]/60 hover:text-[#67DCE5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#67DCE5]/60"
              >
                <Phone className="h-4 w-4" strokeWidth={1.75} />
                Call +91 86040 05690
              </a>

              <Link href="/booking" className="inline-flex w-fit">
                <Button
                  size="lg"
                  className="group border-[#67DCE5] bg-[#67DCE5] px-8 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-[#04191B] hover:bg-[#8FE7EE]"
                >
                  Book Online Now
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}