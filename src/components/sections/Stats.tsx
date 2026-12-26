"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useTransform,
  type Variants,
} from "framer-motion";
import { stats, type Stat } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const COUNT_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const COUNT_DURATION = 1.8;

function AnimatedNumber({
  value,
  index,
  start,
  reduce,
}: {
  value: number;
  index: number;
  start: boolean;
  reduce: boolean;
}) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));

  useEffect(() => {
    if (reduce) {
      count.set(value);
      return;
    }

    if (!start) return;

    count.set(0);
    const controls = animate(count, value, {
      duration: COUNT_DURATION,
      delay: 0.15 + index * 0.12,
      ease: COUNT_EASE,
    });

    return () => controls.stop();
  }, [count, index, reduce, start, value]);

  return <motion.span>{rounded}</motion.span>;
}

function StatSuffix({ suffix }: { suffix?: Stat["suffix"] }) {
  if (suffix === "+") {
    return (
      <span className="relative -top-[0.02em] inline-block font-serif text-[0.4em] font-normal leading-none text-olive">
        +
      </span>
    );
  }

  if (suffix === "m²") {
    return (
      <span className="inline-block whitespace-nowrap font-serif text-[0.4em] font-normal italic leading-none text-olive">
        m
        <sup className="relative -top-[0.72em] ml-[0.03em] inline-block align-baseline text-[0.555em] not-italic leading-none">
          2
        </sup>
      </span>
    );
  }

  return null;
}

export default function Stats() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const inView = useInView(sectionRef, { once: true, amount: 0.25 });
  const active = reduce || inView;

  const listVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.12,
        delayChildren: reduce ? 0 : 0.04,
      },
    },
  };

  const columnVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.08,
      },
    },
  };

  const labelVariants: Variants = {
    hidden: { opacity: 0, y: 6 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.55, ease: EASE },
    },
  };

  const dividerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: reduce ? 0 : 0.3, ease: "easeOut" },
    },
  };

  const lineVariants: Variants = {
    hidden: { scaleX: 0 },
    visible: {
      scaleX: 1,
      transition: { duration: reduce ? 0 : 0.8, ease: EASE },
    },
  };

  const valueVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.7, ease: EASE },
    },
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Professional highlights"
      className="bg-background pb-16 md:pb-20 lg:pb-24"
    >
      <div className="container-editorial">
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
          className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-3 md:gap-x-[clamp(1.5rem,3.45vw,3.125rem)] md:gap-y-0"
        >
          {stats.map((stat, index) => {
            const isNumeric = typeof stat.value === "number";

            return (
              <motion.li
                key={stat.label}
                variants={columnVariants}
                className={
                  index === stats.length - 1
                    ? "col-span-2 min-w-0 md:col-span-1"
                    : "min-w-0"
                }
              >
                <motion.p
                  variants={labelVariants}
                  className="min-h-[3em] text-[9px] font-normal uppercase leading-[1.5] tracking-[0.12em] text-label md:min-h-0 lg:text-[10px] lg:tracking-[0.13em]"
                >
                  {stat.label}
                </motion.p>

                <motion.div
                  variants={dividerVariants}
                  aria-hidden="true"
                  className="relative mt-2 h-2 w-full lg:mt-2.5 lg:h-2.5"
                >
                  <motion.span
                    variants={lineVariants}
                    className="absolute inset-x-0 top-1/2 h-px origin-left bg-divider"
                  />
                  <span className="absolute inset-y-0 left-0 w-px bg-divider" />
                  <span className="absolute inset-y-0 right-0 w-px bg-divider" />
                </motion.div>

                <motion.p
                  variants={valueVariants}
                  className={`mt-3 font-serif font-normal leading-[0.8] tracking-[-0.01em] text-foreground lg:mt-3.5 ${
                    isNumeric
                      ? "text-[clamp(2.75rem,12.5vw,4rem)] lining-nums md:text-[clamp(3.5rem,8.45vw,5.125rem)] lg:text-[5.25rem]"
                      : "text-[clamp(2rem,5vw,3.75rem)] leading-[0.95]"
                  }`}
                >
                  <span className="sr-only">
                    {stat.value}
                    {stat.suffix === "+"
                      ? "+"
                      : stat.suffix
                        ? ` ${stat.suffix}`
                        : ""}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex items-baseline whitespace-nowrap"
                  >
                    {isNumeric ? (
                      <>
                        <AnimatedNumber
                          value={stat.value as number}
                          index={index}
                          start={inView}
                          reduce={reduce}
                        />
                        <StatSuffix suffix={stat.suffix} />
                      </>
                    ) : (
                      stat.value
                    )}
                  </span>
                </motion.p>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </section>
  );
}
