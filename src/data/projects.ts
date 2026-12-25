export type ProjectPreview = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

/** Frame proportions used by the Project Details gallery. */
export type ProjectGalleryAspect = "portrait" | "wide";

export type ProjectGalleryImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** `portrait` slides are 4:5 frames, `wide` slides are 16:9 frames. */
  aspect: ProjectGalleryAspect;
};

export type ProjectDetails = {
  /** Heading split so the second half can carry the italic olive accent. */
  titleLead: string;
  titleAccent: string;
  /** Two compact uppercase metadata lines under the heading. */
  meta: readonly [string, string];
  /** Verified imagery only: no image is repeated to pad the gallery. */
  gallery: readonly ProjectGalleryImage[];
  task: string;
  solution: string;
};

export type Project = {
  /** Stable identifier shared between the Portfolio list and Project Details. */
  slug: string;
  title: string;
  /** Small uppercase line under the title, e.g. "APARTMENT FOR A COUPLE". */
  subtitle: string;
  location: string;
  area: string;
  year: string;
  /** Anchor target of the Project Details section. */
  href: string;
  preview: ProjectPreview;
  details: ProjectDetails;
};

/** Section id reserved for the Project Details block (Steps 06+). */
export const PROJECT_DETAILS_ID = "project-details";

export const projects: Project[] = [
  {
    slug: "walnut-velvet",
    title: "Walnut & Velvet",
    subtitle: "Apartment for a couple",
    location: "Kyiv",
    area: "78 M²",
    year: "2026",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/walnut-velvet-preview.jpg",
      alt: "Walnut and cream dining room with a long wooden table, black chairs, globe pendants and herringbone oak floor",
      width: 512,
      height: 636,
    },
    details: {
      titleLead: "Walnut",
      titleAccent: "& Velvet",
      meta: [
        "WALNUT & OXBLOOD · APARTMENT FOR A COUPLE IN KYIV, 78 M²",
        "2026 · DESIGN PROJECT WITH 3D VISUALISATIONS & DESIGN SUPERVISION",
      ],
      gallery: [
        {
          src: "/images/projects/walnut-velvet-01-entry.jpg",
          alt: "Entry hall with a walnut wardrobe, glass partition, arched mirror and patterned tile leading to the dining room",
          width: 369,
          height: 461,
          aspect: "portrait",
        },
        {
          src: "/images/projects/walnut-velvet-02-vestibule.jpg",
          alt: "Vestibule with an arched wooden door, wall sconce, floating shelf and a bench on patterned tile",
          width: 369,
          height: 461,
          aspect: "portrait",
        },
        {
          src: "/images/projects/walnut-velvet-03-kitchen.jpg",
          alt: "Kitchen with cream upper cabinets, dark walnut base units, stone worktop and herringbone oak floor",
          width: 369,
          height: 461,
          aspect: "portrait",
        },
        {
          src: "/images/projects/walnut-velvet-04-living-room.jpg",
          alt: "Living room with an olive velvet sectional, black round coffee table, arc floor lamp and full-height window with sheer curtains",
          width: 737,
          height: 461,
          aspect: "wide",
        },
        {
          src: "/images/projects/walnut-velvet-05-sofa-detail.jpg",
          alt: "Close-up of the olive velvet sofa with a matching cushion, soft wall light and a dark curtain edge",
          width: 241,
          height: 417,
          aspect: "portrait",
        },
        {
          src: "/images/projects/walnut-velvet-06-dining-room.jpg",
          alt: "Dining room with a long walnut table, black chairs, glass pendant lights and walnut wall panelling",
          width: 375,
          height: 505,
          aspect: "portrait",
        },
      ],
      task: "The couple wanted a home that felt curated and warm, not 'off the shelf'. The space had to welcome guests, hold plenty of storage and stay calm every day.",
      solution:
        "Three materials became the backbone of the interior: dark walnut on the facades and shelving, terracotta as a light contrasting surface, and velvet in the furniture to add colour and softness. Walnut holds the warm tonality, terracotta takes the edge off it, and velvet makes the space cosy for evenings with friends.",
    },
  },
  {
    slug: "under-the-eaves",
    title: "Under the Eaves",
    subtitle: "Attic floor of a house",
    location: "Kyiv Region",
    area: "74 M²",
    year: "2025",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/under-the-eaves-preview.jpg",
      alt: "Attic bedroom under sloped white rafters with a low grey sofa bed, skylights and dark built-in wardrobe",
      width: 512,
      height: 636,
    },
    details: {
      titleLead: "Under the",
      titleAccent: "Eaves",
      meta: [
        "UNDER THE EAVES · ATTIC FLOOR OF A HOUSE IN KYIV REGION, 74 M²",
        "2025 · BEDROOM UNDER THE RAFTERS WITH BUILT-IN STORAGE",
      ],
      gallery: [
        {
          src: "/images/projects/under-the-eaves-01-attic-bedroom.jpg",
          alt: "Attic bedroom under sloped rafters with a sculptural pendant lamp, low sofa bed, built-in wardrobes and bright roof windows",
          width: 365,
          height: 490,
          aspect: "portrait",
        },
      ],
      task: "The owners wanted to turn the attic floor into a calm, private bedroom under the pitched roof. The brief was to make the awkward slopes useful, bring in daylight and keep the room restful and uncluttered.",
      solution:
        "Built-in wardrobes follow the lowest walls, while the sleeping area sits beneath the roof windows in soft stone and grey tones. A sculptural pendant, a low sofa bed and a woven rug turn the attic into a quiet retreat that works in every season.",
    },
  },
  {
    slug: "terracotta-teal",
    title: "Terracotta & Teal",
    subtitle: "Apartment for a couple with a cat",
    location: "Kyiv",
    area: "54 M²",
    year: "2026",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/terracotta-teal-preview.jpg",
      alt: "Kitchen and dining room with cream cabinetry, wood breakfast bar, terracotta-toned herringbone floor and sculptural pendant lamp",
      width: 512,
      height: 636,
    },
    details: {
      titleLead: "Terracotta",
      titleAccent: "& Teal",
      meta: [
        "TERRACOTTA & TEAL · APARTMENT FOR A COUPLE WITH A CAT IN KYIV, 54 M²",
        "2026 · OPEN KITCHEN AND DINING FOR EVERYDAY LIVING",
      ],
      gallery: [
        {
          src: "/images/projects/terracotta-teal-01-kitchen-dining.jpg",
          alt: "Kitchen and dining room with cream cabinetry, a built-in oven, open breakfast bar, round dark table, terracotta-toned herringbone floor and sculptural pendant",
          width: 395,
          height: 455,
          aspect: "portrait",
        },
      ],
      task: "The couple wanted one bright, open room where cooking, dining and everyday life could sit together. With a cat at home, durable surfaces and generous storage mattered as much as a warm, easy-going mood.",
      solution:
        "Cream cabinetry wraps the wall and keeps the kitchen calm, while the terracotta-toned herringbone floor and open breakfast bar add depth. A round dining table, sculptural pendant and a mix of muted tones give the room its own rhythm without closing it off.",
    },
  },
];

export const defaultProjectSlug = projects[0].slug;

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}
