import { branches, type Branch } from "@/content/locations";
import { services, type Service } from "@/content/services";
import { site } from "@/content/site";

/**
 * schema.org payloads. Only published facts go in: no opening hours, ratings,
 * prices or map coordinates, because MSpeed has not published them.
 */

const abs = (path: string) => `${site.url}${path}`;
const ORGANIZATION_ID = abs("/#organization");

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: site.name,
    alternateName: site.wordmark,
    url: site.url,
    description: site.description,
    slogan: site.motto,
    foundingDate: String(site.established),
    telephone: site.phone.e164,
    areaServed: { "@type": "AdministrativeArea", name: site.region },
    sameAs: [site.social.facebook, site.social.instagram, ...branches.map((branch) => branch.facebook)].filter(
      (url, index, all) => all.indexOf(url) === index,
    ),
  };
}

export function branchSchema(branch: Branch) {
  return {
    "@context": "https://schema.org",
    "@type": "AutomotiveBusiness",
    "@id": abs(`/locations/${branch.slug}#business`),
    name: branch.name,
    url: abs(`/locations/${branch.slug}`),
    telephone: branch.phone.e164,
    parentOrganization: { "@id": ORGANIZATION_ID },
    address: {
      "@type": "PostalAddress",
      streetAddress: branch.address[0],
      addressLocality: branch.city,
      addressRegion: "Pampanga",
      addressCountry: "PH",
    },
    sameAs: [branch.facebook],
    makesOffer: services.map((service) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name: service.name, url: abs(`/services/${service.slug}`) },
    })),
  };
}

export function serviceSchema(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.name,
    serviceType: service.name,
    description: service.summary,
    url: abs(`/services/${service.slug}`),
    provider: { "@id": ORGANIZATION_ID },
    areaServed: { "@type": "AdministrativeArea", name: site.region },
  };
}

export function faqSchema(service: Service) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.questions.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}
