"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { motion, useInView, type Variants } from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const faqItems = [
  {
    id: "01",
    question: "How much does an interior design project cost?",
    answer:
      "From $35/m² depending on the format. I name the exact sum after a short call and getting to know the property.",
  },
  {
    id: "02",
    question: "What is included in the design project?",
    answer:
      "The project can include space planning, furniture layouts, concept development, 3D visualisations or collages, working drawings and material specifications. The exact package depends on the format we choose together.",
  },
  {
    id: "03",
    question: "How long does the design process take?",
    answer:
      "It depends on the property's size and selected service. A full design project generally takes around 2.5–3.5 months. I'll provide a clearer timeline after reviewing your project.",
  },
  {
    id: "04",
    question: "Do you work with clients in other cities?",
    answer:
      "Yes. I can work with clients in other cities and manage the design process remotely using measurements, drawings, photographs and online meetings.",
  },
  {
    id: "05",
    question: "Can I order only a consultation?",
    answer:
      "Of course. A consultation lasts 1.5 hours and can take place online or on site. We'll discuss your space, layout, style and renovation questions.",
  },
  {
    id: "06",
    question: "Do you supervise the renovation?",
    answer:
      "Yes. Design supervision is available as a separate service or as part of a larger project. It includes site visits, checking work against drawings and helping resolve design-related questions.",
  },
  {
    id: "07",
    question: "Can you help with furniture and material selection?",
    answer:
      "Yes. I can prepare selections, coordinate purchases and help source furniture, lighting, finishes and decorative elements according to your project and budget.",
  },
  {
    id: "08",
    question: "What do you need from me to get started?",
    answer:
      "Initially, just a short description of your property, its location, approximate area and what you want to achieve. Existing plans, photographs and measurements are helpful but not essential for the first conversation.",
  },
  {
    id: "09",
    question: "How do we start working together?",
    answer:
      "Start by sending a request through the contact form. We'll arrange a free 20-minute introductory call, discuss your needs and decide which service and next steps make sense.",
  },
];

export default function FAQ() {
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.1 });
  const active = reduce || inView;

  // First question starts open, as in the reference design.
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleQuestionKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number | null = null;

    if (event.key === "ArrowDown") {
      next = (index + 1) % faqItems.length;
    } else if (event.key === "ArrowUp") {
      next = (index - 1 + faqItems.length) % faqItems.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = faqItems.length - 1;
    }

    if (next === null) return;

    event.preventDefault();
    buttonRefs.current[next]?.focus();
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
        staggerChildren: reduce ? 0 : 0.05,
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
      id="faq"
      aria-labelledby="faq-title"
      className="bg-background pt-[clamp(3rem,5.2vw,4.75rem)] pb-[clamp(4.5rem,7.1vw,6.5rem)] text-foreground"
    >
      <div className="container-editorial">
        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-x-16 lg:gap-y-0 xl:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] xl:gap-x-24">
          {/* Left column: eyebrow + heading (sticky on desktop), as in the reference */}
          <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
            <motion.div
              variants={headerVariants}
              initial="hidden"
              animate={active ? "visible" : "hidden"}
            >
              <p className="text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-label uppercase md:text-[10px]">
                Questions
              </p>

              <h2
                id="faq-title"
                className="mt-3.5 font-serif text-[clamp(2.125rem,5.9vw,3rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-4"
              >
                FAQ<span className="type-accent">s</span>
              </h2>
            </motion.div>
          </div>

          {/* Right column: accordion */}
          <motion.div
            variants={listVariants}
            initial="hidden"
            animate={active ? "visible" : "hidden"}
            className="min-w-0 border-t border-border"
          >
            {faqItems.map((item, index) => {
              const isOpen = openIndex === index;

              return (
                <motion.div
                  key={item.id}
                  variants={rowVariants}
                  className="border-b border-border"
                >
                  <h3 className="m-0 font-normal">
                    <button
                      ref={(node) => {
                        buttonRefs.current[index] = node;
                      }}
                      id={`faq-question-${item.id}`}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${item.id}`}
                      onClick={() => setOpenIndex(isOpen ? null : index)}
                      onKeyDown={(event) => handleQuestionKeyDown(event, index)}
                      className="group flex w-full items-start gap-4 px-0 py-5 text-left focus-visible:outline-offset-[-2px] md:gap-6 md:py-6"
                    >
                      <span
                        className={`flex-1 text-[clamp(1.25rem,1.7vw,1.5rem)] leading-[1.25] font-normal tracking-[-0.01em] transition-colors duration-300 ease-out ${
                          isOpen
                            ? "text-foreground"
                            : "text-foreground/85 group-hover:text-olive"
                        }`}
                      >
                        {item.question}
                      </span>

                      {/* Plus → minus indicator */}
                      <span
                        aria-hidden="true"
                        className="relative mt-1 flex h-4 w-4 shrink-0 items-center justify-center text-olive md:mt-[0.45rem]"
                      >
                        <span className="absolute h-px w-4 bg-current" />
                        <span
                          className={`absolute h-4 w-px bg-current transition-transform duration-300 ease-out ${
                            isOpen ? "scale-y-0 rotate-90" : "rotate-0 scale-y-100"
                          }`}
                        />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={`faq-answer-${item.id}`}
                    role="region"
                    aria-labelledby={`faq-question-${item.id}`}
                    inert={!isOpen}
                    className={`grid ${reduce ? "" : "transition-[grid-template-rows] duration-300 ease-out"} ${
                      isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-[56ch] pr-7 pb-6 text-[13px] leading-[1.7] text-muted md:pr-10 md:pb-7 md:text-[14px]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
