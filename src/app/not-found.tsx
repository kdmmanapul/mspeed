import type { Metadata } from "next";
import { NotFoundContent } from "@/components/sections/NotFoundContent";
import SiteLayout from "./(site)/layout";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Addresses that match no route at all still get the site's header and footer. */
export default function NotFound() {
  return (
    <SiteLayout>
      <NotFoundContent />
    </SiteLayout>
  );
}
