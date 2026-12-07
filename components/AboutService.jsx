"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  MessageCircle,
  Bell,
  Star,
  Gift,
  ArrowUpRight,
} from "lucide-react";

const features = [
  {
    number: "01",
    icon: MessageCircle,
    image:
      "https://simplycontact.com/wp-content/uploads/2022/09/24_7-chat-support.webp",
    title: "24/7 Live Chat",
    subtitle:
      "Chat directly with your barber to discuss styles, timings, or any special requests before your visit",
    alignment: "left",
  },
  {
    number: "02",
    icon: Bell,
    image:
      "https://cilwo.com/wp-content/uploads/2023/03/3d-hand-holding-phone-with-reminder-push-notification-bell-design-illustration-vector.webp",
    title: "Smart Notifications & Reminders",
    subtitle:
      "Receive automatic alerts for upcoming appointments, exclusive offers, and new services.",
    alignment: "right",
  },
  {
    number: "03",
    icon: Star,
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTf82itV3OaXWeYmS3e2gz056DTmEh-amyzQA&s",
    title: "Customer Feedback & Ratings",
    subtitle:
      "Share your experience and help others choose the best barber while improving service quality.",
    alignment: "right",
  },
  {
    number: "04",
    icon: Gift,
    image:
      "https://blog.nextbee.com/wp-content/uploads/2018/11/loyalty-reward.jpg",
    title: "Loyalty & Rewards Program",
    subtitle:
      "Earn points on every booking and redeem them for discounts, free grooming sessions, or premium upgrades.",
    alignment: "left",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const AboutService = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="about-service"
      className="relative w-full overflow-hidden bg-[#08090A] text-[#EDEBE6]"
    >
      <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 sm:py-24 lg:px-10 lg:py-32">
        {/* Section header */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.12,
              },
            },
          }}
          className="mb-16 max-w-4xl sm:mb-20 lg:mb-28"
        >
          <motion.p
            variants={fadeUp}
            className="mb-6 flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#67DCE5]/80"
          >
            <span className="h-px w-8 bg-[#67DCE5]/60" />
            The BarberBook Experience
          </motion.p>

          <motion.h2
            variants={fadeUp}
            className="text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-[#F5F3EE] sm:text-5xl lg:text-7xl"
          >
            More Than Just
            <br />
            A{" "}
            <span className="text-[#67DCE5]">Haircut.</span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-xl text-base leading-relaxed text-[#A5A29B] sm:text-lg"
          >
            BarberBook brings clarity, convenience, and a more considered
            experience to every appointment—from first enquiry to the final
            finishing touch.
          </motion.p>
        </motion.div>

        {/* Editorial feature grid */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.12,
              },
            },
          }}
          className="grid grid-cols-1 border-t border-white/[0.07] md:grid-cols-2"
        >
          {features.map((feature, index) => {
            const Icon = feature.icon;
            const isEven = index % 2 === 1;

            return (
              <motion.article
                key={feature.title}
                variants={fadeUp}
                className="group relative border-b border-white/[0.07] md:border-r md:[&:nth-child(2n)]:border-r-0"
              >
                <div
                  className={`flex h-full flex-col gap-8 px-0 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-16 ${
                    isEven ? "md:items-end md:text-right" : ""
                  }`}
                >
                  {/* Visual area */}
                  <div
                    className={`relative w-full overflow-hidden border border-white/[0.07] bg-[#0D0F11] ${
                      isEven ? "md:order-2" : ""
                    }`}
                  >
                    <motion.div
                      initial={
                        prefersReducedMotion
                          ? { opacity: 1, scale: 1 }
                          : { opacity: 0, scale: 1.08 }
                      }
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{
                        duration: 0.9,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="relative aspect-[16/10] w-full overflow-hidden"
                    >
                      <img
                        src={feature.image}
                        alt={feature.title}
                        loading="lazy"
                        className="h-full w-full object-cover opacity-70 grayscale transition-all duration-700 ease-out group-hover:scale-[1.04] group-hover:opacity-90 group-hover:grayscale-0"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#08090A] via-[#08090A]/25 to-transparent" />
                    </motion.div>

                    {/* Icon marker */}
                    <div
                      className={`absolute bottom-5 flex h-11 w-11 items-center justify-center border border-white/10 bg-[#08090A]/85 text-[#67DCE5] ${
                        isEven ? "right-5" : "left-5"
                      }`}
                    >
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
                    </div>
                  </div>

                  {/* Content */}
                  <div
                    className={`flex w-full flex-col ${
                      isEven ? "md:items-end" : ""
                    }`}
                  >
                    <span className="mb-5 text-xs font-semibold tracking-[0.22em] text-[#67DCE5]/75">
                      {feature.number}
                    </span>

                    <h3 className="mb-4 max-w-md text-2xl font-bold leading-tight tracking-[-0.015em] text-[#F5F3EE] sm:text-3xl">
                      {feature.title}
                    </h3>

                    <p className="max-w-md text-sm leading-relaxed text-[#A5A29B] sm:text-base">
                      {feature.subtitle}
                    </p>

                    <div
                      className={`mt-7 h-px w-10 bg-white/10 transition-all duration-500 group-hover:w-16 group-hover:bg-[#67DCE5]/70`}
                    />
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        {/* Closing CTA */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.12,
              },
            },
          }}
          className="mt-20 border-t border-white/[0.07] pt-16 sm:mt-24 sm:pt-20 lg:mt-28 lg:pt-24"
        >
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <motion.h3
                variants={fadeUp}
                className="text-3xl font-bold leading-[1.06] tracking-[-0.025em] text-[#F5F3EE] sm:text-4xl lg:text-5xl"
              >
                Your Next Great Look
                <br />
                Starts Here.
              </motion.h3>

              <motion.p
                variants={fadeUp}
                className="mt-5 max-w-lg text-base leading-relaxed text-[#A5A29B]"
              >
                Find a trusted barber, choose a time that suits you, and step
                into an appointment designed around your style.
              </motion.p>
            </div>

            <motion.div
              variants={fadeUp}
              className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7"
            >
              <motion.a
                href="#"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="inline-flex items-center justify-center bg-[#67DCE5] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE]"
              >
                Book Your Appointment
              </motion.a>

              <a
                href="#"
                className="group inline-flex items-center gap-2.5 border-b border-white/15 pb-1.5 text-sm font-medium text-[#EDEBE6] transition-colors duration-300 hover:border-[#67DCE5]/70 hover:text-white"
              >
                Explore Services
                <ArrowUpRight className="h-4 w-4 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#67DCE5]" />
              </a>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutService;