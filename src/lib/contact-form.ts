import {
  isContactService,
  isProjectStage,
  type ContactService,
  type ProjectStage,
} from "@/lib/contact-options";

/** Field length caps, mirrored by the client inputs and enforced server-side. */
export const CONTACT_LIMITS = {
  name: 120,
  phone: 80,
  city: 100,
  property: 160,
  details: 3000,
} as const;

/** Largest floor plan the form accepts (10 MB). */
export const MAX_FLOOR_PLAN_BYTES = 10 * 1024 * 1024;

export const FLOOR_PLAN_ACCEPT =
  ".pdf,.jpg,.jpeg,.png,.webp,.heic,.heif,application/pdf,image/jpeg,image/png,image/webp,image/heic,image/heif";

/** Allowed MIME types per file extension. */
const FLOOR_PLAN_MIME_TYPES: Record<string, string[]> = {
  pdf: ["application/pdf"],
  jpg: ["image/jpeg", "image/pjpeg"],
  jpeg: ["image/jpeg", "image/pjpeg"],
  png: ["image/png"],
  webp: ["image/webp"],
  heic: ["image/heic", "image/heic-sequence"],
  heif: ["image/heif", "image/heif-sequence"],
};

export type ContactValues = {
  name: string;
  phone: string;
  city: string;
  property: string;
  stage: ProjectStage | "";
  service: ContactService | "";
  details: string;
};

export const EMPTY_CONTACT_VALUES: ContactValues = {
  name: "",
  phone: "",
  city: "",
  property: "",
  stage: "",
  service: "",
  details: "",
};

export type ContactFieldName = keyof ContactValues | "floorPlan";
export type ContactFieldErrors = Partial<Record<ContactFieldName, string>>;

/** The subset of `File` the validation helpers need (works with server files too). */
export type ContactFormFile = {
  name: string;
  size: number;
  type: string;
};

export type ContactApiResponse =
  | { ok: true; id?: string }
  | {
      ok: false;
      code: "invalid" | "not_configured" | "delivery_failed";
      message: string;
      errors?: ContactFieldErrors;
    };

/** Validates the text fields and option choices. Only name, phone and city are required. */
export function validateContactValues(values: ContactValues): ContactFieldErrors {
  const errors: ContactFieldErrors = {};

  const name = values.name.trim();
  const phone = values.phone.trim();
  const city = values.city.trim();
  const property = values.property.trim();
  const details = values.details.trim();

  if (!name) {
    errors.name = "Please enter your name.";
  } else if (name.length > CONTACT_LIMITS.name) {
    errors.name = `Please keep your name under ${CONTACT_LIMITS.name} characters.`;
  }

  if (!phone) {
    errors.phone = "Please add a phone number, Telegram or WhatsApp.";
  } else if (phone.length > CONTACT_LIMITS.phone) {
    errors.phone = `Please keep this under ${CONTACT_LIMITS.phone} characters.`;
  }

  if (!city) {
    errors.city = "Please enter your city.";
  } else if (city.length > CONTACT_LIMITS.city) {
    errors.city = `Please keep the city under ${CONTACT_LIMITS.city} characters.`;
  }

  if (property.length > CONTACT_LIMITS.property) {
    errors.property = `Please keep this under ${CONTACT_LIMITS.property} characters.`;
  }

  if (details.length > CONTACT_LIMITS.details) {
    errors.details = `Please keep the project details under ${CONTACT_LIMITS.details} characters.`;
  }

  if (values.stage && !isProjectStage(values.stage)) {
    errors.stage = "Please choose one of the listed stages.";
  }

  if (values.service && !isContactService(values.service)) {
    errors.service = "Please choose one of the listed services.";
  }

  return errors;
}

/** Returns an error message when the floor plan is not an accepted PDF/image within the size limit. */
export function floorPlanError(file: ContactFormFile): string | null {
  if (file.size === 0) {
    return "That file is empty. Please choose another one.";
  }
  if (file.size > MAX_FLOOR_PLAN_BYTES) {
    return `The file is larger than ${formatFileSize(MAX_FLOOR_PLAN_BYTES)}. Please choose a smaller file.`;
  }

  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const allowedMimes = FLOOR_PLAN_MIME_TYPES[extension];
  if (!allowedMimes) {
    return "Please upload a PDF or an image (JPG, PNG, WebP or HEIC).";
  }

  const type = file.type.toLowerCase();
  if (
    type &&
    type !== "application/octet-stream" &&
    !allowedMimes.includes(type)
  ) {
    return "That file type doesn't match its extension. Please upload a PDF or an image.";
  }

  return null;
}

/** Resolves the MIME type used for the email attachment. */
export function floorPlanContentType(file: ContactFormFile): string {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (file.type && file.type !== "application/octet-stream") {
    return file.type;
  }
  return FLOOR_PLAN_MIME_TYPES[extension]?.[0] ?? "application/octet-stream";
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}
