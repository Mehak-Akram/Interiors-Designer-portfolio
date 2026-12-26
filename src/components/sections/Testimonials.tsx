"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion, useInView, type Variants } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Testimonial = {
  id: string;
  client: string;
  project: string;
  quote: string;
};

/**
 * Verified client testimonials only.
 *
 * No testimonials have been provided for Khoon Nay Chi Sint yet, so this list
 * stays empty and the section shows a neutral empty state. Add real, approved
 * feedback here (keeping the same shape) to enable the existing carousel.
 */
const testimonials: Testimonial[] = [];

function StarIcon() {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden="true"
      className="h-3 w-3 shrink-0 md:h-3.5 md:w-3.5"
    >
      <path d="M10 1.5l2.55 5.36 5.83.78-4.28 4.06 1.08 5.8L10 14.66 4.82 17.5l1.08-5.8L1.62 7.64l5.83-.78L10 1.5Z" />
    </svg>
  );
}

function ArrowIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="h-4 w-4"
    >
      {direction === "left" ? (
        <>
          <path d="M16 10H4" />
          <path d="M9 4.5 3.5 10 9 15.5" />
        </>
      ) : (
        <>
          <path d="M4 10h12" />
          <path d="M11 4.5 16.5 10 11 15.5" />
        </>
      )}
    </svg>
  );
}

export default function Testimonials() {
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.15 });
  const active = reduce || inView;

  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const hasTestimonials = testimonials.length > 0;
  const current = hasTestimonials ? testimonials[activeIndex] : null;

  const goTo = (index: number) => {
    setActiveIndex((index + testimonials.length) % testimonials.length);
  };

  // Roving focus between the client tabs, per the WAI-ARIA tabs pattern.
  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % testimonials.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index - 1 + testimonials.length) % testimonials.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = testimonials.length - 1;
    }

    if (next === null) return;

    event.preventDefault();
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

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
      id="testimonials"
      aria-labelledby="testimonials-title"
      className="bg-background pt-[clamp(3rem,5.2vw,4.75rem)] pb-[clamp(4.5rem,7.1vw,6.5rem)]"
    >
      <div className="container-editorial">
        <div
          className={`grid grid-cols-1 gap-y-10 ${
            hasTestimonials
              ? "lg:grid-cols-[minmax(0,1.18fr)_minmax(0,0.82fr)] lg:gap-x-16 lg:gap-y-0 xl:gap-x-20"
              : ""
          }`}
        >
          {/* Left column: heading, rating, active quote, controls */}
          <div className="min-w-0">
            <motion.div
              variants={headerVariants}
              initial="hidden"
              animate={active ? "visible" : "hidden"}
            >
              <p className="text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-label uppercase md:text-[10px]">
                Testimonials
              </p>

              <h2
                id="testimonials-title"
                className="mt-3.5 text-balance font-serif text-[clamp(2.125rem,5.9vw,3rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-4"
              >
                Client <span className="type-accent">Feedback</span>
              </h2>

              {hasTestimonials && (
                <div
                  role="img"
                  aria-label="Rated 5 out of 5 stars"
                  className="mt-8 flex items-center gap-1.5 text-olive md:mt-10"
                >
                  {Array.from({ length: 5 }).map((_, index) => (
                    <StarIcon key={index} />
                  ))}
                </div>
              )}
            </motion.div>

            {hasTestimonials && current ? (
              <>
                {/* Quote: fixed minimum height keeps the controls from jumping between quotes */}
                <div className="relative mt-6 min-h-[18rem] min-[480px]:min-h-[15rem] sm:min-h-[12rem] lg:min-h-[12rem]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.figure
                      key={current.id}
                      id="testimonial-panel"
                      role="tabpanel"
                      aria-labelledby={`testimonial-tab-${current.id}`}
                      tabIndex={0}
                      initial={reduce ? false : { opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        reduce
                          ? undefined
                          : {
                              opacity: 0,
                              y: -8,
                              transition: { duration: 0.18, ease: "easeIn" },
                            }
                      }
                      transition={{ duration: reduce ? 0 : 0.4, ease: EASE }}
                      className="m-0 focus-visible:outline-offset-4"
                    >
                      <blockquote className="m-0 max-w-[33em] text-[clamp(1.0625rem,1.3vw,1.1875rem)] leading-[1.6] font-light text-foreground">
                        “{current.quote}”
                      </blockquote>

                      <figcaption className="mt-6 flex flex-wrap items-baseline gap-x-4 gap-y-1.5 md:mt-7">
                        <span className="font-serif text-[1.625rem] leading-none font-normal text-foreground">
                          {current.client}
                        </span>
                        <span className="text-[9px] leading-[1.5] font-normal tracking-[0.14em] text-label uppercase md:text-[10px]">
                          {current.project}
                        </span>
                      </figcaption>
                    </motion.figure>
                  </AnimatePresence>
                </div>

                {/* Controls */}
                <div className="mt-7 flex items-center gap-5">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex - 1)}
                      aria-label="Previous testimonial"
                      className="inline-flex h-10 w-10 items-center justify-center border border-border text-foreground transition-colors duration-300 ease-out hover:border-olive hover:bg-olive hover:text-cream"
                    >
                      <ArrowIcon direction="left" />
                    </button>
                    <button
                      type="button"
                      onClick={() => goTo(activeIndex + 1)}
                      aria-label="Next testimonial"
                      className="inline-flex h-10 w-10 items-center justify-center border border-border text-foreground transition-colors duration-300 ease-out hover:border-olive hover:bg-olive hover:text-cream"
                    >
                      <ArrowIcon direction="right" />
                    </button>
                  </div>

                  <span
                    aria-hidden="true"
                    className="text-[10px] leading-none font-normal tracking-[0.15em] text-label tabular-nums"
                  >
                    {String(activeIndex + 1).padStart(2, "0")}
                    <span className="mx-1.5 text-border">/</span>
                    {String(testimonials.length).padStart(2, "0")}
                  </span>
                </div>
              </>
            ) : (
              <motion.div
                variants={headerVariants}
                initial="hidden"
                animate={active ? "visible" : "hidden"}
                className="mt-8 border-t border-border py-8 md:mt-10 md:py-10"
              >
                <p className="font-serif text-[clamp(1.5rem,2.4vw,1.875rem)] leading-[1.15] font-normal tracking-[-0.01em] text-foreground">
                  Client testimonials coming soon
                </p>
                <p className="mt-3 max-w-[46ch] text-[13px] leading-[1.65] font-light text-muted md:text-[14px]">
                  Verified feedback from clients will be shared here once it is
                  available.
                </p>
              </motion.div>
            )}
          </div>

          {/* Right column: client selector, aligned with the rating on desktop */}
          {hasTestimonials && (
            <motion.div
              role="tablist"
              aria-label="Client testimonials"
              aria-orientation="vertical"
              variants={listVariants}
              initial="hidden"
              animate={active ? "visible" : "hidden"}
              className="min-w-0 self-start lg:mt-40"
            >
              {testimonials.map((testimonial, index) => {
                const isActive = index === activeIndex;

                return (
                  <motion.button
                    key={testimonial.id}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    id={`testimonial-tab-${testimonial.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="testimonial-panel"
                    tabIndex={isActive ? 0 : -1}
                    variants={rowVariants}
                    onClick={() => setActiveIndex(index)}
                    onKeyDown={(event) => handleTabKeyDown(event, index)}
                    className={`group relative block w-full border-b border-border px-0 py-5 text-left focus-visible:z-10 focus-visible:outline-offset-[-2px] ${
                      index === 0 ? "border-t" : ""
                    }`}
                  >
                    <span className="flex items-baseline gap-4">
                      <span
                        aria-hidden="true"
                        className={`w-5 shrink-0 text-[10px] leading-none font-normal tracking-[0.15em] transition-colors duration-300 ${
                          isActive ? "text-olive" : "text-label"
                        }`}
                      >
                        {testimonial.id}
                      </span>
                      <span
                        className={`font-serif text-[clamp(1.375rem,1.7vw,1.625rem)] leading-none font-normal transition-colors duration-300 ease-out ${
                          isActive
                            ? "text-foreground"
                            : "text-muted group-hover:text-foreground"
                        }`}
                      >
                        {testimonial.client}
                      </span>
                    </span>

                    <span
                      className={`mt-2 block pl-9 text-[9px] leading-[1.5] font-normal tracking-[0.14em] uppercase transition-colors duration-300 md:text-[10px] ${
                        isActive ? "text-muted" : "text-label"
                      }`}
                    >
                      {testimonial.project}
                    </span>

                    {isActive && (
                      <motion.span
                        layoutId="testimonial-active-line"
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-olive"
                        transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
