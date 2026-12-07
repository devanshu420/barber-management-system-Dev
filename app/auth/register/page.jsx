"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Scissors } from "lucide-react";
import { gsap } from "gsap";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { RegisterForm } from "@/components/auth/register-form";

export default function RegisterPage() {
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
            ".register-logo",
            ".register-eyebrow",
            ".register-heading-line",
            ".register-description",
            ".register-divider",
            ".register-role-info",
            ".register-form-wrapper",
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
          ".register-logo",
          ".register-eyebrow",
          ".register-heading-line",
          ".register-description",
          ".register-divider",
          ".register-role-info",
          ".register-form-wrapper",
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
        .to(".register-logo", {
          opacity: 1,
          yPercent: 0,
          duration: 0.7,
        })
        .to(
          ".register-eyebrow",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.6,
          },
          "-=0.45"
        )
        .to(
          ".register-heading-line",
          {
            opacity: 1,
            yPercent: 0,
            duration: 1,
            stagger: 0.12,
          },
          "-=0.35"
        )
        .to(
          ".register-description",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.7,
          },
          "-=0.55"
        )
        .to(
          ".register-divider",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.6,
          },
          "-=0.45"
        )
        .to(
          ".register-role-info",
          {
            opacity: 1,
            yPercent: 0,
            duration: 0.65,
          },
          "-=0.4"
        )
        .to(
          ".register-form-wrapper",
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
    <GoogleOAuthProvider
      clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
    >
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
                className="register-logo group inline-flex items-center gap-3"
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
                <p className="register-eyebrow mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80 sm:text-[11px]">
                  <span className="h-px w-8 bg-[#67DCE5]/60" />
                  Join BarberBook
                </p>

                <h1 className="max-w-[16ch] text-[clamp(2.375rem,7vw,5.5rem)] font-bold uppercase leading-[0.92] tracking-[-0.04em] text-[#F1EFE9]">
                  <span className="block overflow-hidden">
                    <span className="register-heading-line block">
                      Create
                    </span>
                  </span>

                  <span className="block overflow-hidden">
                    <span className="register-heading-line block">
                      Your
                    </span>
                  </span>

                  <span className="block overflow-hidden">
                    <span className="register-heading-line block text-[#67DCE5]">
                      Barber
                    </span>
                  </span>

                  <span className="block overflow-hidden">
                    <span className="register-heading-line block">
                      Account.
                    </span>
                  </span>
                </h1>

                <p className="register-description mt-7 max-w-lg text-base leading-relaxed text-[#929292] sm:text-lg">
                  Create your account to book trusted barbers, manage
                  appointments, and enjoy a more considered grooming
                  experience.
                </p>

                <div
                  aria-hidden="true"
                  className="register-divider mt-10 h-px w-full max-w-md bg-white/10"
                />

                <div className="register-role-info mt-8 max-w-lg">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#929292]">
                    Why Join
                  </p>

                  <p className="text-sm leading-relaxed text-[#F1EFE9] sm:text-base">
                    Book appointments, discover preferred barbers, and manage
                    your grooming journey from one refined platform.
                  </p>
                </div>
              </div>
            </section>

            <section className="order-1 lg:order-2">
              <div className="register-form-wrapper mx-auto w-full max-w-sm lg:max-w-md">
                <RegisterForm />

                <p className="mt-6 text-center text-xs leading-relaxed text-[#929292]">
                  Already have an account?{" "}
                  <Link
                    href="/auth/login"
                    className="font-medium text-[#F1EFE9] underline-offset-4 transition-colors duration-300 hover:text-[#67DCE5] hover:underline"
                  >
                    Sign in here
                  </Link>
                </p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </GoogleOAuthProvider>
  );
}