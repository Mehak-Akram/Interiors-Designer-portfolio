import {
  isContactService,
  isProjectStage,
} from "@/lib/contact-options";
import {
  floorPlanContentType,
  floorPlanError,
  validateContactValues,
  type ContactApiResponse,
  type ContactFieldErrors,
  type ContactValues,
} from "@/lib/contact-form";
import {
  getContactEmailConfig,
  sendInquiryEmail,
  type ContactAttachment,
} from "@/lib/contact-email";

const INVALID_MESSAGE = "Please check the highlighted fields and try again.";
const NOT_CONFIGURED_MESSAGE =
  "Your request couldn't be sent right now. Please try again in a moment.";
const DELIVERY_FAILED_MESSAGE =
  "Your request couldn't be sent just now. Please try again in a moment.";

function failure(
  code: "invalid" | "not_configured" | "delivery_failed",
  message: string,
  status: number,
  errors?: ContactFieldErrors,
): Response {
  const body: ContactApiResponse = errors
    ? { ok: false, code, message, errors }
    : { ok: false, code, message };
  return Response.json(body, { status });
}

/**
 * POST /api/contact — receives the multipart contact form, validates it and
 * delivers it by email. Nothing is reported as sent unless delivery succeeded.
 */
export async function POST(request: Request): Promise<Response> {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return failure(
      "invalid",
      "The form could not be read. Please try again.",
      400,
    );
  }

  const text = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };

  const rawName = text("name");
  const rawPhone = text("phone");
  const rawCity = text("city");
  const rawProperty = text("property");
  const rawStage = text("stage");
  const rawService = text("service");
  const rawDetails = text("details");

  // Validate the text values first, then the raw option values separately so an
  // unknown option is reported instead of silently dropped.
  const errors: ContactFieldErrors = validateContactValues({
    name: rawName,
    phone: rawPhone,
    city: rawCity,
    property: rawProperty,
    stage: "",
    service: "",
    details: rawDetails,
  });

  if (rawStage && !isProjectStage(rawStage)) {
    errors.stage = "Please choose one of the listed stages.";
  }
  if (rawService && !isContactService(rawService)) {
    errors.service = "Please choose one of the listed services.";
  }

  let attachment: ContactAttachment | null = null;
  const fileEntry = formData.get("floorPlan");
  if (typeof fileEntry === "string" && fileEntry.length > 0) {
    errors.floorPlan =
      "Please upload a PDF or an image (JPG, PNG, WebP or HEIC).";
  } else if (
    fileEntry &&
    typeof fileEntry !== "string" &&
    (fileEntry.size > 0 || fileEntry.name !== "")
  ) {
    const fileError = floorPlanError({
      name: fileEntry.name,
      size: fileEntry.size,
      type: fileEntry.type,
    });
    if (fileError) {
      errors.floorPlan = fileError;
    } else {
      const buffer = Buffer.from(await fileEntry.arrayBuffer());
      attachment = {
        filename: fileEntry.name,
        contentType: floorPlanContentType(fileEntry),
        contentBase64: buffer.toString("base64"),
      };
    }
  }

  if (Object.keys(errors).length > 0) {
    return failure("invalid", INVALID_MESSAGE, 400, errors);
  }

  const values: ContactValues = {
    name: rawName.trim(),
    phone: rawPhone.trim(),
    city: rawCity.trim(),
    property: rawProperty.trim(),
    stage: isProjectStage(rawStage) ? rawStage : "",
    service: isContactService(rawService) ? rawService : "",
    details: rawDetails.trim(),
  };

  const config = getContactEmailConfig();
  if (!config) {
    console.error(
      "[contact] Inquiry not sent: email delivery is not configured. Set RESEND_API_KEY, CONTACT_FROM_EMAIL and CONTACT_TO_EMAIL (see .env.example).",
    );
    return failure("not_configured", NOT_CONFIGURED_MESSAGE, 503);
  }

  try {
    const id = await sendInquiryEmail({ values, attachment }, config);
    const body: ContactApiResponse = id ? { ok: true, id } : { ok: true };
    return Response.json(body, { status: 200 });
  } catch (error) {
    console.error("[contact] Failed to deliver inquiry:", error);
    return failure("delivery_failed", DELIVERY_FAILED_MESSAGE, 502);
  }
}
