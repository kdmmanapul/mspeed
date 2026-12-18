/**
 * Brand-level facts. Everything here was taken from MSpeed's own public pages
 * (Facebook: /mspeedph and /mspeedph2, Instagram: @mspeedph) in December 2026.
 * See docs/CONTENT-SOURCES.md for the source of each value and the list of
 * details the owner still needs to confirm.
 */

const DEFAULT_SITE_URL = "http://localhost:3000";

export const site = {
  name: "MSpeed",
  /** The wordmark as it appears on the business's signage and social pages. */
  wordmark: "M Speed",
  descriptor: "Professional Auto Detailing",
  headline: "Protection. Perfected.",
  /** Official tagline, used on nearly every post by the business. */
  tagline: "Trusted since 2016",
  /** Official slogan. */
  motto: "Quality speaks louder than price.",
  established: 2016,
  region: "Pampanga, Philippines",
  description:
    "MSpeed is a professional auto detailing studio in Pampanga, Philippines: self-healing paint protection film, premium nano ceramic and graphene coatings, professional detailing, premium car wash and ceramic window tint. Trusted since 2016.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL).replace(/\/$/, ""),
  phone: {
    display: "0917 583 0942",
    e164: "+639175830942",
  },
  social: {
    facebook: "https://www.facebook.com/mspeedph/",
    instagram: "https://www.instagram.com/mspeedph/",
    /** Messenger deep link derived from the Facebook page username. */
    messenger: "https://m.me/mspeedph",
  },
} as const;

export type Site = typeof site;
