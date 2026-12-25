"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { hero } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Hero() {
  const reduce = usePrefersReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [morphDistance, setMorphDistance] = useState(160);

  // How many pixels of scrolling the arch-to-rectangle morph is spread over.
  // Ideally the image becomes rectangular as its top reaches the sticky header;
  // on short pages the morph completes within the available scroll range.
  useEffect(() => {
    let cancelled = false;

    const measure = () => {
      if (cancelled) return;
      const frame = frameRef.current;
      if (!frame) return;

      const header = document.querySelector("header");
      const headerHeight = header
        ? header.getBoundingClientRect().height
        : 72;
      const frameTop = frame.getBoundingClientRect().top + window.scrollY;
      const maxScroll = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const untilHeader = Math.max(0, frameTop - headerHeight);
      const distance =
        maxScroll > 40 ? Math.min(untilHeader, maxScroll) : untilHeader;

      setMorphDistance(Math.max(24, Math.round(distance)));
    };

    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});

    return () => {
      cancelled = true;
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Scroll-linked arch morph: the arch top flattens into a rectangle as the
  // user scrolls, while the photograph gently scales. Reduced-motion users
  // keep the static arch shape.
  const { scrollY } = useScroll();
  const progress = useTransform(scrollY, [0, morphDistance], [0, 1]);
  const arch = useTransform(progress, (value) => (reduce ? 1 : 1 - value));
  const radiusH = useTransform(arch, (value) => `${value * 50}%`);
  const radiusV = useTransform(arch, (value) => `${value * 39}%`);
  const imageScale = useTransform(progress, (value) =>
    reduce ? 1 : 1 + value * 0.06,
  );

  // Entrance motion (stagger + fade-up + masked line reveal).
  const stagger: Variants = {
    hidden: {},
    visible: {
      transition: reduce
        ? {}
        : { staggerChildren: 0.09, delayChildren: 0.08 },
    },
  };

  const fadeUp: Variants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.8, ease: EASE },
    },
  };

  const lineReveal: Variants = {
    hidden: { y: "115%" },
    visible: {
      y: "0%",
      transition: { duration: reduce ? 0 : 0.9, ease: EASE },
    },
  };

  const imageReveal: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.95, ease: EASE },
    },
  };

  const { title } = hero;

  return (
    <section aria-labelledby="hero-title" className="relative bg-background">
      <div className="container-editorial">
        <motion.div
          variants={stagger}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 gap-y-10 pb-20 pt-10 md:grid-cols-[minmax(0,1fr)_39%] md:gap-x-6 md:gap-y-0 md:pb-[clamp(5rem,11vw,10rem)] md:pt-[clamp(3.75rem,8.6vw,7.75rem)] lg:grid-cols-[minmax(0,1fr)_39.6%] lg:gap-x-8"
        >
          <div className="order-1 md:pt-[clamp(2.4rem,4.6vw,4.125rem)]">
            <motion.p
              variants={fadeUp}
              className="text-[10px] uppercase leading-[1.4] tracking-[0.14em] text-label"
            >
              {hero.eyebrow}
            </motion.p>

            <h1
              id="hero-title"
              className="mt-6 font-serif text-[clamp(2rem,10.5vw,3.5rem)] font-normal uppercase leading-[0.8] tracking-[-0.005em] text-foreground md:mt-7 md:text-[clamp(2.75rem,5.8vw,3.5rem)] lg:text-[clamp(3.625rem,4.9vw,4.375rem)]"
            >
              <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
                <motion.span variants={lineReveal} className="block whitespace-nowrap">
                  {title.line1}
                </motion.span>
              </span>
              <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
                <motion.span variants={lineReveal} className="block whitespace-nowrap">
                  <span className="italic text-olive">{title.accent}</span>{" "}
                  {title.line2Rest}
                </motion.span>
              </span>
              <span className="-mb-[0.06em] block overflow-hidden pb-[0.06em]">
                <motion.span variants={lineReveal} className="block whitespace-nowrap">
                  {title.line3}
                </motion.span>
              </span>
            </h1>

            <motion.p
              variants={fadeUp}
              className="mt-8 max-w-[400px] text-[14px] font-light leading-[1.7] text-muted md:mt-11 md:max-w-[420px]"
            >
              {hero.intro}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 md:mt-9">
              <a
                href={hero.cta.href}
                className="inline-flex h-12 items-center bg-foreground px-6 text-[10px] font-normal uppercase tracking-[0.14em] text-cream transition-colors duration-300 ease-out hover:bg-olive"
              >
                {hero.cta.label}
              </a>
            </motion.div>
          </div>

          <motion.div variants={imageReveal} className="order-2">
            <motion.div
              ref={frameRef}
              style={{
                borderTopLeftRadius: radiusH,
                borderTopRightRadius: radiusV,
              }}
              className="hero-arch relative aspect-[256/345] w-full overflow-hidden bg-background-alt"
            >
              <motion.div
                style={{ scale: imageScale }}
                className="absolute inset-0"
              >
                <Image
                  src={hero.image.src}
                  alt={hero.image.alt}
                  fill
                  preload
                  fetchPriority="high"
                  draggable={false}
                  sizes="(min-width: 1440px) 445px, (min-width: 1024px) 40vw, (min-width: 768px) 39vw, calc(100vw - 2.5rem)"
                  className="select-none object-cover"
                />
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
