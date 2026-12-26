"use client";

import {
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useInView,
  type Variants,
} from "framer-motion";
import {
  getProjectsByFilter,
  portfolioFilters,
  type PortfolioFilter,
} from "@/data/projects";
import { selectProject } from "@/lib/project-selection";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Vertical anchor of the floating preview for the first three rows, measured
// from the reference recording as a share of a three-row list. Longer lists
// keep those anchors and let the preview follow the hovered row.
const PREVIEW_TOP = [0.15, 0.115, 0.31] as const;
const PREVIEW_WIDTH_SHARE = 0.258;
const PREVIEW_RATIO = 318 / 256;

const metaClass =
  "text-[9px] font-normal leading-[1.4] tracking-[0.1em] whitespace-nowrap text-label uppercase lg:text-[10px]";

// Category tabs reuse the same control styling as the Project Details tabs so
// the filtering control belongs to the existing editorial design.
const activeTabClass =
  "inline-flex h-9 shrink-0 items-center justify-center border border-foreground bg-foreground px-3.5 text-[12px] leading-none tracking-[0.02em] text-cream transition-colors duration-300 ease-out md:px-4 md:text-[13px]";
const inactiveTabClass =
  "inline-flex h-9 shrink-0 items-center justify-center border border-border bg-transparent px-3.5 text-[12px] leading-none tracking-[0.02em] text-foreground transition-colors duration-300 ease-out hover:border-foreground/60 hover:bg-foreground/[0.04] md:px-4 md:text-[13px]";

export default function Portfolio() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const inView = useInView(sectionRef, { once: true, amount: 0.2 });
  const active = reduce || inView;

  const listRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [previewTop, setPreviewTop] = useState(0);
  const [activeFilter, setActiveFilter] = useState<PortfolioFilter>("all");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const visibleProjects = getProjectsByFilter(activeFilter);
  const activeFilterOption =
    portfolioFilters.find((filter) => filter.id === activeFilter) ??
    portfolioFilters[0];

  const previewTopForRow = (anchor: HTMLElement, index: number) => {
    const list = listRef.current;
    if (!list) return 0;

    const listRect = list.getBoundingClientRect();
    const rowRect = anchor.getBoundingClientRect();
    const rowHeight = rowRect.height;

    if (index < PREVIEW_TOP.length) {
      return PREVIEW_TOP[index] * rowHeight * 3;
    }

    const previewHeight = listRect.width * PREVIEW_WIDTH_SHARE * PREVIEW_RATIO;
    const rowTop = rowRect.top - listRect.top;
    const centered = rowTop + rowHeight / 2 - previewHeight / 2;
    const maxTop = Math.max(0, listRect.height - previewHeight);
    return Math.max(0, Math.min(centered, maxTop));
  };

  const selectFilter = (filter: PortfolioFilter) => {
    setActiveFilter(filter);
    setHovered(null);
  };

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    order: number,
  ) => {
    let nextOrder: number | null = null;
    if (event.key === "ArrowRight") {
      nextOrder = (order + 1) % portfolioFilters.length;
    } else if (event.key === "ArrowLeft") {
      nextOrder = (order - 1 + portfolioFilters.length) % portfolioFilters.length;
    } else if (event.key === "Home") {
      nextOrder = 0;
    } else if (event.key === "End") {
      nextOrder = portfolioFilters.length - 1;
    }

    if (nextOrder === null) return;
    event.preventDefault();
    selectFilter(portfolioFilters[nextOrder].id);
    tabRefs.current[nextOrder]?.focus();
  };

  // Entrance: eyebrow → heading, then the list cascades row by row with each
  // divider drawing itself in from the left.
  const introVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.1,
        delayChildren: reduce ? 0 : 0.04,
      },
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

  const listVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.11,
        delayChildren: reduce ? 0 : 0.1,
      },
    },
  };

  // Re-used for each category panel so filtered rows cascade in with the same
  // stagger as the initial entrance.
  const categoryListVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.11,
        delayChildren: reduce ? 0 : 0.1,
      },
    },
  };

  const rowItemVariants: Variants = {
    hidden: {},
    visible: {
      transition: { staggerChildren: reduce ? 0 : 0.11 },
    },
  };

  const rowVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.7, ease: EASE },
    },
  };

  const dividerVariants: Variants = {
    hidden: { scaleX: 0 },
    visible: {
      scaleX: 1,
      transition: { duration: reduce ? 0 : 0.9, ease: EASE },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="portfolio"
      aria-labelledby="portfolio-title"
      className="bg-background pt-[clamp(3rem,5.2vw,4.75rem)] pb-[clamp(4.5rem,7.1vw,6.5rem)]"
    >
      <div className="container-editorial">
        {/* Heading */}
        <motion.div
          variants={introVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
        >
          <motion.p
            variants={eyebrowVariants}
            className="text-[9px] leading-[1.4] tracking-[0.12em] text-label uppercase md:text-[10px]"
          >
            Portfolio
          </motion.p>

          <motion.h2
            id="portfolio-title"
            variants={headingVariants}
            className="mt-4 font-serif text-[clamp(1.875rem,9.8vw,2.5rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-5 md:text-[clamp(2.5rem,5.8vw,3.125rem)]"
          >
            Selected <span className="type-accent">Projects</span>
          </motion.h2>

          {/* Category navigation */}
          <motion.div variants={headingVariants} className="mt-8 md:mt-9">
            <div
              role="tablist"
              aria-label="Portfolio categories"
              className="flex flex-wrap items-center gap-1.5 md:gap-2"
            >
              {portfolioFilters.map((filter, order) => {
                const isActive = filter.id === activeFilter;
                return (
                  <button
                    key={filter.id}
                    ref={(node) => {
                      tabRefs.current[order] = node;
                    }}
                    id={`portfolio-tab-${filter.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-controls="portfolio-projects-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectFilter(filter.id)}
                    onKeyDown={(event) => handleTabKeyDown(event, order)}
                    className={isActive ? activeTabClass : inactiveTabClass}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            <p
              aria-live="polite"
              className="mt-4 max-w-[56ch] text-[13px] leading-[1.65] font-light text-muted md:mt-5 md:text-[14px]"
            >
              {activeFilterOption.description}
            </p>
          </motion.div>
        </motion.div>

        {/* Projects list + floating preview */}
          <motion.div
            ref={listRef}
            variants={listVariants}
            initial="hidden"
            animate={active ? "visible" : "hidden"}
            onPointerLeave={() => setHovered(null)}
            className="relative mt-7 md:mt-8 lg:mt-9"
          >
            {/* Top rule */}
            <motion.span
              aria-hidden="true"
              variants={dividerVariants}
              className="absolute inset-x-0 top-0 h-px origin-left bg-divider"
            />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeFilter}
                id="portfolio-projects-panel"
                role="tabpanel"
                aria-labelledby={`portfolio-tab-${activeFilter}`}
                tabIndex={-1}
                variants={categoryListVariants}
                initial={reduce ? false : "hidden"}
                animate={active ? "visible" : "hidden"}
                exit={
                  reduce
                    ? undefined
                    : {
                        opacity: 0,
                        transition: { duration: 0.18, ease: "easeOut" },
                      }
                }
                className="focus:outline-none"
              >
                {visibleProjects.length > 0 ? (
                  <ul>
                    {visibleProjects.map((project, index) => (
                      <motion.li
                        key={project.slug}
                        variants={rowItemVariants}
                        className="relative"
                      >
                        <motion.a
                          href={project.href}
                          variants={rowVariants}
                          onClick={() => selectProject(project.slug)}
                          onPointerEnter={(event) => {
                            // Only a real mouse hovering shows the floating preview;
                            // touch taps keep the list clean.
                            if (event.pointerType === "mouse") {
                              setHovered(index);
                              setPreviewTop(previewTopForRow(event.currentTarget, index));
                            }
                          }}
                          className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 py-7 md:grid-cols-[minmax(0,1fr)_7.5rem_5.25rem_4rem_2.25rem] md:gap-x-0 md:py-[clamp(1.375rem,2.85vw,2.5rem)] lg:grid-cols-[minmax(0,1fr)_12.5%_8.2%_6.5%_3.2%]"
                        >
                          {/* Title + subtitle */}
                          <div className="col-start-1 row-start-1 min-w-0 md:col-start-auto md:row-start-auto">
                            <h3 className="font-serif text-[1.75rem] leading-[1.08] font-normal tracking-[-0.01em] text-foreground md:text-[clamp(1.6875rem,3.6vw,1.9375rem)]">
                              {project.title}
                            </h3>
                            <p className="mt-[0.3rem] text-[9px] leading-[1.4] font-normal tracking-[0.1em] text-label uppercase">
                              {project.subtitle}
                            </p>
                          </div>

                          {/* Metadata: inline row on mobile, own columns from md up */}
                          <span className="col-start-1 row-start-2 mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 md:contents">
                            <span className={metaClass}>{project.location}</span>
                            <span className={metaClass}>{project.area}</span>
                            <span className={metaClass}>{project.year}</span>
                          </span>

                          {/* Decorative arrow affordance (the whole row is the link) */}
                          <span
                            aria-hidden="true"
                            className="col-start-2 row-span-2 row-start-1 inline-flex h-8 w-8 shrink-0 items-center justify-center justify-self-end rounded-full border border-border text-foreground transition-colors duration-300 ease-out group-hover:border-olive group-hover:bg-olive group-hover:text-cream group-focus-visible:border-olive group-focus-visible:bg-olive group-focus-visible:text-cream md:col-start-auto md:row-span-1 md:row-start-auto md:h-[clamp(1.75rem,2.5vw,2.25rem)] md:w-[clamp(1.75rem,2.5vw,2.25rem)]"
                          >
                            <svg
                              aria-hidden="true"
                              focusable="false"
                              viewBox="0 0 20 20"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth={1.3}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-[18px] w-[18px] transition-[rotate,color] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-rotate-45 group-focus-visible:-rotate-45 md:h-[clamp(0.9375rem,1.35vw,1.1875rem)] md:w-[clamp(0.9375rem,1.35vw,1.1875rem)]"
                            >
                              <path d="M2.5 10h15" />
                              <path d="M11 3.5 17.5 10 11 16.5" />
                            </svg>
                          </span>
                        </motion.a>

                        {/* Row divider */}
                        <motion.span
                          aria-hidden="true"
                          variants={dividerVariants}
                          className="absolute inset-x-0 bottom-0 h-px origin-left bg-border"
                        />
                      </motion.li>
                    ))}
                  </ul>
                ) : (
                  <motion.div
                    variants={rowVariants}
                    className="border-b border-border py-10 md:py-14"
                  >
                    <p className="font-serif text-[clamp(1.5rem,2.4vw,1.875rem)] leading-[1.12] font-normal tracking-[-0.01em] text-foreground">
                      No projects in {activeFilterOption.label} yet
                    </p>
                    <p className="mt-3 max-w-[46ch] text-[13px] leading-[1.65] font-light text-muted md:text-[14px]">
                      Projects in this category will be added here as they
                      become available.
                    </p>
                  </motion.div>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Floating arch preview (desktop fine-pointer devices only) */}
            <AnimatePresence>
              {hovered !== null && visibleProjects[hovered] && (
                <motion.div
                  key="portfolio-preview"
                  aria-hidden="true"
                  initial={{
                    opacity: 0,
                    scale: reduce ? 1 : 0.93,
                    top: previewTop,
                  }}
                  animate={{ opacity: 1, scale: 1, top: previewTop }}
                  exit={{
                    opacity: 0,
                    scale: reduce ? 1 : 0.96,
                    transition: { duration: reduce ? 0 : 0.3, ease: "easeOut" },
                  }}
                  transition={{
                    opacity: { duration: reduce ? 0 : 0.45, ease: EASE },
                    scale: { duration: reduce ? 0 : 0.6, ease: EASE },
                    top: { duration: reduce ? 0 : 0.65, ease: EASE },
                  }}
                  className="pointer-events-none absolute left-[69%] z-20 hidden aspect-[256/318] w-[25.8%] overflow-hidden rounded-t-[999px] bg-background-alt lg:block"
                >
                  {visibleProjects.map((project, index) => (
                    <motion.div
                      key={project.slug}
                      initial={false}
                      animate={{ opacity: hovered === index ? 1 : 0 }}
                      transition={{
                        duration: reduce ? 0 : 0.45,
                        ease: "easeInOut",
                      }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={project.preview.src}
                        alt=""
                        fill
                        loading="eager"
                        draggable={false}
                        sizes="(min-width: 1440px) 300px, 26vw"
                        className="select-none object-cover"
                      />
                    </motion.div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
      </div>
    </section>
  );
}
