"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { LocationSelection } from "./steps/LocationStep";
import { ShopSelection } from "./steps/ShopStep";
import { ServiceSelection } from "./steps/ServiceStep";
import { TimeSelection } from "./steps/TimeStep";
import BookingConfirmation from "./steps/ConfirmationStep";

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const stepVariants = {
  hidden: {
    opacity: 0,
    y: 16,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: {
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const stepLabels = {
  location: "Location",
  shop: "Barbershop",
  service: "Services",
  time: "Date & Time",
  confirmation: "Confirmation",
};

function StepProgress({ currentStep, steps, prefersReducedMotion }) {
  const stepIndex = steps.indexOf(currentStep);

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.06,
          },
        },
      }}
      className="mb-6 sm:mb-8"
    >
      {/* Desktop progress */}
      <div className="hidden lg:block">
        <div className="flex items-start">
          {steps.map((step, index) => {
            const isComplete = index < stepIndex;
            const isActive = index === stepIndex;

            return (
              <motion.div
                key={step}
                variants={fadeUp}
                className="flex min-w-0 flex-1 items-start"
              >
                <div className="w-14 shrink-0">
                  <span
                    className={`block text-[11px] font-semibold tracking-[0.22em] transition-colors duration-300 ${
                      isActive
                        ? "text-[#67DCE5]"
                        : isComplete
                          ? "text-[#67DCE5]/60"
                          : "text-[#A5A29B]/55"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <span
                    className={`mt-2 block text-[11px] font-medium leading-snug transition-colors duration-300 ${
                      isActive
                        ? "text-[#F5F3EE]"
                        : isComplete
                          ? "text-[#A5A29B]"
                          : "text-[#A5A29B]/60"
                    }`}
                  >
                    {stepLabels[step]}
                  </span>
                </div>

                {index < steps.length - 1 && (
                  <div className="relative mt-2 h-px flex-1 bg-white/10">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{
                        scaleX: index < stepIndex ? 1 : 0,
                      }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.45,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0 origin-left bg-[#67DCE5]/70"
                    />
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Tablet + mobile progress */}
      <div className="lg:hidden">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80">
            {String(stepIndex + 1).padStart(2, "0")}
          </span>

          <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A5A29B]/70">
            {String(steps.length).padStart(2, "0")}
          </span>
        </div>

        <div className="relative mt-3 h-px w-full bg-white/10">
          <motion.div
            initial={false}
            animate={{
              scaleX: (stepIndex + 1) / steps.length,
            }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 origin-left bg-[#67DCE5]/70"
          />
        </div>

        <div className="mt-3 flex items-baseline justify-between gap-4">
          <motion.p
            key={currentStep}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="truncate text-base font-bold leading-tight tracking-[-0.02em] text-[#F5F3EE]"
          >
            {stepLabels[currentStep]}
          </motion.p>

          <p className="shrink-0 text-[11px] uppercase tracking-[0.18em] text-[#A5A29B]">
            Step {stepIndex + 1} of {steps.length}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export function BookingFlow() {
  const prefersReducedMotion = useReducedMotion();
  const [currentStep, setCurrentStep] = useState("location");
  const [bookingData, setBookingData] = useState({});
  const steps = ["location", "shop", "service", "time", "confirmation"];

  const handleStepComplete = (data) => {
    setBookingData((prev) => ({ ...prev, ...data }));
  };

  const handleLocationSelect = (userLocation) => {
    handleStepComplete({ userLocation });
    setCurrentStep("shop");
  };

  const handleShopSelect = (shop) => {
    handleStepComplete({ shop });
    setCurrentStep("service");
  };

  const handleServiceSelect = (service) => {
    handleStepComplete({ service });
    setCurrentStep("time");
  };

  const handleTimeSelect = (date, time) => {
    handleStepComplete({ date, time });
    setCurrentStep("confirmation");
  };

  const handleBack = () => {
    const currentIdx = steps.indexOf(currentStep);
    if (currentIdx > 0) {
      setCurrentStep(steps[currentIdx - 1]);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-[#08090A] text-[#F5F3EE]">
      <div className="mx-auto w-full max-w-7xl px-5 pb-16 pt-8 sm:px-8 sm:pb-20 sm:pt-10 lg:px-10 lg:pb-24 lg:pt-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(240px,25%)_1fr] lg:gap-14 xl:gap-20">
          {/* Left: compact editorial hero */}
          <motion.aside
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: {
                  staggerChildren: 0.08,
                },
              },
            }}
            className="lg:sticky lg:top-12 lg:self-start"
          >
            <motion.p
              variants={fadeUp}
              className="mb-4 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80"
            >
              <span className="h-px w-8 bg-[#67DCE5]/60" />
              The BarberBook Experience
            </motion.p>

            <motion.h1
              variants={fadeUp}
              className="text-3xl font-bold leading-[1.05] tracking-[-0.03em] text-[#F5F3EE] sm:text-4xl lg:text-[2.6rem] xl:text-[3rem]"
            >
              Your Next
              <br />
              Great Look.
              <br />
              Starts With A{" "}
              <span className="text-[#67DCE5]">Booking.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-4 max-w-sm text-sm leading-relaxed text-[#A5A29B] sm:text-base"
            >
              Find your preferred barbershop, choose the services you need, and
              reserve a time that works for you.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-6 h-px w-full bg-white/[0.07] lg:mt-8"
            />
          </motion.aside>

          {/* Right: booking flow */}
          <main className="min-w-0">
            <StepProgress
              currentStep={currentStep}
              steps={steps}
              prefersReducedMotion={prefersReducedMotion}
            />

            <AnimatePresence mode="wait">
              <motion.section
                key={currentStep}
                initial="hidden"
                animate="visible"
                exit="exit"
                variants={stepVariants}
                className="border-t border-white/[0.07] pt-6 sm:pt-8"
              >
                {currentStep === "location" && (
                  <LocationSelection
                    key="location"
                    onSelect={handleLocationSelect}
                  />
                )}

                {currentStep === "shop" && (
                  <ShopSelection
                    key="shop"
                    userLocation={bookingData.userLocation}
                    onSelect={handleShopSelect}
                  />
                )}

                {currentStep === "service" && bookingData.shop && (
                  <ServiceSelection
                    key="service"
                    shop={bookingData.shop}
                    onSelect={handleServiceSelect}
                  />
                )}

                {currentStep === "time" && bookingData.shop && (
                  <TimeSelection
                    key="time"
                    shop={bookingData.shop}
                    serviceDuration={bookingData.service?.duration}
                    onSelect={handleTimeSelect}
                  />
                )}

                {currentStep === "confirmation" && (
                  <BookingConfirmation
                    key="confirmation"
                    bookingData={bookingData}
                    onBack={handleBack}
                  />
                )}
              </motion.section>
            </AnimatePresence>

            {/* Back navigation */}
            {currentStep !== "location" && (
              <motion.button
                type="button"
                onClick={handleBack}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.3,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="group mt-8 inline-flex items-center gap-2.5 border-b border-white/15 pb-1.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#A5A29B] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-[#67DCE5] sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
                Back To Previous Step
              </motion.button>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}