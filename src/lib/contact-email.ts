import type { ContactValues } from "@/lib/contact-form";

/**
 * Server-only email delivery for the contact form.
 *
 * Inquiries are sent through Resend's HTTPS API with `fetch`, so there is no
 * extra SDK dependency. Credentials come from environment variables and never
 * reach the browser (see `.env.example` and `CONTACT_FORM.md`).
 */

export type ContactEmailConfig = {
  apiKey: string;
  from: string;
  to: string[];
};

export type ContactAttachment = {
  filename: string;
  contentType: string;
  contentBase64: string;
};

const RESEND_ENDPOINT = "https://api.resend.com/emails";

/** Reads delivery settings from the environment; returns `null` until configured. */
export function getContactEmailConfig(
  env: Record<string, string | undefined> = process.env,
): ContactEmailConfig | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const from = env.CONTACT_FROM_EMAIL?.trim();
  const to = (env.CONTACT_TO_EMAIL ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);

  if (!apiKey || !from || to.length === 0) return null;
  return { apiKey, from, to };
}

function oneLine(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function buildInquiryEmail(
  values: ContactValues,
  attachment: { filename: string } | null,
): { subject: string; text: string; html: string } {
  const name = oneLine(values.name);
  const phone = oneLine(values.phone);
  const city = oneLine(values.city);
  const property = oneLine(values.property);
  const stage = oneLine(values.stage);
  const service = oneLine(values.service);
  const details = values.details.trim();

  const subject = `New project inquiry — ${name} (${city})`;

  const fields: Array<[string, string]> = [
    ["Name", name],
    ["Phone or Telegram/WhatsApp", phone],
    ["City", city],
    ["Type of property & area", property || "—"],
    ["Project stage", stage || "—"],
    ["Service", service || "—"],
    ["Floor plan", attachment ? `${attachment.filename} (attached)` : "None"],
  ];

  const text = [
    "New project inquiry from the website",
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
    "",
    "Project details:",
    details || "—",
    "",
  ].join("\n");

  const rows = fields
    .map(
      ([label, value]) =>
        `<p style="margin:0 0 8px"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`,
    )
    .join("");

  const html = [
    '<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.6;color:#1f1b16">',
    '<h1 style="margin:0 0 16px;font-size:18px">New project inquiry</h1>',
    rows,
    '<p style="margin:16px 0 6px"><strong>Project details:</strong></p>',
    `<p style="margin:0;white-space:pre-wrap">${escapeHtml(details || "—")}</p>`,
    "</div>",
  ].join("");

  return { subject, text, html };
}

/**
 * Sends the inquiry through Resend. Throws when the API rejects the request;
 * callers must not report success in that case.
 */
export async function sendInquiryEmail(
  inquiry: { values: ContactValues; attachment: ContactAttachment | null },
  config: ContactEmailConfig,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  const { subject, text, html } = buildInquiryEmail(
    inquiry.values,
    inquiry.attachment,
  );

  const payload: Record<string, unknown> = {
    from: config.from,
    to: config.to,
    subject,
    text,
    html,
  };

  if (inquiry.attachment) {
    payload.attachments = [inquiry.attachment];
  }

  const response = await fetchImpl(RESEND_ENDPOINT, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Resend responded with ${response.status}${detail ? `: ${detail.slice(0, 300)}` : ""}`,
    );
  }

  try {
    const data = (await response.json()) as { id?: unknown };
    return typeof data.id === "string" ? data.id : null;
  } catch {
    return null;
  }
}
