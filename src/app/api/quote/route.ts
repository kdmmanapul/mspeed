import { branches } from "@/content/locations";
import { services } from "@/content/services";
import { buildQuoteMessage, type QuoteDetails } from "@/lib/quote";

/**
 * Optional delivery of quotation requests.
 *
 * When QUOTE_WEBHOOK_URL is set, the request is forwarded as JSON to that URL
 * ({ text, content, details }: the shape incoming webhooks of common chat and
 * automation tools accept). When it is not set, this route answers 501 and the
 * form falls back to a Messenger message the visitor sends themselves. Nothing
 * is written to disk either way.
 */

const MAX_BODY = 16_000;
const text = (value: unknown, max: number) => (typeof value === "string" ? value.slice(0, max) : undefined);

function parse(input: unknown): QuoteDetails | null {
  if (!input || typeof input !== "object") return null;
  const data = input as Record<string, unknown>;

  const name = text(data.name, 80)?.trim();
  const phone = text(data.phone, 40)?.trim();
  const vehicle = text(data.vehicle, 120)?.trim();
  if (!name || name.length < 2 || !vehicle || vehicle.length < 2 || !phone || phone.replace(/\D/g, "").length < 7) return null;

  const chosen = Array.isArray(data.services)
    ? data.services.filter((slug): slug is string => typeof slug === "string" && services.some((service) => service.slug === slug))
    : [];
  const branch = branches.find((item) => item.slug === data.branch)?.slug;

  let design: QuoteDetails["design"];
  if (data.design && typeof data.design === "object") {
    const raw = data.design as Record<string, unknown>;
    const lines = Array.isArray(raw.lines)
      ? raw.lines.filter((line): line is string => typeof line === "string").slice(0, 8).map((line) => line.slice(0, 200))
      : [];
    const url = text(raw.url, 2600);
    if (lines.length > 0) design = { lines, url: url && /^https?:\/\//.test(url) ? url : undefined };
  }

  return { name, phone, vehicle, services: chosen, branch, notes: text(data.notes, 800), design };
}

export async function POST(request: Request) {
  const webhook = process.env.QUOTE_WEBHOOK_URL;
  if (!webhook) return Response.json({ delivered: false, reason: "not-configured" }, { status: 501 });

  const raw = await request.text();
  if (raw.length > MAX_BODY) return Response.json({ delivered: false, reason: "too-large" }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ delivered: false, reason: "invalid" }, { status: 400 });
  }

  // The form's hidden field: a filled value means an automated submission. Accept and drop it.
  if (body && typeof body === "object" && typeof (body as Record<string, unknown>).website === "string" && (body as Record<string, string>).website !== "") {
    return Response.json({ delivered: true });
  }

  const details = parse(body);
  if (!details) return Response.json({ delivered: false, reason: "invalid" }, { status: 400 });

  const message = buildQuoteMessage(details);
  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: message, content: message, source: "mspeed-website", details }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Webhook answered ${response.status}`);
    return Response.json({ delivered: true });
  } catch (error) {
    console.error("Quote webhook failed:", error instanceof Error ? error.message : error);
    return Response.json({ delivered: false, reason: "upstream" }, { status: 502 });
  }
}
