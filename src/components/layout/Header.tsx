"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { Menu, X } from "lucide-react";
import { navItems, site } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function Header() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const reduceMotion = usePrefersReducedMotion();

  // Scroll progress indicator along the bottom edge of the sticky header.
  const { scrollYProgress } = useScroll();
  // A tight rest threshold keeps the bar fully hidden at scroll top; with a
  // looser one the spring settles a fraction of a percent short and leaves a
  // few-pixel olive tick at the left edge of the header border.
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.00005,
    restSpeed: 0.0001,
  });
  const progress = reduceMotion ? scrollYProgress : smoothProgress;

  // Close the mobile menu on Escape.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  // Close the mobile menu when clicking outside the header.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Close the mobile menu when the viewport switches to the desktop layout.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 768px)");
    const onChange = () => {
      if (query.matches) setOpen(false);
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-border bg-background/85 backdrop-blur-[6px]"
    >
      <div className="container-editorial">
        <div className="grid h-16 grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr] lg:h-[72px]">
          <a
            href="#top"
            aria-label={`${site.name} — back to top`}
            className="inline-flex min-h-6 items-center gap-[0.22em] justify-self-start whitespace-nowrap font-serif text-[20px] leading-none tracking-[-0.005em] text-foreground lg:text-[22px]"
          >
            Khoon Nay Chi <span className="italic text-olive">Sint</span>
          </a>

          <nav aria-label="Primary" className="hidden md:block">
            <ul className="flex items-center gap-x-4 lg:gap-x-9">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="text-[10px] font-normal uppercase tracking-[0.13em] text-muted transition-colors duration-300 ease-out hover:text-foreground"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <a
            href={site.cta.href}
            className="hidden h-9 items-center justify-self-end bg-foreground px-3.5 text-[10px] font-normal uppercase leading-none tracking-[0.13em] text-cream transition-colors duration-300 ease-out hover:bg-olive md:inline-flex lg:px-4"
          >
            {site.cta.label}
          </a>

          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="-mr-2 inline-flex h-10 w-10 items-center justify-center justify-self-end text-foreground md:hidden"
          >
            {open ? (
              <X aria-hidden size={22} strokeWidth={1.5} />
            ) : (
              <Menu aria-hidden size={22} strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Scroll progress indicator */}
      <motion.span
        aria-hidden
        style={{ scaleX: progress }}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] origin-left bg-olive"
      />

      {/* Mobile navigation */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={reduceMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="absolute inset-x-0 top-full border-b border-border bg-background md:hidden"
          >
            <div className="container-editorial py-3">
              <nav aria-label="Mobile">
                <ul>
                  {navItems.map((item) => (
                    <li key={item.href} className="border-b border-border">
                      <a
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className="flex items-center py-4 text-[11px] uppercase tracking-[0.13em] text-foreground transition-colors duration-300 hover:text-olive"
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              <a
                href={site.cta.href}
                onClick={() => setOpen(false)}
                className="mt-5 inline-flex h-11 w-full items-center justify-center bg-foreground px-6 text-[10px] uppercase tracking-[0.13em] text-cream transition-colors duration-300 ease-out hover:bg-olive"
              >
                {site.cta.label}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
