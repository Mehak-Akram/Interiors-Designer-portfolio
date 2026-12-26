"use client";

import { useRef } from "react";
import { motion, useInView, type Variants } from "framer-motion";
import { footer, footerNavItems, type FooterLink } from "@/data/site";
import { usePrefersReducedMotion } from "@/lib/use-prefers-reduced-motion";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const LABEL_CLASS =
  "text-[10px] leading-[1.4] font-normal tracking-[0.12em] text-muted uppercase";

/* Footer links: 15px on small screens (with a 40px tap target), 16px on
   desktop where the column rhythm matches the reference footer. */
const LINK_CLASS =
  "group flex min-h-10 items-center text-[15px] leading-[1.4] font-normal text-foreground transition-colors duration-300 ease-out hover:text-olive focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive wide:min-h-0 wide:text-[16px]";
const LINK_TEXT_CLASS =
  "relative after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-olive after:transition-transform after:duration-300 after:ease-out group-hover:after:scale-x-100";
const PLAIN_LINK_CLASS =
  "flex min-h-10 items-center text-[15px] leading-[1.4] font-normal text-foreground wide:min-h-0 wide:text-[16px]";

function isExternal(href: string) {
  return /^https?:\/\//.test(href);
}

/**
 * Renders a real link when a destination is configured and plain text when it
 * is not, so the footer never shows a dead or invented link.
 */
function FooterAnchor({
  link,
  className = LINK_CLASS,
  textClassName = LINK_TEXT_CLASS,
}: {
  link: FooterLink;
  className?: string;
  textClassName?: string;
}) {
  if (!link.href) {
    return (
      <span aria-disabled="true" className={PLAIN_LINK_CLASS}>
        {link.label}
      </span>
    );
  }

  const external = isExternal(link.href);
  return (
    <a
      href={link.href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={className}
    >
      <span className={textClassName}>{link.label}</span>
    </a>
  );
}

export default function Footer() {
  const reduce = usePrefersReducedMotion();
  const footerRef = useRef<HTMLElement>(null);
  const inView = useInView(footerRef, { once: true, amount: 0.15 });
  const active = reduce || inView;

  const groupVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reduce ? 0 : 0.08,
        delayChildren: reduce ? 0 : 0.05,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: reduce ? 0 : 0.6, ease: EASE },
    },
  };

  const privacyExternal = footer.privacy.href
    ? isExternal(footer.privacy.href)
    : false;
  const privacyLinkClass =
    "inline-flex min-h-10 items-center text-[10px] leading-[1.4] font-normal tracking-[0.12em] text-foreground uppercase underline decoration-foreground/40 underline-offset-[0.35em] transition-colors duration-300 ease-out hover:text-olive hover:decoration-olive focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-olive wide:min-h-0";
  const privacyTextClass =
    "inline-flex min-h-10 items-center text-[10px] leading-[1.4] font-normal tracking-[0.12em] text-muted uppercase underline decoration-muted/60 underline-offset-[0.35em] wide:min-h-0";

  return (
    <footer
      ref={footerRef}
      aria-labelledby="footer-brand"
      className="border-t border-border bg-background text-foreground"
    >
      <div className="container-editorial pt-10 pb-8 sm:pt-11 md:pb-9 wide:pt-11 wide:pb-[30px]">
        <motion.div
          initial="hidden"
          animate={active ? "visible" : "hidden"}
          variants={groupVariants}
        >
          {/* Three reference columns (brand, connect, email) plus site
              navigation in the open space between connect and email. */}
          <div className="grid grid-cols-1 gap-y-9 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-x-8 md:gap-y-10 lg:gap-x-10 wide:grid-cols-[45.1fr_12fr_19fr_23.9fr] wide:gap-x-0">
            {/* Brand block */}
            <motion.div variants={itemVariants} className="min-w-0">
              <p className={LABEL_CLASS}>{footer.eyebrow}</p>
              <p
                id="footer-brand"
                className="mt-3 font-serif text-[clamp(2.25rem,3.4vw,2.5rem)] leading-none font-normal tracking-[-0.005em] text-foreground"
              >
                Khoon Nay Chi <span className="italic text-olive">Sint</span>
              </p>
            </motion.div>

            {/* Connect */}
            <motion.div variants={itemVariants} className="min-w-0">
              <p id="footer-connect-label" className={LABEL_CLASS}>
                Connect
              </p>
              <ul
                aria-labelledby="footer-connect-label"
                className="mt-2 flex flex-col gap-y-0.5 md:mt-3 wide:mt-3.5 wide:gap-y-2.5"
              >
                {footer.connect.map((link) => (
                  <li key={link.label}>
                    <FooterAnchor link={link} />
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* Explore — site navigation. Sits between connect and email on
                wide screens and spans the width below them on tablets. */}
            <motion.nav
              variants={itemVariants}
              aria-labelledby="footer-nav-label"
              className="min-w-0 md:col-span-full wide:col-span-1"
            >
              <p id="footer-nav-label" className={LABEL_CLASS}>
                Explore
              </p>
              <ul
                aria-labelledby="footer-nav-label"
                className="mt-2 grid grid-cols-2 gap-x-6 gap-y-0.5 sm:grid-cols-4 md:mt-3 wide:mt-3.5 wide:grid-flow-col wide:grid-cols-[auto_auto] wide:grid-rows-4 wide:justify-start wide:gap-x-6 wide:gap-y-1.5"
              >
                {footerNavItems.map((item) => (
                  <li key={item.href}>
                    <FooterAnchor link={item} />
                  </li>
                ))}
              </ul>
            </motion.nav>

            {/* Email */}
            <motion.div
              variants={itemVariants}
              className="min-w-0 md:col-start-3 md:row-start-1 wide:col-start-auto wide:row-start-auto"
            >
              <p id="footer-email-label" className={LABEL_CLASS}>
                Email
              </p>
              <ul
                aria-labelledby="footer-email-label"
                className="mt-2 md:mt-3 wide:mt-3.5"
              >
                <li>
                  {footer.email ? (
                    <FooterAnchor
                      link={{
                        label: footer.email,
                        href: `mailto:${footer.email}`,
                      }}
                    />
                  ) : (
                    <span aria-disabled="true" className={PLAIN_LINK_CLASS}>
                      Available on request
                    </span>
                  )}
                </li>
              </ul>
            </motion.div>
          </div>

          {/* Bottom row: copyright + privacy */}
          <motion.div
            variants={itemVariants}
            className="mt-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-1 md:mt-12 wide:mt-1"
          >
            <p className={`${LABEL_CLASS} inline-flex min-h-10 items-center wide:min-h-0`}>
              {footer.copyright}
            </p>

            {footer.privacy.href ? (
              <a
                href={footer.privacy.href}
                {...(privacyExternal
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className={privacyLinkClass}
              >
                {footer.privacy.label}
              </a>
            ) : (
              <span
                aria-disabled="true"
                className={privacyTextClass}
              >
                {footer.privacy.label}
              </span>
            )}
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
}
