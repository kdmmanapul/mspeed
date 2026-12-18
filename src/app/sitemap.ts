import type { MetadataRoute } from "next";
import { branches } from "@/content/locations";
import { services } from "@/content/services";
import { site } from "@/content/site";

type Entry = MetadataRoute.Sitemap[number];

const page = (path: string, priority: number, changeFrequency: Entry["changeFrequency"] = "monthly"): Entry => ({
  url: `${site.url}${path}`,
  changeFrequency,
  priority,
});

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    page("", 1, "weekly"),
    page("/services", 0.9),
    ...services.map((service) => page(`/services/${service.slug}`, 0.8)),
    page("/studio", 0.8),
    page("/projects", 0.7, "weekly"),
    page("/locations", 0.8),
    ...branches.map((branch) => page(`/locations/${branch.slug}`, 0.8)),
    page("/about", 0.6),
    page("/contact", 0.7),
    page("/credits", 0.2, "yearly"),
  ];
}
