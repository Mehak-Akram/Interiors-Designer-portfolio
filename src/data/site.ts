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
  name: "Khoon Nay Chi Sint",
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
 * Social profiles, the client's email address and the Privacy Policy page are
 * not configured yet, so their `href` / value is `null`. Once real details
 * exist, set them here (the single place to edit) — for example:
 *   WhatsApp  → "https://wa.me/95XXXXXXXXX"
 *   Telegram  → "https://t.me/username"
 *   Instagram → "https://www.instagram.com/username/"
 *   Email     → "hello@example.com"
 *   Privacy   → "/privacy" (after the page exists) or a full https:// URL
 */
export const footer = {
  eyebrow: "Interior Designer · Myanmar",
  connect: [
    { label: "WhatsApp", href: null },
    { label: "Telegram", href: null },
    { label: "Instagram", href: null },
  ] as FooterLink[],
  email: null as string | null,
  copyright: "© 2026 Khoon Nay Chi Sint",
  privacy: { label: "Privacy Policy", href: null } as FooterLink,
} as const;

export const hero = {
  eyebrow: "Interior Designer · Myanmar",
  title: {
    line1: "Spaces Designed",
    accent: "Around",
    line2Rest: "the Way",
    line3: "You Live",
  },
  intro:
    "I'm Khoon Nay Chi Sint, an interior designer from Myanmar with 3 years of experience creating thoughtful residential spaces, commercial interiors and furniture designs.",
  cta: { label: "Let's Discuss Your Project", href: "#contact" },
  image: {
    src: "/images/home.jpeg",
    alt: "Loft living room with an exposed brick wall, concrete ceiling, grey sectional sofa, terracotta cushions and armchair, and black track lighting",
    width: 736,
    height: 1308,
  },
} as const;

export type Stat = {
  value: number | string;
  label: string;
  suffix?: "+" | "m²";
};

export const stats: Stat[] = [
  { value: 3, suffix: "+", label: "YEARS IN INTERIOR DESIGN" },
  { value: 3, label: "DESIGN SPECIALISATIONS" },
  { value: "Myanmar", label: "BASED IN" },
];

export const about = {
  eyebrow: "About Me",
  title: {
    lead: "Hello, I'm",
    accent: "Khoon Nay Chi Sint",
  },
  paragraphs: [
    "I'm an interior designer from Myanmar with around 3 years of experience in the design industry. My work focuses on creating thoughtful spaces that balance functionality, comfort and visual appeal.",
    "I work across residential design, commercial design and furniture design. Each project gives me an opportunity to understand different needs and translate ideas into practical, well-considered design solutions.",
    "My approach is to create spaces that feel purposeful, comfortable and connected to the people who use them.",
  ],
  cta: { label: "Discuss a Project", href: "#contact" },
  image: {
    src: "/images/home.jpeg",
    alt: "Loft living room with an exposed brick wall, concrete ceiling, grey sectional sofa, terracotta cushions and armchair, and black track lighting",
    width: 736,
    height: 1308,
  },
} as const;
