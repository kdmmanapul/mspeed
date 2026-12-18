import { branches } from "@/content/locations";
import { services } from "@/content/services";

export interface QuoteDetails {
  name?: string;
  phone?: string;
  /** Make, model and year, in the customer's own words. */
  vehicle?: string;
  /** Service slugs. */
  services?: string[];
  /** Branch slug. */
  branch?: string;
  notes?: string;
  /** A Design Studio configuration, already described in plain language. */
  design?: { lines: string[]; url?: string };
}

const clean = (value: string | undefined, max: number) => (value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

/**
 * Turns an inquiry into the message MSpeed receives. The same text is used
 * for Messenger, SMS and the optional webhook, so staff always read one format.
 */
export function buildQuoteMessage(details: QuoteDetails): string {
  const lines: string[] = ["Hello MSpeed, I would like to request a quotation."];

  const name = clean(details.name, 80);
  const phone = clean(details.phone, 40);
  const vehicle = clean(details.vehicle, 120);
  const notes = (details.notes ?? "").trim().slice(0, 800);
  const branch = branches.find((item) => item.slug === details.branch);
  const chosen = services.filter((service) => details.services?.includes(service.slug)).map((service) => service.name);

  lines.push("");
  if (name) lines.push(`Name: ${name}`);
  if (phone) lines.push(`Contact number: ${phone}`);
  if (vehicle) lines.push(`Vehicle: ${vehicle}`);
  if (chosen.length > 0) lines.push(`Services: ${chosen.join(", ")}`);
  if (branch) lines.push(`Preferred branch: ${branch.name}`);
  if (notes) lines.push(`Notes: ${notes}`);

  if (details.design && details.design.lines.length > 0) {
    lines.push("", "Design Studio preview (illustrative):");
    for (const line of details.design.lines) lines.push(`- ${line}`);
    if (details.design.url) lines.push(details.design.url);
  }

  return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
