"use client";

import { useRef, useState } from "react";
import { motion, useInView, type Variants } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";
import {
  ADVICE_SERVICE,
  pricingStageServices,
} from "@/lib/contact-options";
import { selectContactService } from "@/lib/contact-service";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const AREA_MIN = 38;
const AREA_MAX = 240;
const DEFAULT_AREA = 92;
const THUMB_RADIUS = 9; // half of the 18px slider thumb, used to align the track fill

type PriceType = "flat" | "persqm" | "monthly" | "percent";

type Stage = {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  price: number;
  priceType: PriceType;
  duration: string;
  cta: string;
  popular?: boolean;
};

const stages: Stage[] = [
  {
    id: "01",
    title: "Consultation",
    subtitle: "Questions but no clear plan yet",
    description:
      "1.5 hours online or on site; recommendations on style, layout and renovation.",
    price: 90,
    priceType: "flat",
    duration: "1 day",
    cta: "Book",
  },
  {
    id: "02",
    title: "Design Project with Collages",
    subtitle: "Residential or commercial space, optimal budget",
    description:
      "2–3 layout options, working drawings, room-by-room collages, materials schedule.",
    price: 35,
    priceType: "persqm",
    duration: "2.5 months",
    cta: "Calculate",
  },
  {
    id: "03",
    title: "Design Project with Visualisations",
    subtitle: "You want to see the result before renovating",
    description: "Everything above + 3D visualisations of every room.",
    price: 50,
    priceType: "persqm",
    duration: "3.5 months",
    cta: "Calculate",
    popular: true,
  },
  {
    id: "04",
    title: "Design Supervision",
    subtitle: "Renovation already under way",
    description:
      "Site visits, compliance checks, drawing adjustments.",
    price: 450,
    priceType: "monthly",
    duration: "from 4 months",
    cta: "Discuss",
  },
  {
    id: "05",
    title: "Furnishing & Procurement",
    subtitle: "You'd rather not source furniture and materials yourself",
    description:
      "Budgeting, selection, purchasing, coordination with contractors.",
    price: 0.1,
    priceType: "percent",
    duration: "as needed",
    cta: "Learn More",
  },
];

function getPrice(stage: Stage, area: number): { amount: string; note: string } {
  switch (stage.priceType) {
    case "persqm": {
      const total = stage.price * area;
      return {
        amount: `$${total.toLocaleString("en-US")}`,
        note: `$${stage.price}/m² · ${stage.duration}`,
      };
    }
    case "monthly":
      return {
        amount: `$${stage.price.toLocaleString("en-US")}`,
        note: `per month · ${stage.duration}`,
      };
    case "percent":
      return {
        amount: `${Math.round(stage.price * 100)}%`,
        note: `of purchases · ${stage.duration}`,
      };
    case "flat":
    default:
      return {
        amount: `$${stage.price.toLocaleString("en-US")}`,
        note: `flat fee · ${stage.duration}`,
      };
  }
}

export default function Pricing() {
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.08 });
  const active = reduce || inView;

  const [area, setArea] = useState(DEFAULT_AREA);

  // Percentage along the slider, plus an offset so the olive fill ends at the
  // centre of the thumb (the thumb centre travels between 9px and width - 9px).
  const progress = ((area - AREA_MIN) / (AREA_MAX - AREA_MIN)) * 100;
  const fillOffset = THUMB_RADIUS - (progress / 100) * (THUMB_RADIUS * 2);
  const fillWidth = `calc(${progress}% + ${fillOffset.toFixed(2)}px)`;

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
        staggerChildren: reduce ? 0 : 0.06,
        delayChildren: reduce ? 0 : 0.1,
      },
    },
  };

  const rowVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.5, ease: EASE },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="pricing"
      aria-labelledby="pricing-title"
      className="bg-background pt-[clamp(3rem,5.2vw,4.75rem)] text-foreground"
    >
      <div className="container-editorial">
        {/* Section header */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
        >
          <p className="text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-label uppercase md:text-[10px]">
            Pricing
          </p>

          <h2
            id="pricing-title"
            className="mt-3.5 text-balance font-serif text-[clamp(2.125rem,5.9vw,3rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-4"
          >
            An Investment in Your <span className="type-accent">Future Space</span>
          </h2>

          <p className="mt-4 max-w-[56ch] text-[13px] leading-relaxed text-muted md:mt-5 md:text-[14px]">
            Clear formats, transparent pricing and a solution for every stage of your project.
          </p>
        </motion.div>

        {/* Area selector */}
        <motion.div
          variants={headerVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
          className="mt-10 grid grid-cols-1 gap-y-6 md:mt-12 md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] md:items-center md:gap-x-10 lg:mt-14 lg:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] lg:gap-x-16"
        >
          <div>
            <p
              id="area-label"
              className="text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-label uppercase md:text-[10px]"
            >
              Your property area
            </p>

            <output
              htmlFor="area-slider"
              className="mt-2.5 flex items-baseline gap-1.5 md:mt-3"
            >
              <span className="font-serif text-[clamp(2.25rem,3.4vw,2.875rem)] leading-none font-normal tracking-[-0.01em] text-foreground tabular-nums">
                {area}
              </span>
              <span className="font-sans text-[13px] leading-none font-normal text-muted">
                m²
              </span>
            </output>
          </div>

          <div className="min-w-0">
            <div className="relative">
              {/* Rail */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border"
              />
              {/* Olive fill up to the thumb */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-0 h-px -translate-y-1/2 bg-olive"
                style={{ width: fillWidth }}
              />

              <input
                id="area-slider"
                type="range"
                min={AREA_MIN}
                max={AREA_MAX}
                step={1}
                value={area}
                onChange={(event) => setArea(Number(event.target.value))}
                aria-labelledby="area-label"
                aria-valuetext={`${area} square metres`}
                className="area-slider relative z-10 block w-full"
              />
            </div>

            <div
              aria-hidden="true"
              className="mt-2 flex items-baseline justify-between gap-4 text-[9px] leading-[1.4] font-normal tracking-[0.14em] text-label uppercase md:text-[10px]"
            >
              <span>{AREA_MIN} m² · Studio</span>
              <span>{AREA_MAX} m² · House</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Services list */}
      <div className="container-editorial">
        <motion.ul
          variants={listVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
          className="mt-10 md:mt-12"
        >
          {stages.map((stage) => {
            const { amount, note } = getPrice(stage, area);

            return (
              <motion.li
                key={stage.id}
                variants={rowVariants}
                className="grid grid-cols-1 gap-x-8 gap-y-4 border-b border-border py-7 md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] md:gap-y-6 md:py-8 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1.15fr)_minmax(8.5rem,0.7fr)_auto] xl:items-center xl:gap-y-0 xl:py-9"
              >
                {/* Service name */}
                <div className="min-w-0 md:col-start-1 md:row-start-1">
                  <h3 className="text-balance font-serif text-[clamp(1.375rem,2vw,1.75rem)] leading-[1.15] font-normal tracking-[-0.01em] text-foreground">
                    {stage.title}
                  </h3>

                  <p className="mt-2 max-w-[30ch] text-[12px] leading-[1.6] font-normal text-muted">
                    {stage.subtitle}
                  </p>

                  {stage.popular && (
                    <span className="mt-3 inline-flex items-center bg-olive px-2.5 py-1.5 text-[9px] leading-none font-normal tracking-[0.14em] text-cream uppercase">
                      Most Popular
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-[13px] leading-[1.65] font-light text-muted md:col-start-2 md:row-start-1">
                  {stage.description}
                </p>

                {/* Price */}
                <div className="md:col-start-1 md:row-start-2 md:self-end xl:col-start-3 xl:row-start-1 xl:justify-self-end xl:self-center xl:text-right">
                  <p className="font-serif text-[clamp(1.5rem,2.2vw,1.875rem)] leading-none font-normal tracking-[-0.01em] text-foreground tabular-nums">
                    {amount}
                  </p>
                  <p className="mt-2.5 text-[9px] leading-[1.6] font-normal tracking-[0.13em] text-label uppercase md:text-[10px]">
                    {note}
                  </p>
                </div>

                {/* Action */}
                <div className="md:col-start-2 md:row-start-2 md:self-end xl:col-start-4 xl:row-start-1 xl:justify-self-end xl:self-center">
                  <a
                    href="#contact"
                    onClick={() =>
                      selectContactService(pricingStageServices[stage.id] ?? null)
                    }
                    aria-label={`${stage.cta} — ${stage.title}`}
                    className="inline-flex items-center border-b border-foreground/50 pb-1 text-[10px] leading-none font-normal tracking-[0.15em] text-foreground uppercase transition-colors duration-300 ease-out hover:border-olive hover:text-olive focus-visible:outline-offset-4"
                  >
                    {stage.cta}
                  </a>
                </div>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>

      {/* Bottom note and CTA */}
      <div className="container-editorial">
        <motion.div
          variants={headerVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
          className="flex flex-col gap-6 pt-8 pb-[clamp(4.5rem,7.1vw,6.5rem)] sm:flex-row sm:items-center sm:justify-between md:pt-10"
        >
          <p className="max-w-lg text-[13px] leading-relaxed text-muted">
            Not sure which to choose? Send a request and I&rsquo;ll recommend the right format.
          </p>

          <a
            href="#contact"
            onClick={() => selectContactService(ADVICE_SERVICE)}
            className="inline-flex h-12 shrink-0 items-center justify-center self-start bg-foreground px-8 text-[10px] leading-none font-normal tracking-[0.15em] text-cream uppercase transition-colors duration-300 ease-out hover:bg-olive sm:self-auto"
          >
            Send a Request
          </a>
        </motion.div>
      </div>
    </section>
  );
}
