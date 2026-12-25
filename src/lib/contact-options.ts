/**
 * Option lists shared by the contact form, the Pricing CTAs and the
 * /api/contact route handler so the client and server always agree.
 */

export const projectStages = [
  "Before purchase",
  "After purchase",
  "Renovation in progress",
] as const;

export type ProjectStage = (typeof projectStages)[number];

export const contactServices = [
  "Consultation",
  "Design project with collages",
  "Design project with visualisations",
  "Design supervision",
  "Furnishing & procurement",
  "Not sure yet — advice welcome",
] as const;

export type ContactService = (typeof contactServices)[number];

/** Option used by Pricing's "Not sure which to choose?" call to action. */
export const ADVICE_SERVICE: ContactService = "Not sure yet — advice welcome";

/** Pricing stage id (01–05) → service chip that should be preselected. */
export const pricingStageServices: Record<string, ContactService> = {
  "01": "Consultation",
  "02": "Design project with collages",
  "03": "Design project with visualisations",
  "04": "Design supervision",
  "05": "Furnishing & procurement",
};

export function isProjectStage(value: string): value is ProjectStage {
  return (projectStages as readonly string[]).includes(value);
}

export function isContactService(value: string): value is ContactService {
  return (contactServices as readonly string[]).includes(value);
}
