import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SmoothScroll } from "@/components/layout/SmoothScroll";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <SmoothScroll>
      <a
        href="#content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 bg-ink px-4 py-3 text-sm text-white transition-transform focus-visible:translate-y-0"
      >
        Skip to content
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
    </SmoothScroll>
  );
}
