import type { Metadata, Viewport } from "next";
import { Archivo, Geist_Mono } from "next/font/google";
import { InlineScript } from "@/components/ui/InlineScript";
import { site } from "@/content/site";
import "./globals.css";

/** One variable family does all the work: expanded for display, normal for text. */
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Paint Protection Film, Ceramic Coating and Detailing in Pampanga`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "MSpeed",
    "M Speed Pampanga",
    "paint protection film Pampanga",
    "PPF San Fernando Pampanga",
    "ceramic coating Pampanga",
    "graphene coating Pampanga",
    "car detailing Angeles City",
    "ceramic window tint Pampanga",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_PH",
    title: `${site.name} | ${site.headline}`,
    description: site.description,
    url: "/",
  },
  twitter: { card: "summary_large_image", title: `${site.name} | ${site.headline}`, description: site.description },
  formatDetection: { telephone: true, address: true },
};

export const viewport: Viewport = {
  themeColor: "#0d1e3f",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

/**
 * Flags JavaScript and motion support on <html> before first paint, so reveal
 * animations can start hidden without a flash and without hiding content from
 * visitors who have no script or prefer reduced motion. The "ready" class is a
 * failsafe: anything still waiting on a script after 3.5 s is shown.
 */
const bootScript = `(function(){var d=document.documentElement;d.classList.add("js");try{if(window.matchMedia("(prefers-reduced-motion: no-preference)").matches)d.classList.add("motion")}catch(e){}setTimeout(function(){d.classList.add("ready")},3500)})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-PH" className={`${archivo.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
      <body className="min-h-dvh bg-pearl text-ink">
        <InlineScript html={bootScript} />
        {children}
      </body>
    </html>
  );
}
