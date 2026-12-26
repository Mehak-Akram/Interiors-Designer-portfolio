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

export type ProjectCategory = "residential" | "commercial" | "furniture";

export type PortfolioCategory = {
  id: ProjectCategory;
  label: string;
  description: string;
};

/** Disciplines shown in the Portfolio category navigation. */
export const projectCategories: PortfolioCategory[] = [
  {
    id: "residential",
    label: "Residential Design",
    description:
      "Thoughtfully designed homes that balance comfort, functionality and personal style.",
  },
  {
    id: "commercial",
    label: "Commercial Design",
    description:
      "Functional and engaging interiors designed around business needs and the people who use them.",
  },
  {
    id: "furniture",
    label: "Furniture Design",
    description:
      "Furniture concepts that combine thoughtful form, practical function and attention to detail.",
  },
];

export type PortfolioFilter = "all" | ProjectCategory;

export type PortfolioFilterOption = {
  id: PortfolioFilter;
  label: string;
  description: string;
};

export const portfolioFilters: PortfolioFilterOption[] = [
  {
    id: "all",
    label: "All",
    description: "Browse the portfolio by design discipline.",
  },
  ...projectCategories,
];

export type Project = {
  /** Stable identifier shared between the Portfolio list and Project Details. */
  slug: string;
  /** Discipline used by the Portfolio category filter. */
  category: ProjectCategory;
  /**
   * Marks an illustrative concept study. Concept projects are not commissioned
   * or completed client work and must keep that status visible in their copy.
   */
  status?: "concept";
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
    category: "residential",
    title: "Walnut & Velvet",
    subtitle: "Apartment for a couple",
    location: "Myanmar",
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
        "WALNUT & OXBLOOD · APARTMENT FOR A COUPLE IN MYANMAR, 78 M²",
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
    category: "residential",
    title: "Under the Eaves",
    subtitle: "Attic floor of a house",
    location: "Myanmar",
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
        "UNDER THE EAVES · ATTIC FLOOR OF A HOUSE IN MYANMAR, 74 M²",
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
    category: "residential",
    title: "Terracotta & Teal",
    subtitle: "Apartment for a couple with a cat",
    location: "Myanmar",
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
        "TERRACOTTA & TEAL · APARTMENT FOR A COUPLE WITH A CAT IN MYANMAR, 54 M²",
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
  /* ----------------------------------------------------------------------- */
  /*  Illustrative concept studies (not commissioned or completed projects)  */
  /* ----------------------------------------------------------------------- */
  {
    slug: "modern-workspace",
    category: "commercial",
    status: "concept",
    title: "The Modern Workspace",
    subtitle: "Office Interior",
    location: "Concept project",
    area: "Unbuilt",
    year: "—",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/concepts/modern-workspace-preview.jpg",
      alt: "Concept illustration of a contemporary office with a long oak desk, olive task chairs, full-height window and walnut shelving",
      width: 800,
      height: 1000,
    },
    details: {
      titleLead: "The Modern",
      titleAccent: "Workspace",
      meta: [
        "OFFICE INTERIOR · CONCEPT STUDY · NOT A COMMISSIONED PROJECT",
        "ILLUSTRATIVE CONCEPT VISUALISATION · UNBUILT · DESIGN CONCEPT ONLY",
      ],
      gallery: [
        {
          src: "/images/concepts/modern-workspace-01-workstation.jpg",
          alt: "Concept illustration of an office workstation with an oak desk, laptop, olive task chair and bright window light",
          width: 800,
          height: 1000,
          aspect: "portrait",
        },
        {
          src: "/images/concepts/modern-workspace-02-open-plan.jpg",
          alt: "Concept illustration of an open-plan office with a long shared desk, three olive chairs, shelving wall and large window",
          width: 1600,
          height: 900,
          aspect: "wide",
        },
      ],
      task: "A contemporary workspace concept focused on productivity, comfort and a clean professional atmosphere. This is an illustrative concept project, not a commissioned or completed client project.",
      solution:
        "A long oak desk anchors the room beneath soft task lighting, paired with upholstered task seating and open shelving for storage. Pale timber, plaster and olive textiles keep the palette calm, while daylight from the full-height window keeps the workspace feeling open and professional.",
    },
  },
  {
    slug: "urban-cafe",
    category: "commercial",
    status: "concept",
    title: "The Urban Café",
    subtitle: "Café Interior",
    location: "Concept project",
    area: "Unbuilt",
    year: "—",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/concepts/urban-cafe-preview.jpg",
      alt: "Concept illustration of a café interior with an arched window, olive banquette, round oak tables, globe pendants and a slatted counter",
      width: 800,
      height: 1000,
    },
    details: {
      titleLead: "The Urban",
      titleAccent: "Café",
      meta: [
        "CAFÉ INTERIOR · CONCEPT STUDY · NOT A COMMISSIONED PROJECT",
        "ILLUSTRATIVE CONCEPT VISUALISATION · UNBUILT · DESIGN CONCEPT ONLY",
      ],
      gallery: [
        {
          src: "/images/concepts/urban-cafe-01-counter.jpg",
          alt: "Concept illustration of a café counter with an espresso machine, stacked cups, cake dome and warm globe pendants",
          width: 800,
          height: 1000,
          aspect: "portrait",
        },
        {
          src: "/images/concepts/urban-cafe-02-wide.jpg",
          alt: "Concept illustration of a wide café room with arched windows, olive banquette, round tables, bistro chairs and a timber counter",
          width: 1600,
          height: 900,
          aspect: "wide",
        },
      ],
      task: "A welcoming café interior concept combining warm materials, comfortable seating and a memorable customer experience. This is an illustrative concept project, not a commissioned or completed client project.",
      solution:
        "Terracotta tiles, timber slats and cream plaster set a warm base, while an olive banquette, bistro chairs and globe pendants create an easy rhythm. A slatted oak counter with a stone top and open shelving puts the coffee ritual at the heart of the room.",
    },
  },
  {
    slug: "boutique-experience",
    category: "commercial",
    status: "concept",
    title: "The Boutique Experience",
    subtitle: "Retail Interior",
    location: "Concept project",
    area: "Unbuilt",
    year: "—",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/concepts/boutique-experience-preview.jpg",
      alt: "Concept illustration of a boutique interior with arched display niches, a travertine plinth table, handbags and a brass clothing rail",
      width: 800,
      height: 1000,
    },
    details: {
      titleLead: "The Boutique",
      titleAccent: "Experience",
      meta: [
        "RETAIL INTERIOR · CONCEPT STUDY · NOT A COMMISSIONED PROJECT",
        "ILLUSTRATIVE CONCEPT VISUALISATION · UNBUILT · DESIGN CONCEPT ONLY",
      ],
      gallery: [
        {
          src: "/images/concepts/boutique-experience-01-display.jpg",
          alt: "Concept illustration of a boutique display niche with a handbag on a travertine pedestal and shelves of folded knitwear and ceramics",
          width: 800,
          height: 1000,
          aspect: "portrait",
        },
        {
          src: "/images/concepts/boutique-experience-02-wide.jpg",
          alt: "Concept illustration of a wide boutique interior with arched display niches, a display plinth, a clothing rail and track lighting",
          width: 1600,
          height: 900,
          aspect: "wide",
        },
      ],
      task: "A modern retail space concept designed around product presentation, customer movement and visual simplicity. This is an illustrative concept project, not a commissioned or completed client project.",
      solution:
        "Arched plaster niches and travertine plinths frame a small edit of products like gallery objects, while a slim brass rail keeps clothing visible and easy to browse. A restrained palette of cream, terracotta and walnut lets the merchandise lead.",
    },
  },
  {
    slug: "sculpted-lounge-chair",
    category: "furniture",
    status: "concept",
    title: "The Sculpted Lounge Chair",
    subtitle: "Seating Design",
    location: "Concept project",
    area: "Unbuilt",
    year: "—",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/concepts/sculpted-lounge-chair-preview.jpg",
      alt: "Concept illustration of a sculpted lounge chair with a curved walnut shell, channel-tufted olive cushions and a terracotta lumbar pillow",
      width: 800,
      height: 1000,
    },
    details: {
      titleLead: "The Sculpted",
      titleAccent: "Lounge Chair",
      meta: [
        "SEATING DESIGN · CONCEPT STUDY · NOT A COMMISSIONED PROJECT",
        "ILLUSTRATIVE CONCEPT VISUALISATION · UNBUILT · DESIGN CONCEPT ONLY",
      ],
      gallery: [
        {
          src: "/images/concepts/sculpted-lounge-chair-01-shell-detail.jpg",
          alt: "Close-up concept illustration of the lounge chair's curved walnut shell, channel-tufted olive back cushion and terracotta pillow",
          width: 800,
          height: 1000,
          aspect: "portrait",
        },
        {
          src: "/images/concepts/sculpted-lounge-chair-02-studio-set.jpg",
          alt: "Concept illustration of the lounge chair in a studio setting with an arc floor lamp, pedestal vase, plant and arched backdrop",
          width: 1600,
          height: 900,
          aspect: "wide",
        },
      ],
      task: "A contemporary lounge chair concept combining an expressive silhouette, comfort and practical construction. This is an illustrative concept project, not a commissioned or completed client project.",
      solution:
        "A curved walnut shell wraps a deeply channel-tufted olive back cushion, paired with a soft seat and a terracotta lumbar pillow. Splayed timber legs with brass ferrules keep the silhouette light and the construction straightforward.",
    },
  },
  {
    slug: "minimal-coffee-table",
    category: "furniture",
    status: "concept",
    title: "The Minimal Coffee Table",
    subtitle: "Table Design",
    location: "Concept project",
    area: "Unbuilt",
    year: "—",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/concepts/minimal-coffee-table-preview.jpg",
      alt: "Concept illustration of a minimal coffee table with a pill-shaped travertine top and three splayed walnut legs with brass ferrules",
      width: 800,
      height: 1000,
    },
    details: {
      titleLead: "The Minimal",
      titleAccent: "Coffee Table",
      meta: [
        "TABLE DESIGN · CONCEPT STUDY · NOT A COMMISSIONED PROJECT",
        "ILLUSTRATIVE CONCEPT VISUALISATION · UNBUILT · DESIGN CONCEPT ONLY",
      ],
      gallery: [
        {
          src: "/images/concepts/minimal-coffee-table-01-detail.jpg",
          alt: "Close-up concept illustration of the coffee table's travertine top with books, a ceramic bowl, a sprig vase and brass-tipped legs",
          width: 800,
          height: 1000,
          aspect: "portrait",
        },
        {
          src: "/images/concepts/minimal-coffee-table-02-studio-set.jpg",
          alt: "Concept illustration of the coffee table in a studio setting with an arc floor lamp, pedestal vase, plant and arched backdrops",
          width: 1600,
          height: 900,
          aspect: "wide",
        },
      ],
      task: "A minimal coffee table concept with balanced proportions, clean geometry and functional details. This is an illustrative concept project, not a commissioned or completed client project.",
      solution:
        "A thick, soft-edged travertine slab rests on three gently splayed walnut legs finished with brass ferrules. The rounded pill shape keeps circulation easy around tight seating, while the stone surface holds books, ceramics and a sprig vase.",
    },
  },
  {
    slug: "modular-living-collection",
    category: "furniture",
    status: "concept",
    title: "The Modular Living Collection",
    subtitle: "Modular Furniture",
    location: "Concept project",
    area: "Unbuilt",
    year: "—",
    href: `#${PROJECT_DETAILS_ID}`,
    preview: {
      src: "/images/concepts/modular-living-preview.jpg",
      alt: "Concept illustration of a modular sofa collection with olive, cream and stone seat modules, a walnut shelf module and a terracotta ottoman",
      width: 800,
      height: 1000,
    },
    details: {
      titleLead: "The Modular",
      titleAccent: "Living Collection",
      meta: [
        "MODULAR FURNITURE · CONCEPT STUDY · NOT A COMMISSIONED PROJECT",
        "ILLUSTRATIVE CONCEPT VISUALISATION · UNBUILT · DESIGN CONCEPT ONLY",
      ],
      gallery: [
        {
          src: "/images/concepts/modular-living-01-module-detail.jpg",
          alt: "Close-up concept illustration of the modular sofa's olive and cream back cushions, terracotta and olive pillows and walnut shelf module",
          width: 800,
          height: 1000,
          aspect: "portrait",
        },
        {
          src: "/images/concepts/modular-living-02-collection-set.jpg",
          alt: "Concept illustration of the full modular living collection with ottoman, walnut shelf module, arc lamp, pedestal vase and plant in a studio setting",
          width: 1600,
          height: 900,
          aspect: "wide",
        },
      ],
      task: "A flexible furniture collection concept designed to adapt to different spaces and everyday needs. This is an illustrative concept project, not a commissioned or completed client project.",
      solution:
        "Low seat modules in olive, stone and cream share one slim walnut plinth, so pieces can be reordered or used separately. A walnut shelf module and a separate terracotta ottoman complete the system, adding storage and extra seating without changing its footprint.",
    },
  },
];

export const defaultProjectSlug = projects[0].slug;

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

/** Projects belonging to the chosen category, or every project for "all". */
export function getProjectsByFilter(filter: PortfolioFilter): Project[] {
  return filter === "all"
    ? projects
    : projects.filter((project) => project.category === filter);
}
