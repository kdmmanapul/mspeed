import { site } from "@/content/site";

/** Messenger deep link with an optional pre-filled message. */
export function messengerLink(text?: string, base: string = site.social.messenger): string {
  if (!text) return base;
  return `${base}?text=${encodeURIComponent(text)}`;
}

export const telLink = (e164: string) => `tel:${e164}`;
export const smsLink = (e164: string, body: string) => `sms:${e164}?&body=${encodeURIComponent(body)}`;
