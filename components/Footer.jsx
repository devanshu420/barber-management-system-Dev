"use client";

import React, { useLayoutEffect, useRef } from "react";
import {
  FaInstagram,
  FaTiktok,
  FaYoutube,
  FaLinkedin,
} from "react-icons/fa";

const footerLinks = [
  {
    title: "BarberBook",
    links: ["Why BarberBook", "All Features", "Pricing", "For Barbers"],
  },
  {
    title: "For Customers",
    links: [
      "Find a barbershop",
      "Book an appointment",
      "Manage your bookings",
      "Download the app",
    ],
  },
  {
    title: "For Barbershops",
    links: [
      "Shop management",
      "Staff scheduling",
      "Service & pricing",
      "Get more clients",
    ],
  },
  {
    title: "Company",
    links: [
      "About BarberBook",
      "Help Center",
      "Contact us",
      "Terms & Privacy",
    ],
  },
];

const socialLinks = [
  { icon: FaInstagram, label: "Instagram", href: "#" },
  // { icon: FaTiktok, label: "TikTok", href: "#" },
  // { icon: FaYoutube, label: "YouTube", href: "#" },
  { icon: FaLinkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/devanshu-sharma-487617344/" },
];

const BRAND = "BARBER BOOK";

const letterColor = (i, total) => {
  const t = Math.max(0, (i / (total - 1) - 0.5) * 2);
  const from = [255, 255, 255];
  const to = [103, 220, 229];
  const [r, g, b] = from.map((color, index) =>
    Math.round(color + (to[index] - color) * t * 0.72)
  );

  return `rgb(${r}, ${g}, ${b})`;
};

const BrandMark = () => {
  const wrapRef = useRef(null);
  const textRef = useRef(null);

  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const text = textRef.current;

    if (!wrap || !text) return;

    const fit = () => {
      text.style.fontSize = "100px";

      const textWidth = text.scrollWidth;
      const targetWidth = wrap.clientWidth;

      if (textWidth > 0 && targetWidth > 0) {
        text.style.fontSize = `${(100 * targetWidth * 0.995) / textWidth}px`;
      }
    };

    fit();

    if (document.fonts?.ready) {
      document.fonts.ready.then(fit);
    }

    const resizeObserver = new ResizeObserver(fit);
    resizeObserver.observe(wrap);

    return () => {
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <section
      aria-label="Barber Book brand signature"
      className="relative pb-8 pt-10 sm:pb-10 sm:pt-14"
    >
      <div
        ref={wrapRef}
        className="w-full overflow-hidden px-0.5 pt-1"
      >
        <h2
          ref={textRef}
          aria-label="Barber Book"
          className="inline-block select-none whitespace-nowrap font-extrabold uppercase leading-[0.82] tracking-[-0.055em] text-white"
          style={{
            perspective: "900px",
            fontSize: "clamp(2.75rem, 13.5vw, 13rem)",
          }}
        >
          {BRAND.split("").map((character, index) => (
            <span
              key={`${character}-${index}`}
              aria-hidden="true"
              className="brand-letter inline-block transition-colors duration-500"
              style={{ color: letterColor(index, BRAND.length) }}
            >
              {character === " " ? "\u00A0" : character}
            </span>
          ))}
        </h2>
      </div>

      <div
        aria-hidden="true"
        className="mx-auto mt-5 h-px w-full max-w-[min(880px,88%)] bg-gradient-to-r from-transparent via-[#67DCE5]/70 to-transparent"
      />
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="relative w-full overflow-hidden bg-[#050607] text-gray-300">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top,rgba(103,220,229,0.05),transparent_72%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <section className="grid grid-cols-1 gap-10 border-b border-white/[0.07] py-14 sm:py-16 lg:grid-cols-12 lg:gap-12 lg:py-20">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-[#67DCE5]" />
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]">
                The BarberBook Experience
              </p>
            </div>

            <h2 className="mt-6 max-w-xl text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.04] tracking-[-0.03em] text-white">
              A better way to book your next cut.
            </h2>

            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-gray-400">
              BarberBook connects customers with modern barbershops and gives
              shops the tools to manage appointments, staff, services, and
              growth.
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-x-6 gap-y-10 sm:gap-x-10 lg:col-span-7 lg:grid-cols-4"
          >
            {footerLinks.map((column) => (
              <div key={column.title} className="min-w-0">
                <div className="mb-5 flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 rounded-full bg-[#67DCE5]"
                  />
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white">
                    {column.title}
                  </h3>
                </div>

                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a
                        href="#"
                        className="group inline-flex max-w-full items-center gap-2 text-sm leading-snug text-gray-400 transition-colors duration-300 hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60"
                      >
                        <span
                          aria-hidden="true"
                          className="h-px w-0 bg-[#67DCE5] transition-all duration-300 group-hover:w-3.5"
                        />
                        <span className="transition-transform duration-300 motion-safe:group-hover:translate-x-0.5">
                          {link}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </section>

        <section className="flex flex-col gap-8 py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:py-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8 lg:flex-1">
            <div>
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-gray-500">
                Follow our journey
              </p>

              <div className="flex items-center gap-3">
                {socialLinks.map(({ icon: Icon, label, href }) => (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    className="group flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-gray-400 transition-all duration-300 hover:border-[#67DCE5]/45 hover:bg-white/[0.04] hover:text-[#67DCE5] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 motion-safe:hover:-translate-y-0.5"
                  >
                    <Icon size={16} className="transition-transform duration-300 motion-safe:group-hover:scale-110" />
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-sm text-gray-500">
              <img
                src="https://flagcdn.com/in.svg"
                alt="India flag"
                className="h-3.5 w-5 rounded-[2px] object-cover"
                loading="lazy"
              />
              <span>Barbers in India</span>
              <svg
                className="h-3.5 w-3.5 text-gray-600"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#"
              aria-label="Download BarberBook on the App Store"
              className="block overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] transition-colors duration-300 hover:border-[#67DCE5]/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 motion-safe:hover:-translate-y-0.5"
            >
              <img
                src="https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg"
                alt="Download on the App Store"
                className="h-10 w-auto opacity-80 transition-opacity duration-300 hover:opacity-100"
                loading="lazy"
              />
            </a>

            <a
              href="#"
              aria-label="Get BarberBook on Google Play"
              className="block overflow-hidden rounded-lg border border-white/10 bg-white/[0.03] transition-colors duration-300 hover:border-[#67DCE5]/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#67DCE5]/60 motion-safe:hover:-translate-y-0.5"
            >
              <img
                src="https://play.google.com/intl/en_us/badges/images/generic/en_badge_web_generic.png"
                alt="Get it on Google Play"
                className="h-10 w-auto opacity-80 transition-opacity duration-300 hover:opacity-100"
                loading="lazy"
              />
            </a>
          </div>
        </section>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/[0.07] py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-gray-600">
            &copy; {new Date().getFullYear()} BarberBook — Online booking for
            modern barbershops.
          </p>

          <p className="text-xs text-gray-600">
            Crafted for premium grooming experiences.
          </p>
        </div>

        <BrandMark />
      </div>
    </footer>
  );
};

export default Footer;