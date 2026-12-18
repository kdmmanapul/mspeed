import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight } from "@/components/ui/Icons";
import { primaryNav } from "@/content/navigation";

/** Body of the 404 page, shared by the site-wide and in-section not-found routes. */
export function NotFoundContent() {
  return (
    <main id="content" tabIndex={-1} className="on-dark relative isolate flex min-h-svh flex-col justify-end overflow-hidden bg-navy text-white outline-none">
      <div className="hex-field pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black,transparent_80%)]" aria-hidden="true" />
      <p
        aria-hidden="true"
        className="slant pointer-events-none absolute -right-[4vw] top-[12vh] -z-10 select-none text-[46vw] font-extrabold leading-none tracking-[-0.05em] text-white/[0.05]"
      >
        404
      </p>

      <div className="shell pb-[clamp(3rem,7vw,6rem)] pt-[calc(var(--header-h)+4rem)]">
        <p className="eyebrow mb-8 flex items-center gap-2.5 text-sky">
          <span aria-hidden="true" className="size-1.5 bg-electric" />
          Error 404
        </p>
        <h1 className="display max-w-[14ch] text-display">This bay is empty.</h1>
        <p className="mt-8 max-w-[44ch] text-lead text-pearl">The page you were looking for has moved or never existed. Everything else is where you left it.</p>

        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href="/" size="lg">
            Back to the start
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline-light" size="lg">
            Request a quote
          </ButtonLink>
        </div>

        <nav aria-label="Site sections" className="rule mt-14 pt-6">
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {primaryNav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="link-line inline-flex items-center gap-1.5 text-sm">
                  {item.label} <ArrowUpRight size={12} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
