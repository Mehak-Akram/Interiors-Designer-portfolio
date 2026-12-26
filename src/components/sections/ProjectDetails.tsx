"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useInView,
  type Variants,
} from "framer-motion";
import {
  defaultProjectSlug,
  getProject,
  projects,
  type Project,
  type ProjectGalleryImage,
} from "@/data/projects";
import { selectProject, useSelectedProject } from "@/lib/project-selection";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const FALLBACK_WIDTH = 1120;
const PROGRESS_WIDTH = 24;

function padIndex(value: number) {
  return String(value).padStart(2, "0");
}

function projectTabId(slug: string) {
  return `project-tab-${slug}`;
}

/* -------------------------------------------------------------------------- */
/*                                  Gallery                                   */
/* -------------------------------------------------------------------------- */

type GalleryProps = {
  project: Project;
  active: boolean;
  reduce: boolean;
};

function Gallery({
  project,
  active,
  reduce,
}: GalleryProps) {
  const images = project.details.gallery;
  const count = images.length;

  const [index, setIndex] = useState(0);
  const [viewportWidth, setViewportWidth] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    swiping: boolean;
  } | null>(null);

  // Track the gallery width so slide frames and the fixed-height carousel can
  // keep the reference proportions at every breakpoint.
  useLayoutEffect(() => {
    const node = viewportRef.current;
    if (!node) return;

    const measure = () => setViewportWidth(node.getBoundingClientRect().width);
    measure();

    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const step = useCallback(
    (direction: number) => {
      setIndex((current) =>
        Math.max(0, Math.min(Math.max(0, count - 1), current + direction)),
      );
    },
    [count],
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      swiping: false,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    // Lock into a horizontal swipe only once the gesture is clearly sideways,
    // so vertical page scrolling keeps working on touch screens.
    if (
      !drag.swiping &&
      Math.abs(dx) > 10 &&
      Math.abs(dx) > Math.abs(dy) * 1.2
    ) {
      drag.swiping = true;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture can be unavailable on older browsers.
      }
    }
  };

  const finishSwipe = (
    event: ReactPointerEvent<HTMLDivElement>,
    cancelled: boolean,
  ) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (!drag.swiping || cancelled) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      step(dx < 0 ? 1 : -1);
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (count <= 1) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      setIndex(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setIndex(count - 1);
    }
  };

  if (count === 0) return null;

  /* ---- Frame geometry (measured from the reference recording) ---- */
  const layoutWidth = viewportWidth > 0 ? viewportWidth : FALLBACK_WIDTH;
  const gap = Math.max(12, Math.min(20, layoutWidth * 0.018));
  // Portrait slides are 4:5 and drive the tallest frame.
  const tallHeight = Math.max(320, Math.min(558, layoutWidth * 0.498));
  // Wide slides step down to a 16:9 frame (measured ratio 0.904 of the tall height).
  const wideHeight = tallHeight * 0.904;
  const wideSlideWidth = Math.min(layoutWidth, (wideHeight * 16) / 9);

  const slideWidth = (image: ProjectGalleryImage) =>
    image.aspect === "wide" ? wideSlideWidth : tallHeight * 0.8;

  const safeIndex = Math.min(index, count - 1);
  const activeImage = images[safeIndex];
  const frameHeight = activeImage.aspect === "wide" ? wideHeight : tallHeight;

  let offset = 0;
  for (let i = 0; i < safeIndex; i += 1) {
    offset += slideWidth(images[i]) + gap;
  }

  /* ---- Progress line ---- */
  const thumbWidth = count <= 1 ? 100 : PROGRESS_WIDTH;
  const thumbCentre = ((safeIndex + 1) / count) * 100;
  const thumbLeft =
    count <= 1
      ? 0
      : Math.max(0, Math.min(100 - thumbWidth, thumbCentre - thumbWidth / 2));

  const slideVariants: Variants = {
    hidden: { opacity: 0 },
    visible: (order: number) => ({
      opacity: 1,
      transition: {
        duration: reduce ? 0 : 0.7,
        ease: EASE,
        delay: reduce ? 0 : 0.16 + Math.min(order, 3) * 0.08,
      },
    }),
  };

  const isFirst = safeIndex === 0;
  const isLast = safeIndex === count - 1;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={`${project.title} image gallery`}
      onKeyDown={handleKeyDown}
    >
      {/* Carousel viewport */}
      <motion.div
        ref={viewportRef}
        id="project-gallery-viewport"
        tabIndex={0}
        aria-label="Project images. Use the left and right arrow keys to browse."
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => finishSwipe(event, false)}
        onPointerCancel={(event) => finishSwipe(event, true)}
        animate={{ height: frameHeight }}
        initial={false}
        transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
        style={{ height: frameHeight }}
        className="relative touch-pan-y overflow-hidden bg-background-alt/30 select-none"
      >
        <motion.ul
          animate={{ x: -offset }}
          initial={false}
          transition={{ duration: reduce ? 0 : 0.8, ease: EASE }}
          style={{ x: -offset, gap }}
          className="absolute top-0 left-0 flex h-full items-stretch will-change-transform"
        >
          {images.map((image, order) => (
            <motion.li
              key={image.src}
              custom={order}
              variants={slideVariants}
              initial="hidden"
              animate={active ? "visible" : "hidden"}
              style={{ width: slideWidth(image) }}
              className="relative h-full shrink-0 overflow-hidden bg-background-alt"
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                draggable={false}
                loading={order < 3 ? "eager" : "lazy"}
                sizes="(min-width: 1024px) 900px, (min-width: 768px) 520px, 320px"
                className="pointer-events-none object-cover select-none"
              />
            </motion.li>
          ))}
        </motion.ul>
      </motion.div>

      {/* Controls: counter, progress line, prev / next */}
      <div className="mt-4 flex items-center gap-3 md:mt-5 md:gap-5">
        <span
          aria-hidden="true"
          className="shrink-0 text-[10px] leading-none font-normal tracking-[0.12em] text-muted tabular-nums"
        >
          {`${padIndex(safeIndex + 1)} / ${padIndex(count)}`}
        </span>

        <div
          aria-hidden="true"
          className="relative h-px min-w-0 flex-1 bg-divider/45"
        >
          <motion.span
            animate={{ left: `${thumbLeft}%` }}
            initial={false}
            transition={{ duration: reduce ? 0 : 0.6, ease: EASE }}
            style={{ width: `${thumbWidth}%` }}
            className="absolute top-[-0.5px] h-[2px] bg-foreground"
          />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            aria-label="Previous image"
            aria-controls="project-gallery-viewport"
            disabled={isFirst}
            onClick={() => step(-1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors duration-300 ease-out hover:border-foreground hover:bg-foreground hover:text-cream disabled:cursor-not-allowed disabled:opacity-35 md:h-9 md:w-9"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.3}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[15px] w-[15px]"
            >
              <path d="M15.5 10h-11" />
              <path d="M9 4.5 3.5 10 9 15.5" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Next image"
            aria-controls="project-gallery-viewport"
            disabled={isLast}
            onClick={() => step(1)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-border text-foreground transition-colors duration-300 ease-out hover:border-foreground hover:bg-foreground hover:text-cream disabled:cursor-not-allowed disabled:opacity-35 md:h-9 md:w-9"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.3}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-[15px] w-[15px]"
            >
              <path d="M4.5 10h11" />
              <path d="M11 4.5 16.5 10 11 15.5" />
            </svg>
          </button>
        </div>
      </div>

      {/* Screen-reader announcement for slide changes */}
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {`Image ${safeIndex + 1} of ${count}: ${activeImage.alt}`}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Project Details                               */
/* -------------------------------------------------------------------------- */

export default function ProjectDetails() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const inView = useInView(sectionRef, { once: true, amount: 0.12 });
  const active = reduce || inView;

  const selectedSlug = useSelectedProject();
  const activeProject =
    getProject(selectedSlug ?? "") ??
    getProject(defaultProjectSlug) ??
    projects[0];

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const tabScrollerRef = useRef<HTMLDivElement | null>(null);

  // The full portfolio makes the tab strip overflow, so keep the selected
  // project's tab in view (for example after choosing a row from the list).
  useLayoutEffect(() => {
    const scroller = tabScrollerRef.current;
    const tab = tabRefs.current[activeProject.slug];
    if (!scroller || !tab) return;

    const scrollerRect = scroller.getBoundingClientRect();
    const tabRect = tab.getBoundingClientRect();
    const inset = 4;

    if (tabRect.left < scrollerRect.left + inset) {
      scroller.scrollLeft += tabRect.left - scrollerRect.left - inset;
    } else if (tabRect.right > scrollerRect.right - inset) {
      scroller.scrollLeft += tabRect.right - scrollerRect.right + inset;
    }
  }, [activeProject.slug]);

  const handleTabKeyDown = (
    event: ReactKeyboardEvent<HTMLButtonElement>,
    order: number,
  ) => {
    let nextOrder: number | null = null;
    if (event.key === "ArrowRight") {
      nextOrder = (order + 1) % projects.length;
    } else if (event.key === "ArrowLeft") {
      nextOrder = (order - 1 + projects.length) % projects.length;
    } else if (event.key === "Home") {
      nextOrder = 0;
    } else if (event.key === "End") {
      nextOrder = projects.length - 1;
    }

    if (nextOrder === null) return;
    event.preventDefault();
    const nextProject = projects[nextOrder];
    selectProject(nextProject.slug);
    requestAnimationFrame(() => tabRefs.current[nextProject.slug]?.focus());
  };

  /* ---- Restrained entrance: eyebrow → heading → tabs → gallery → story ---- */
  const introVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.09,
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

  const blockVariants: Variants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.75, ease: EASE },
    },
  };

  const galleryVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.9, ease: EASE },
    },
  };

  const { details } = activeProject;
  const metaId = `project-meta-${activeProject.slug}`;

  // Active tab styles: dark fill with cream text, as in the reference.
  // (Theme utilities are required here — arbitrary `bg-[color-foreground]`
  // compiles to the invalid `background-color: color-foreground`.)
  const activeTabClass =
    "inline-flex h-9 shrink-0 items-center justify-center border border-foreground bg-foreground px-3.5 text-[12px] leading-none tracking-[0.02em] text-cream md:px-4 md:text-[13px]";

  const inactiveTabClass =
    "inline-flex h-9 shrink-0 items-center justify-center border border-border bg-transparent px-3.5 text-[12px] leading-none tracking-[0.02em] text-foreground hover:border-foreground/60 hover:bg-foreground/[0.04] md:px-4 md:text-[13px]";

  return (
    <section
      ref={sectionRef}
      id="project"
      aria-labelledby="project-title"
      className="relative bg-background pt-[clamp(3rem,5.2vw,4.75rem)] pb-[clamp(4.5rem,7.1vw,6.5rem)]"
    >
      {/* Anchor kept from the Portfolio rows (Step 05) so they scroll here. */}
      <span
        id="project-details"
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 block h-px"
      />

      <div className="container-editorial">
        <motion.div
          variants={introVariants}
          initial="hidden"
          animate={active ? "visible" : "hidden"}
        >
          {/* Eyebrow */}
          <motion.p
            variants={eyebrowVariants}
            className="text-[9px] leading-[1.4] tracking-[0.12em] text-label uppercase md:text-[10px]"
          >
            PROJECT
          </motion.p>

          {/* Heading + metadata */}
          <motion.div variants={headingVariants}>
            <h2
              id="project-title"
              className="mt-3.5 font-serif text-[clamp(2.125rem,5.9vw,3rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-4"
            >
              {details.titleLead}{" "}
              <span className="type-accent italic text-olive">{details.titleAccent}</span>
            </h2>

            <div id={metaId} className="mt-4 md:mt-5">
              {details.meta.map((line) => (
                <p
                  key={line}
                  className="text-[9px] leading-[1.8] font-normal tracking-[0.11em] text-muted uppercase md:text-[10px] md:leading-[1.75]"
                >
                  {line}
                </p>
              ))}
            </div>
          </motion.div>

          {/* Project tabs */}
          <motion.div
            ref={tabScrollerRef}
            variants={blockVariants}
            className="-mx-1 -my-1.5 mt-4 overflow-x-auto px-1 py-1.5 [scrollbar-width:none] md:mt-5 [&::-webkit-scrollbar]:hidden"
          >
            <div
              role="tablist"
              aria-label="Projects"
              className="flex w-max items-center gap-1.5 md:gap-2"
            >
              {projects.map((project, order) => {
                const isActive = project.slug === activeProject.slug;
                const tabClass = isActive ? activeTabClass : inactiveTabClass;
                return (
                  <button
                    key={project.slug}
                    ref={(node) => {
                      tabRefs.current[project.slug] = node;
                    }}
                    type="button"
                    role="tab"
                    id={projectTabId(project.slug)}
                    aria-selected={isActive}
                    aria-controls="project-panel"
                    tabIndex={isActive ? 0 : -1}
                    onClick={() => selectProject(project.slug)}
                    onKeyDown={(event) => handleTabKeyDown(event, order)}
                    className={tabClass}
                  >
                    {project.title}
                  </button>
                );
              })}
            </div>
          </motion.div>

          {/* Panel: gallery + story */}
          <div
            id="project-panel"
            role="tabpanel"
            aria-labelledby={projectTabId(activeProject.slug)}
            tabIndex={-1}
            className="focus:outline-none"
          >
            <motion.div
              variants={galleryVariants}
              className="mt-[clamp(1.5rem,3.2vw,2.75rem)]"
            >
              <Gallery
                key={activeProject.slug}
                project={activeProject}
                active={active}
                reduce={reduce}
              />
            </motion.div>

            {/* The Task / The Solution */}
            <motion.div
              variants={blockVariants}
              className="mt-[clamp(3.5rem,7.2vw,6.5rem)]"
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeProject.slug}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{
                    opacity: 0,
                    y: -6,
                    transition: { duration: reduce ? 0 : 0.2, ease: "easeOut" },
                  }}
                  transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
                  className="grid grid-cols-1 gap-y-10 md:grid-cols-2 md:gap-x-[7%] md:gap-y-0"
                >
                  <div className="min-w-0">
                    <h3
                      className="font-serif text-[clamp(1.375rem,2.3vw,1.75rem)] leading-none font-normal text-olive italic"
                    >
                      The Task
                    </h3>
                    <p
                      className="mt-3.5 text-[13.5px] leading-[1.65] font-light text-muted md:mt-4 lg:text-[14px] lg:leading-[1.68]"
                    >
                      {details.task}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <h3
                      className="font-serif text-[clamp(1.375rem,2.3vw,1.75rem)] leading-none font-normal text-olive italic"
                    >
                      The Solution
                    </h3>
                    <p
                      className="mt-3.5 text-[13.5px] leading-[1.65] font-light text-muted md:mt-4 lg:text-[14px] lg:leading-[1.68]"
                    >
                      {details.solution}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>

          {/* CTA Button — left-aligned under The Task column, as in the reference */}
          <div className="mt-8 md:mt-12 lg:mt-16">
            <a
              href="#contact"
              className="inline-flex h-12 items-center border border-foreground px-6 text-[10px] leading-none font-normal tracking-[0.14em] text-foreground uppercase transition-colors duration-300 ease-out hover:bg-foreground hover:text-cream md:px-7"
            >
              DISCUSS A PROJECT
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}