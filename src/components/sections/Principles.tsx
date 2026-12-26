"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const principles = [
  {
    id: "01",
    title: "People at the Centre",
    description:
      "I start with how you live or work — your routines, habits and the people around you — not with trendy references. Every decision comes with a reason.",
  },
  {
    id: "02",
    title: "A Transparent Budget",
    description:
      "The estimate and materials schedule are agreed before work starts. No surprises along the way.",
  },
  {
    id: "03",
    title: "From Concept to Completion",
    description:
      "I stay involved beyond the drawings: I coordinate with contractors and makers and help see the details through.",
  },
  {
    id: "04",
    title: "One of a Kind, Never Repeated",
    description:
      "Every space is designed around a specific person or business. There are no template solutions in my projects.",
  },
];

export default function Principles() {
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.15 });
  const active = reduce || inView;

  const headerVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.7, ease: EASE },
    },
  };

  const listVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.08,
        delayChildren: reduce ? 0 : 0.1,
      },
    },
  };

  const rowVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.6, ease: EASE },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="principles"
      aria-labelledby="principles-title"
      className="bg-background pt-[clamp(3rem,5.2vw,4.75rem)] pb-[clamp(4.5rem,7.1vw,6.5rem)]"
    >
      <div className="container-editorial">
        {/* Section header */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
        >
          <p className="text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-label uppercase md:text-[10px]">
            My Principles
          </p>

          <h2
            id="principles-title"
            className="mt-3.5 text-balance font-serif text-[clamp(2.125rem,5.9vw,3rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-4"
          >
            What Matters in <span className="type-accent">Every Project</span>
          </h2>

          <p className="mt-4 max-w-[52ch] text-[13px] leading-relaxed text-muted md:mt-5 md:text-[14px]">
            My core beliefs that guide every design project I undertake.
          </p>
        </motion.div>

        {/* Editorial list: number, title, description per row with full-width rules */}
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
          className="mt-10 border-t border-border md:mt-14"
        >
          {principles.map((principle) => (
            <motion.li
              key={principle.id}
              variants={rowVariants}
              className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-2 border-b border-border py-6 md:grid-cols-[3.25rem_minmax(0,1.1fr)_minmax(0,0.9fr)] md:gap-x-6 md:gap-y-0 md:py-9 lg:py-10"
            >
              <span
                aria-hidden="true"
                className="pt-1 text-[10px] leading-none font-normal tracking-[0.15em] text-label md:pt-[0.6rem]"
              >
                {principle.id}
              </span>

              <h3 className="font-serif text-[clamp(1.625rem,3vw,2.25rem)] leading-[1.08] font-normal tracking-[-0.01em] text-foreground">
                {principle.title}
              </h3>

              <p className="col-start-2 max-w-[44ch] text-[13px] leading-[1.65] text-muted md:col-start-3 md:pt-1">
                {principle.description}
              </p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
