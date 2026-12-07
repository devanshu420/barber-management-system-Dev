"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const features = [
  {
    number: "01",
    title: "Personalized Experience",
    description:
      "Every client gets tailored grooming recommendations and barber matches based on their style and preferences.",
  },
  {
    number: "02",
    title: "Seamless Digital Booking",
    description:
      "From choosing your barber to paying online, our system makes the entire process smooth, fast, and stress-free.",
  },
  {
    number: "03",
    title: "Professional & Verified Barbers",
    description:
      "All barbers are skilled, background-checked, and committed to delivering premium grooming services every time.",
  },
];

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const Quality = () => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="quality"
      className="relative w-full overflow-hidden bg-[#08090A] text-[#F5F5F0]"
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
            The BarberBook Standard
          </motion.p>

          <motion.h2
            variants={fadeUp}
            className="text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-[#F5F5F0] sm:text-5xl lg:text-7xl"
          >
            The Difference Is In
            <br />
            The <span className="text-[#67DCE5]">Details.</span>
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="mt-7 max-w-xl text-base leading-relaxed text-[#929292] sm:text-lg"
          >
            A better grooming experience starts with the right people,
            thoughtful technology, and attention to every detail.
          </motion.p>
        </motion.div>

        {/* Editorial feature columns */}
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            visible: {
              transition: {
                staggerChildren: 0.14,
              },
            },
          }}
          className="grid grid-cols-1 gap-12 border-t border-white/10 pt-12 sm:gap-10 lg:grid-cols-3 lg:gap-0 lg:pt-16"
        >
          {features.map((feature, index) => (
            <motion.article
              key={feature.number}
              variants={fadeUp}
              whileHover={
                prefersReducedMotion ? undefined : { y: -6 }
              }
              transition={{ duration: 0.35, ease: "easeOut" }}
              className={`group relative lg:px-10 ${
                index !== 0 ? "lg:border-l lg:border-white/10" : ""
              } ${index === 0 ? "lg:pl-0" : ""} ${
                index === features.length - 1 ? "lg:pr-0" : ""
              }`}
            >
              {/* Large subtle number */}
              <motion.span
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: 18 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.7,
                  delay: 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mb-8 block text-6xl font-bold leading-none tracking-[-0.06em] text-white/[0.08] transition-colors duration-500 group-hover:text-white/[0.14] sm:text-7xl lg:text-8xl"
              >
                {feature.number}
              </motion.span>

              {/* Thin separator */}
              <div className="mb-7 h-px w-10 bg-[#67DCE5]/60 transition-all duration-500 group-hover:w-16" />

              <h3 className="mb-5 max-w-sm text-2xl font-bold leading-tight tracking-[-0.015em] text-[#F5F5F0] sm:text-3xl">
                {feature.title}
              </h3>

              <p className="max-w-sm text-sm leading-relaxed text-[#929292] sm:text-base">
                {feature.description}
              </p>
            </motion.article>
          ))}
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
          className="mt-20 border-t border-white/10 pt-16 sm:mt-24 sm:pt-20 lg:mt-28 lg:pt-24"
        >
          <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <motion.h3
                variants={fadeUp}
                className="text-3xl font-bold leading-[1.06] tracking-[-0.025em] text-[#F5F5F0] sm:text-4xl lg:text-5xl"
              >
                Change Is Hard.
                <br />
                We Make It Easy.
              </motion.h3>

              <motion.p
                variants={fadeUp}
                className="mt-5 max-w-lg text-base leading-relaxed text-[#929292]"
              >
                Spend less time managing appointments and more time looking
                your best.
              </motion.p>
            </div>

            <motion.div variants={fadeUp}>
              <motion.a
                href="#"
                whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="group inline-flex items-center gap-3 bg-[#67DCE5] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-[#04191B] transition-colors duration-300 hover:bg-[#8FE7EE]"
              >
                Book Your Appointment
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.a>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Quality;