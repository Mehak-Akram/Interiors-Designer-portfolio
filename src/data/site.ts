export type NavItem = {
  label: string;
  href: string;
};

export const navItems: NavItem[] = [
  { label: "About Me", href: "#about" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Process", href: "#process" },
  { label: "Pricing", href: "#pricing" },
];

export const site = {
  name: "Marina Kovalchuk",
  role: "Interior Designer",
  cta: { label: "Start a Project", href: "#contact" },
} as const;

/** Footer section navigation (every section id on the one-page site). */
export const footerNavItems: NavItem[] = [
  { label: "About Me", href: "#about" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Process", href: "#process" },
  { label: "Pricing", href: "#pricing" },
  { label: "Principles", href: "#principles" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "FAQ", href: "#faq" },
  { label: "Contact", href: "#contact" },
];

export type FooterLink = {
  label: string;
  /**
   * Real destination, or `null` when the profile / page does not exist yet.
   * `null` entries render as plain text instead of broken or invented links.
   */
  href: string | null;
};

/**
 * Footer content.
 *
 * Social profiles and the Privacy Policy page are not configured yet, so their
 * `href` is `null`. Once real destinations exist, set them here (the single
 * place to edit) — for example:
 *   WhatsApp  → "https://wa.me/380XXXXXXXXX"
 *   Telegram  → "https://t.me/username"
 *   Instagram → "https://www.instagram.com/username/"
 *   Privacy   → "/privacy" (after the page exists) or a full https:// URL
 */
export const footer = {
  eyebrow: "Interior Designer · Kyiv",
  connect: [
    { label: "WhatsApp", href: null },
    { label: "Telegram", href: null },
    { label: "Instagram", href: null },
  ] as FooterLink[],
  email: "marina@example.com",
  copyright: "© 2026 Marina Kovalchuk",
  privacy: { label: "Privacy Policy", href: null } as FooterLink,
} as const;

export const hero = {
  eyebrow: "Interior Designer · Kyiv & Online",
  title: {
    line1: "A Home in the",
    accent: "Rhythm",
    line2Rest: "of",
    line3: "Your Life",
  },
  intro:
    "I'm Marina. I design apartments and houses in Kyiv and online — guiding you through the whole journey, from measurements and planning to furnishing and design supervision.",
  cta: { label: "Let's Talk", href: "#contact" },
  image: {
    src: "/images/hero-interior.jpg",
    alt: "Warm living room with an olive velvet sofa, arc floor lamp and herringbone parquet floor",
    width: 256,
    height: 345,
  },
} as const;

export type Stat = {
  value: number;
  label: string;
  suffix?: "+" | "m²";
};

export const stats: Stat[] = [
  { value: 9, suffix: "+", label: "YEARS IN INTERIOR DESIGN" },
  { value: 64, label: "COMPLETED PROJECTS" },
  { value: 240, suffix: "m²", label: "LARGEST PROJECT" },
];

export const about = {
  eyebrow: "About Me",
  title: {
    lead: "Hello, I'm",
    accent: "Marina",
  },
  paragraphs: [
    "An interior designer from Kyiv. For nine years I have been designing apartments and houses, and the most interesting part of my work starts before the first sketch: when a client tells me how their morning unfolds.",
    "I came to design after renovating my own home — a renovation that turned out almost perfect. That 'almost' was enough to realise that a pretty picture and comfortable living don't always match. Since then I make sure they do.",
    "64 projects behind me: from 38 m² studios to 240 m² houses, as well as cafés and small offices. I have no signature style that I impose on everyone. My style is your habits, your things and your way of living.",
    "If you need an honest budget, clear timelines and a person who actually replies to messages, we are probably on the same page.",
  ],
  cta: { label: "Discuss a Project", href: "#contact" },
  image: {
    src: "/images/marina-portrait.jpg",
    alt: "Marina leaning against an olive-green door frame, holding a laptop and smiling",
    width: 554,
    height: 831,
  },
} as const;
