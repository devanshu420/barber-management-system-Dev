"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Scissors } from "lucide-react";
import { gsap } from "gsap";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  const [selectedRole, setSelectedRole] = useState("customer");
  const [googleError, setGoogleError] = useState("");

  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;

    if (!page) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const context = gsap.context(() => {
      if (reduceMotion) {
        gsap.set(
          [
            ".login-logo",
            ".login-eyebrow",
            ".login-heading-line",
            ".login-description",
            ".login-divider",
            ".login-role-info",
            ".login-form-wrapper",
          ],
          {
            opacity: 1,
            yPercent: 0,
          }
        );

        return;
      }

      gsap.set(
        [
          ".login-logo",
          ".login-eyebrow",
          ".login-heading-line",
          ".login-description",
          ".login-divider",
          ".login-role-info",
          ".login-form-wrapper",
        ],
        {
          opacity: 0,
          yPercent: 18,
        }
      );

      const timeline = gsap.timeline({
        defaults: {
          duration: 0.85,
          ease: "power3.out",
        },
      });

      timeline
        .to(".login-logo", {
          opacity: 1,
          yPercent: 0,
          duration: 0.7,
        })
        .to(
          ".login-eyebrow",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.6,
          },
          "-=0.45"
        )
        .to(
          ".login-heading-line",
          {
            opacity: 1,
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          },
          "-=0.35"
        )
        .to(
          ".login-description",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.7,
          },
          "-=0.55"
        )
        .to(
          ".login-divider",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.6,
          },
          "-=0.45"
        )
        .to(
          ".login-role-info",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.65,
          },
          "-=0.4"
        )
        .to(
          ".login-form-wrapper",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.85,
          },
          "-=0.65"
        );
    }, page);

    return () => {
      context.revert();
    };
  }, []);

  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
      <main
        ref={pageRef}
        className="relative min-h-screen w-full overflow-hidden bg-[#050607] text-[#F1EFE9]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(ellipse_at_top,rgba(103,220,229,0.04),transparent_72%)]"
        />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
          <div className="grid min-h-[calc(100vh-5rem)] grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 xl:gap-24">
            <section className="order-2 lg:order-1">
              <Link
                href="/"
                className="login-logo group inline-flex items-center gap-3"
              >
                <span className="flex h-10 w-10 items-center justify-center border border-white/10 bg-white/[0.03]">
                  <Scissors
                    className="h-4.5 w-4.5 text-[#67DCE5]"
                    strokeWidth={1.5}
                  />
                </span>

                <span className="text-base font-bold tracking-[-0.02em] text-[#F1EFE9] transition-colors duration-300 group-hover:text-[#67DCE5] sm:text-lg">
                  BarberBook
                </span>
              </Link>

              <div className="mt-12 sm:mt-16 lg:mt-20">
                <p className="login-eyebrow mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80 sm:text-[11px]">
                  <span className="h-px w-8 bg-[#67DCE5]/60" />
                  Welcome to BarberBook
                </p>

                <h1 className="max-w-[16ch] text-[clamp(2.375rem,7vw,5.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F1EFE9]">
                  <span className="block overflow-hidden">
                    <span className="login-heading-line block">
                      Welcome
                    </span>
                  </span>

                  <span className="block overflow-hidden">
                    <span className="login-heading-line block">
                      Back.
                    </span>
                  </span>

                  <span className="block overflow-hidden">
                    <span className="login-heading-line block text-[#67DCE5]">
                      Your Next
                    </span>
                  </span>

                  <span className="block overflow-hidden">
                    <span className="login-heading-line block">
                      Cut Awaits.
                    </span>
                  </span>
                </h1>

                <p className="login-description mt-7 max-w-lg text-base leading-relaxed text-[#929292] sm:text-lg">
                  Sign in to book appointments, discover trusted barbers, and
                  manage every part of your grooming experience.
                </p>

                <div
                  aria-hidden="true"
                  className="login-divider mt-10 h-px w-full max-w-md bg-white/10"
                />

                <div className="login-role-info mt-8 max-w-lg">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#929292]">
                    {selectedRole === "customer"
                      ? "Customer Access"
                      : "Barber Access"}
                  </p>

                  <p className="text-sm leading-relaxed text-[#F1EFE9] sm:text-base">
                    {selectedRole === "customer"
                      ? "Book appointments. Discover your preferred barbers. Enjoy a seamless grooming experience."
                      : "Manage your schedule. Connect with customers. Grow your barbershop."}
                  </p>
                </div>

                {googleError && (
                  <p
                    role="alert"
                    aria-live="assertive"
                    className="mt-8 max-w-lg border border-red-500/25 bg-red-500/[0.06] p-3 text-xs leading-relaxed text-red-300"
                  >
                    {googleError}
                  </p>
                )}
              </div>
            </section>

            <section className="order-1 lg:order-2">
              <div className="login-form-wrapper mx-auto w-full max-w-sm lg:max-w-md">
                <LoginForm
                  role={selectedRole}
                  onRoleChange={setSelectedRole}
                />
              </div>
            </section>
          </div>
        </div>
      </main>
    </GoogleOAuthProvider>
  );
}