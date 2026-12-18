import type { Metadata } from "next";
import { ViewTransition } from "react";
import { site } from "@/content/site";
import { StudioApp } from "@/features/studio/ui/StudioApp";

export const metadata: Metadata = {
  title: "Design Studio: 3D paint, PPF and tint visualiser",
  description:
    "Explore paint colours and finishes, paint protection film coverage, vinyl wraps, stripes, decals and window tint on a 3D vehicle, then send the configuration to MSpeed for a quotation. Previews are illustrative.",
  alternates: { canonical: "/studio" },
  openGraph: {
    title: `${site.name} Design Studio`,
    description: "A 3D studio for exploring paint, protection film, wraps, graphics and tint before you ask for a quotation.",
    url: "/studio",
  },
};

export default function StudioPage() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="content" className="bg-ink">
        <h1 className="sr-only">{site.name} Design Studio: explore paint, paint protection film, wraps, graphics and window tint in 3D</h1>
        <StudioApp />
        <noscript>
          <p className="p-8 text-white">
            The Design Studio needs JavaScript. You can still request a quotation from {site.name} on {site.phone.display}.
          </p>
        </noscript>
      </main>
    </ViewTransition>
  );
}
