"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useInView, type Variants } from "framer-motion";
import { about } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });
  const active = reduce || inView;

  // Layout-level orchestration: portrait frame first, then the text column,
  // whose own children stagger in reading order (eyebrow → heading →
  // paragraphs → CTA).
  const layoutVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.08,
        delayChildren: reduce ? 0 : 0.04,
      },
    },
  };

  const columnVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.09,
        delayChildren: reduce ? 0 : 0.06,
      },
    },
  };

  // Portrait: the arch-shaped frame fades up while the photograph inside
  // settles from a slight zoom. The mask lives on the frame, so the arch
  // shape is preserved throughout the reveal.
  const imageFrameVariants: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.9, ease: EASE },
    },
  };

  const imageZoomVariants: Variants = {
    hidden: { scale: 1.07 },
    visible: {
      scale: 1,
      transition: { duration: reduce ? 0 : 1.5, ease: EASE },
    },
  };

  const eyebrowVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { duration: reduce ? 0 : 0.6, ease: "easeOut" },
    },
  };

  const headingVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.85, ease: EASE },
    },
  };

  const paragraphVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.75, ease: EASE },
    },
  };

  const ctaVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.7, ease: EASE },
    },
  };

  const { title, image, cta, paragraphs } = about;

  return (
    <section
      ref={sectionRef}
      id="about"
      aria-labelledby="about-title"
      className="bg-background pb-[clamp(4rem,7.1vw,6.5rem)] pt-[clamp(3rem,5.2vw,4.75rem)]"
    >
      <div className="container-editorial">
        <motion.div
          variants={layoutVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
          className="grid grid-cols-1 gap-y-10 md:grid-cols-[minmax(0,42%)_minmax(0,1fr)] md:gap-x-[7.5%] md:gap-y-0"
        >
          {/* Portrait */}
          <motion.div
            variants={imageFrameVariants}
            className="w-full max-w-[300px] sm:max-w-[340px] md:max-w-none"
          >
            <div className="relative aspect-[554/831] w-full overflow-hidden rounded-tl-[50%_33.4%] rounded-tr-[50%_33.4%] bg-background-alt">
              <motion.div
                variants={imageZoomVariants}
                className="absolute inset-0"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  loading="eager"
                  draggable={false}
                  sizes="(min-width: 1024px) 470px, (min-width: 768px) 33vw, (min-width: 640px) 340px, 300px"
                  className="select-none object-cover"
                />
              </motion.div>
            </div>
          </motion.div>

          {/* Copy */}
          <motion.div variants={columnVariants} className="min-w-0">
            <motion.p
              variants={eyebrowVariants}
              className="text-[9px] leading-[1.4] tracking-[0.12em] text-label uppercase md:text-[10px]"
            >
              {about.eyebrow}
            </motion.p>

            <motion.h2
              id="about-title"
              variants={headingVariants}
              className="mt-4 font-serif text-[clamp(2.125rem,10.5vw,2.75rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-5 md:text-[clamp(2.5rem,5.8vw,3.125rem)]"
            >
              {title.lead}{" "}
              <span className="type-accent">{title.accent}</span>
            </motion.h2>

            {paragraphs.map((paragraph, index) => (
              <motion.p
                key={paragraph.slice(0, 24)}
                variants={paragraphVariants}
                className={`max-w-[30em] text-[13.5px] leading-[1.65] font-light text-muted md:text-[13px] md:leading-[1.58] lg:text-[14px] lg:leading-[1.65] ${
                  index === 0
                    ? "mt-5 md:mt-3 lg:mt-[0.6rem]"
                    : "mt-[1.3em] lg:mt-[1.45em]"
                }`}
              >
                {paragraph}
              </motion.p>
            ))}

            <motion.div
              variants={ctaVariants}
              className="mt-7 md:mt-5 lg:mt-8 xl:mt-14"
            >
              <a
                href={cta.href}
                className="inline-flex h-11 items-center border border-muted px-6 text-[10px] font-normal tracking-[0.14em] text-foreground uppercase transition-colors duration-300 ease-out hover:border-foreground hover:bg-foreground hover:text-cream"
              >
                {cta.label}
              </a>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
