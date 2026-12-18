import type { Metadata } from "next";
import { AboutBand } from "@/components/home/AboutBand";
import { Hero } from "@/components/home/Hero";
import { LocationsContact } from "@/components/home/LocationsContact";
import { Manifesto } from "@/components/home/Manifesto";
import { ProtectionLayers } from "@/components/home/ProtectionLayers";
import { ServicesSection } from "@/components/home/ServicesSection";
import { Showcase } from "@/components/home/Showcase";
import { StudioTeaser } from "@/components/home/StudioTeaser";
import { PageShell } from "@/components/layout/PageShell";
import { JsonLd } from "@/components/ui/JsonLd";
import { branches } from "@/content/locations";
import { branchSchema, organizationSchema } from "@/lib/schema";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function HomePage() {
  return (
    <PageShell>
      <JsonLd data={[organizationSchema(), ...branches.map(branchSchema)]} />
      <Hero />
      <Manifesto />
      <ServicesSection />
      <ProtectionLayers />
      <StudioTeaser />
      <Showcase />
      <AboutBand />
      <LocationsContact />
    </PageShell>
  );
}
