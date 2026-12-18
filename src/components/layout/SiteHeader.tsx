"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { primaryNav } from "@/content/navigation";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { messengerLink, telLink } from "@/lib/messenger";
import { lockScroll } from "./SmoothScroll";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Inline navigation with the current section marked. Reads the URL, so it sits behind Suspense. */
function DesktopLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="hidden items-center gap-8 xl:flex 2xl:gap-10">
      {primaryNav.slice(0, 5).map((item) => {
        const active = pathname ? isActive(pathname, item.href) : false;
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn("link-line wide text-[0.72rem] font-medium uppercase tracking-[0.1em]", active && "!bg-[length:100%_1px]")}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ActiveDesktopLinks() {
  return <DesktopLinks pathname={usePathname()} />;
}

/** Closes the menu after a navigation completes. */
function CloseOnNavigate({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  const previous = useRef(pathname);
  useEffect(() => {
    if (previous.current !== pathname) {
      previous.current = pathname;
      onNavigate();
    }
  }, [pathname, onNavigate]);
  return null;
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  const close = useCallback(() => setOpen(false), []);

  // Solid bar once the page has scrolled; tucks away on the way down, returns on the way up.
  // The bar reacts to distance travelled in one direction, never to speed: a scroll that is
  // slowing down is still going the same way, and must not bring the bar back.
  useEffect(() => {
    const el = header.current;
    if (!el) return;
    const KEEP_UNTIL = 480; // always shown this close to the top
    const HIDE_AFTER = 56; // travelled down since the last turn
    const SHOW_AFTER = 28; // travelled up since the last turn
    const position = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return Math.min(Math.max(window.scrollY, 0), Math.max(max, 0)); // ignores rubber-band overscroll
    };
    let last = position();
    let turn = last; // where the current direction began
    let direction = 0;
    let hidden = false;
    let frame = 0;
    const setHidden = (next: boolean) => {
      if (next === hidden) return;
      hidden = next;
      el.toggleAttribute("data-hidden", next);
    };
    const update = () => {
      frame = 0;
      const y = position();
      el.toggleAttribute("data-scrolled", y > 24);
      if (y !== last) {
        const now = y > last ? 1 : -1;
        if (now !== direction) {
          direction = now;
          turn = last;
        }
        if (y <= KEEP_UNTIL) setHidden(false);
        else if (y - turn > HIDE_AFTER) setHidden(true);
        else if (turn - y > SHOW_AFTER) setHidden(false);
        last = y;
      }
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    lockScroll(open);
    document.getElementById("content")?.toggleAttribute("inert", open);
    if (!open) return;
    const focusTimer = window.setTimeout(() => firstLink.current?.focus(), 350);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
      document.getElementById("content")?.removeAttribute("inert");
    };
  }, [open]);

  return (
    <header
      ref={header}
      data-open={open ? "" : undefined}
      style={{ viewTransitionName: "site-header" }}
      className={cn(
        "group/header fixed inset-x-0 top-0 z-50 text-white transition-[transform,color,background-color] duration-700 ease-expo",
        "data-[hidden]:-translate-y-full data-[open]:!translate-y-0",
        "data-[scrolled]:bg-pearl data-[scrolled]:text-ink data-[scrolled]:shadow-[0_1px_0_rgb(13_30_63/0.08)]",
        "data-[open]:!bg-transparent data-[open]:!text-white data-[open]:!shadow-none",
      )}
    >
      <Suspense fallback={null}>
        <CloseOnNavigate onNavigate={close} />
      </Suspense>

      <div className="shell relative z-[2] flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link href="/" aria-label="MSpeed home" className="text-[0.82rem] sm:text-[0.9rem]" onClick={close}>
          <Logo />
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-4 sm:gap-6">
          <Suspense fallback={<DesktopLinks pathname={null} />}>
            <ActiveDesktopLinks />
          </Suspense>

          <ButtonLink
            href="/contact"
            size="md"
            variant="primary"
            className="max-sm:hidden group-data-[open]/header:invisible xl:ml-4"
          >
            Request a quote
          </ButtonLink>

          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
            className="flex h-12 shrink-0 items-center gap-3 xl:hidden"
          >
            <span className="wide text-[0.72rem] font-medium uppercase tracking-[0.1em]">{open ? "Close" : "Menu"}</span>
            <span aria-hidden="true" className="relative block h-3 w-7">
              <span
                className={cn(
                  "absolute inset-x-0 top-0 h-px bg-current transition-transform duration-500 ease-expo",
                  open && "translate-y-[5.5px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute inset-x-0 bottom-0 h-px bg-current transition-transform duration-500 ease-expo",
                  open && "-translate-y-[5.5px] -rotate-45",
                )}
              />
            </span>
          </button>
        </nav>
      </div>

      {/* Full-screen menu: a navy sheet that wipes down from the header. */}
      <div
        id="site-menu"
        inert={!open}
        className={cn(
          "on-dark fixed inset-0 z-[1] flex h-dvh flex-col bg-navy text-white transition-[clip-path] duration-[900ms] ease-quart xl:hidden",
          open ? "[clip-path:inset(0_0_0_0)]" : "pointer-events-none [clip-path:inset(0_0_100%_0)]",
        )}
      >
        <div className="hex-field pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div data-lenis-prevent className="shell relative flex flex-1 flex-col justify-between overflow-y-auto pb-8 pt-[calc(var(--header-h)+1.5rem)]">
          <ul className="flex flex-col">
            {primaryNav.map((item, index) => (
              <li key={item.href} className="rule overflow-hidden first:border-t-0">
                <Link
                  ref={index === 0 ? firstLink : undefined}
                  href={item.href}
                  onClick={close}
                  className={cn(
                    "group flex items-baseline justify-between gap-4 py-[clamp(0.7rem,2.2vh,1.4rem)] transition-[transform,opacity] duration-[900ms] ease-expo",
                    open ? "translate-y-0 opacity-100" : "translate-y-full opacity-0",
                  )}
                  style={{ transitionDelay: open ? `${180 + index * 60}ms` : "0ms" }}
                >
                  <span className="flex items-baseline gap-4">
                    <span className="eyebrow text-frost">{String(index + 1).padStart(2, "0")}</span>
                    <span className="display text-[clamp(1.9rem,8.5vw,4rem)]">{item.label}</span>
                  </span>
                  <span className="hidden text-sm text-frost sm:block">{item.note}</span>
                </Link>
              </li>
            ))}
          </ul>

          <div
            className={cn(
              "mt-10 grid gap-6 transition-opacity duration-700 sm:grid-cols-2",
              open ? "opacity-100 delay-500" : "opacity-0",
            )}
          >
            <div className="flex flex-col gap-2">
              <span className="eyebrow text-frost">Talk to the studio</span>
              <a href={telLink(site.phone.e164)} className="display text-2xl">
                {site.phone.display}
              </a>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-2 text-sm">
              <a href={messengerLink()} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5">
                Messenger <ArrowUpRight size={13} />
              </a>
              <a href={site.social.facebook} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5">
                Facebook <ArrowUpRight size={13} />
              </a>
              <a href={site.social.instagram} target="_blank" rel="noopener noreferrer" className="link-line inline-flex items-center gap-1.5">
                Instagram <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
