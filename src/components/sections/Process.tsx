"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  type Variants,
} from "framer-motion";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Desktop pinning (1280px and up): the filmstrip is held in place while
// vertical scrolling moves it sideways. One horizontal pixel costs PIN_FACTOR
// vertical pixels of scrolling, which keeps the six stages at a calm pace.
// Tablets (1024px, 820px, 768px), phones and reduced-motion users keep the
// native, touch-friendly horizontal strip.
const PIN_MEDIA = "(min-width: 1280px)";
const PIN_FACTOR = 1.15;

const stages = [
  {
    id: "01",
    title: "Introduction",
    duration: "20 MIN · FREE",
    description:
      "A conversation about your space, budget and timeline. You'll see whether we're a good fit.",
  },
  {
    id: "02",
    title: "Site Survey & Analysis",
    duration: "1–2 DAYS",
    description:
      "A site visit, measurements and photo documentation. For remote projects, I can work from your drawings and photographs.",
  },
  {
    id: "03",
    title: "Space Planning",
    duration: "2–3 WEEKS",
    description:
      "Two or three layout options for rooms and furniture. You choose the best one.",
  },
  {
    id: "04",
    title: "Concept & Visualisation",
    duration: "3–6 WEEKS",
    description:
      "Style, materials, collages or 3D visualisations for every room.",
  },
  {
    id: "05",
    title: "Working Drawings & Specifications",
    duration: "3–4 WEEKS",
    description:
      "A complete package for contractors and a materials schedule with a budget.",
  },
  {
    id: "06",
    title: "Design Supervision",
    duration: "UNTIL COMPLETION",
    description:
      "Site visits, compliance checks, adjustments and help with furnishing.",
  },
];

const STAGE_COUNT = stages.length;
const LAST_STAGE = STAGE_COUNT - 1;

const pad = (value: number) => String(value).padStart(2, "0");

const CARD_WIDTH =
  "flex w-[min(78vw,300px)] shrink-0 flex-col md:w-[300px] lg:w-[clamp(300px,23vw,380px)]";
const CARD_META =
  "text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-label uppercase md:text-[10px]";

export default function Process() {
  const reduce = usePrefersReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const ruleRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const inView = useInView(sectionRef, { once: true, amount: 0.12 });
  const active = reduce || inView;

  // The filmstrip is pinned on desktop only. Resolved in a layout effect (and
  // not during render) so the server and first client render stay identical.
  const [isDesktop, setIsDesktop] = useState(false);
  const pinned = isDesktop && !reduce;
  const [pinHeight, setPinHeight] = useState<number | null>(null);

  const [progress, setProgress] = useState(0);
  const [ruleFill, setRuleFill] = useState(0);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef({
    active: false,
    pointerId: 0,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });

  const currentStage = Math.min(
    STAGE_COUNT,
    Math.round(progress * LAST_STAGE) + 1,
  );

  // Vertical scroll progress through the pin wrapper (0 = filmstrip pinned at
  // the top of the viewport, 1 = last card reached and the section releases).
  const { scrollYProgress } = useScroll({
    target: pinRef,
    offset: ["start start", "end end"],
  });

  useLayoutEffect(() => {
    const query = window.matchMedia(PIN_MEDIA);
    const update = () => setIsDesktop(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  // Height of the pin wrapper = one viewport + the vertical distance needed to
  // travel the full horizontal overflow of the filmstrip.
  useLayoutEffect(() => {
    if (!pinned) {
      setPinHeight(null);
      return;
    }
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = Math.max(0, track.scrollWidth - track.clientWidth);
      setPinHeight(window.innerHeight + Math.round(max * PIN_FACTOR));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("resize", schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    document.fonts?.ready.then(schedule).catch(() => {});

    return () => {
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pinned]);

  const applyPinScroll = useCallback((value: number) => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    if (max <= 0) return;
    track.scrollLeft = Math.min(1, Math.max(0, value)) * max;
  }, []);

  // Vertical scrolling drives the horizontal position while pinned.
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (!pinned) return;
    applyPinScroll(value);
  });

  // When pinning starts (or the pin height changes after a resize), align the
  // filmstrip with the current vertical scroll position.
  useEffect(() => {
    if (!pinned || pinHeight === null) return;
    applyPinScroll(scrollYProgress.get());
  }, [applyPinScroll, pinned, pinHeight, scrollYProgress]);

  // Keep the counter, progress line and top rule in sync with the horizontal
  // position (works for both the pinned mode and the native strip).
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    const measure = () => {
      frame = 0;
      const max = track.scrollWidth - track.clientWidth;
      const next = max > 0 ? Math.min(1, Math.max(0, track.scrollLeft / max)) : 0;
      setProgress(next);

      // The top rule darkens from the rule start up to the next stage column
      // (the current stage's full column, as in the reference).
      const rule = ruleRef.current;
      const cards = track.querySelectorAll<HTMLElement>("[data-stage-card]");
      if (rule && cards.length > 0) {
        const index = Math.min(
          cards.length - 1,
          Math.round(next * (cards.length - 1)),
        );
        const ruleRect = rule.getBoundingClientRect();
        const nextCard = cards[index + 1];
        const edge = nextCard
          ? nextCard.getBoundingClientRect().left
          : cards[index].getBoundingClientRect().right;
        const width = Math.max(1, ruleRect.width);
        setRuleFill(
          Math.min(100, Math.max(0, ((edge - ruleRect.left) / width) * 100)),
        );
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    measure();
    track.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const observer = new ResizeObserver(onScroll);
    observer.observe(track);

    return () => {
      track.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [pinned]);

  const scrollByStage = (direction: 1 | -1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = (track.scrollWidth - track.clientWidth) / LAST_STAGE;
    track.scrollBy({
      left: direction * step,
      behavior: reduce ? "auto" : "smooth",
    });
  };

  const scrollToPinProgress = useCallback(
    (target: number) => {
      const pin = pinRef.current;
      if (!pin) return;
      const top = pin.getBoundingClientRect().top + window.scrollY;
      const range = Math.max(0, pin.offsetHeight - window.innerHeight);
      window.scrollTo({
        top: top + Math.min(1, Math.max(0, target)) * range,
        behavior: reduce ? "auto" : "smooth",
      });
    },
    [reduce],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    if (!track) return;

    // While pinned, the arrow keys move the page through the pin range so the
    // filmstrip advances one stage per press.
    if (pinned) {
      const step = 1 / LAST_STAGE;
      const current = scrollYProgress.get();
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToPinProgress(current + step);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToPinProgress(current - step);
      } else if (event.key === "Home") {
        event.preventDefault();
        scrollToPinProgress(0);
      } else if (event.key === "End") {
        event.preventDefault();
        scrollToPinProgress(1);
      }
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      scrollByStage(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      scrollByStage(-1);
    } else if (event.key === "Home") {
      event.preventDefault();
      track.scrollTo({ left: 0, behavior: reduce ? "auto" : "smooth" });
    } else if (event.key === "End") {
      event.preventDefault();
      track.scrollTo({
        left: track.scrollWidth - track.clientWidth,
        behavior: reduce ? "auto" : "smooth",
      });
    }
  };

  // Mouse drag-to-scroll for the native strip (touch and trackpads use native
  // horizontal scrolling). Pinned mode follows the vertical page scroll.
  const handlePointerDown = (event: PointerEvent<HTMLUListElement>) => {
    if (pinned) return;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    const track = trackRef.current;
    if (!track) return;

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: track.scrollLeft,
      moved: false,
    };
    track.setPointerCapture(event.pointerId);
    setDragging(true);
  };

  const handlePointerMove = (event: PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!track || !drag.active || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    if (Math.abs(deltaX) > 3) drag.moved = true;
    if (drag.moved) track.scrollLeft = drag.startScrollLeft - deltaX;
  };

  const endDrag = (event: PointerEvent<HTMLUListElement>) => {
    const track = trackRef.current;
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    drag.active = false;
    if (track?.hasPointerCapture(event.pointerId)) {
      track.releasePointerCapture(event.pointerId);
    }
    setDragging(false);
  };

  const headerVariants: Variants = {
    hidden: { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.7, ease: EASE },
    },
  };

  const railVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.07,
        delayChildren: reduce ? 0 : 0.1,
      },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.6, ease: EASE },
    },
  };

  const footerVariants: Variants = {
    hidden: { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduce ? 0 : 0.6,
        delay: reduce ? 0 : 0.25,
        ease: EASE,
      },
    },
  };

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="process-title"
      className="overflow-x-clip bg-background-alt pt-[clamp(3rem,5.2vw,4.75rem)] pb-[clamp(4.5rem,7.1vw,6.5rem)] text-foreground"
    >
      <div
        ref={pinRef}
        className={pinned ? "relative" : undefined}
        data-pinned={pinned ? "true" : "false"}
        style={pinned && pinHeight !== null ? { height: pinHeight } : undefined}
      >
        <div
          className={
            pinned
              ? "sticky top-0 flex h-screen flex-col justify-start overflow-x-clip pt-[clamp(4.5rem,15.8vh,8.75rem)]"
              : undefined
          }
        >
          {/* Header */}
          <div className="container-editorial">
            <motion.div
              variants={headerVariants}
              initial="hidden"
              animate={active ? "visible" : "hidden"}
            >
              <p className="text-[9px] leading-[1.4] font-normal tracking-[0.12em] text-label uppercase md:text-[10px]">
                How I Work
              </p>

              <h2
                id="process-title"
                className="mt-3.5 max-w-[20ch] text-balance font-serif text-[clamp(2.125rem,5.9vw,3rem)] leading-[1.02] font-normal tracking-[-0.01em] text-foreground md:mt-4 md:max-w-none"
              >
                From the First Conversation to a{" "}
                <span className="type-accent">Finished Space</span>
              </h2>
            </motion.div>
          </div>

          <p id="process-track-help" className="sr-only">
            Scroll horizontally, drag, or use the Left and Right arrow keys to
            move through the six stages. On a desktop, scrolling the page down
            moves the stages sideways.
          </p>

          {/* Horizontal filmstrip */}
          <div className="mt-10 md:mt-14 lg:mt-20 xl:mt-[7.5rem]">
            <div
              ref={ruleRef}
              aria-hidden="true"
              className="process-rule relative"
            >
              <span
                className="absolute -top-px left-0 h-px bg-divider motion-safe:transition-[width] motion-safe:duration-500 motion-safe:ease-out"
                style={{ width: `${ruleFill}%` }}
              />
            </div>

            <motion.ul
              ref={trackRef}
              variants={railVariants}
              initial="hidden"
              animate={active ? "visible" : "hidden"}
              tabIndex={0}
              aria-label="Process stages"
              aria-describedby="process-track-help"
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              onLostPointerCapture={endDrag}
              className={`process-track flex gap-5 pb-14 select-none md:gap-8 md:pb-16 xl:gap-11 xl:pb-[6.5rem] ${
                pinned
                  ? "xl:cursor-default xl:overflow-x-hidden"
                  : dragging
                    ? "cursor-grabbing"
                    : "cursor-grab"
              }`}
            >
              {stages.map((stage) => (
                <motion.li
                  key={stage.id}
                  data-stage-card
                  variants={cardVariants}
                  className={CARD_WIDTH}
                >
                  <div className="flex items-baseline justify-between gap-4 xl:pt-[1.125rem]">
                    <span className={`${CARD_META} tabular-nums`}>
                      {stage.id}
                    </span>
                    <span className={`${CARD_META} text-right`}>
                      {stage.duration}
                    </span>
                  </div>

                  <h3 className="mt-6 font-serif text-[clamp(1.5rem,2.1vw,1.875rem)] leading-[1.12] font-normal tracking-[-0.01em] text-foreground md:mt-7 xl:mt-[3.125rem]">
                    {stage.title}
                  </h3>

                  <p className="mt-3.5 text-[13px] leading-[1.65] font-light text-muted md:mt-4">
                    {stage.description}
                  </p>
                </motion.li>
              ))}
            </motion.ul>

            {/* Counter + progress line */}
            <div className="container-editorial process-footer">
              <motion.div
                variants={footerVariants}
                initial="hidden"
                animate={active ? "visible" : "hidden"}
                className="flex items-center gap-4 md:gap-5"
              >
                <span
                  aria-hidden="true"
                  className="process-counter shrink-0 text-[9px] leading-none font-normal tracking-[0.14em] text-label uppercase tabular-nums transition-colors duration-300 md:text-[10px]"
                >
                  {pad(currentStage)} / {pad(STAGE_COUNT)}
                </span>

                <div
                  aria-hidden="true"
                  className="process-progress relative h-px flex-1 overflow-hidden bg-border"
                >
                  <span
                    className="absolute inset-y-0 left-0 bg-olive"
                    style={{ width: `${progress * 100}%` }}
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
