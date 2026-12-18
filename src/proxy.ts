import { NextResponse, type NextRequest } from "next/server";
import { branches } from "@/content/locations";
import { services } from "@/content/services";

/**
 * Service and branch pages are prerendered, and their responses start
 * streaming with a 200 before the page can say "not found". Checking the slug
 * here, before rendering, lets an unknown address answer with a real 404.
 */
const known: Record<string, ReadonlySet<string>> = {
  services: new Set(services.map((service) => service.slug)),
  locations: new Set(branches.map((branch) => branch.slug)),
};

export function proxy(request: NextRequest) {
  const [, section, slug] = request.nextUrl.pathname.split("/");
  if (slug && known[section] && !known[section].has(slug)) {
    // No route matches this path, so the app's own not-found page is served with a 404 status.
    return NextResponse.rewrite(new URL("/_/not-found", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/services/:slug", "/locations/:slug"],
};
