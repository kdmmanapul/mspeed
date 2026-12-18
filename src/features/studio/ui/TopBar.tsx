"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { useVehicle } from "../store/studio-store";
import { BookmarkIcon, DownloadIcon, ResetIcon, ShareIcon } from "./icons";

interface TopBarProps {
  canRender: boolean;
  onReset: () => void;
  onDesigns: () => void;
  onShare: () => void;
  onDownload: () => void;
  onQuote: () => void;
}

function BarButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="eyebrow inline-flex h-10 items-center gap-2.5 px-2.5 text-frost transition-colors duration-300 hover:text-white disabled:opacity-35 sm:px-3"
    >
      {children}
      <span className="hidden xl:inline">{label}</span>
    </button>
  );
}

export function TopBar({ canRender, onReset, onDesigns, onShare, onDownload, onQuote }: TopBarProps) {
  const vehicle = useVehicle();
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/10 pl-4 pr-2 sm:pl-6 lg:h-16 lg:pr-0">
      <div className="flex min-w-0 items-center gap-4 lg:gap-5">
        <Link href="/" className="shrink-0 text-[0.62rem] text-white lg:text-[0.68rem]" title="Back to the MSpeed site">
          <Logo />
        </Link>
        <span aria-hidden="true" className="hidden h-5 w-px bg-white/15 sm:block" />
        <p className="eyebrow hidden truncate text-pearl sm:block">
          Design Studio <span className="text-steel">/ {vehicle.name}</span>
        </p>
      </div>

      <div className="flex items-center">
        <BarButton label="Reset" onClick={onReset}>
          <ResetIcon size={15} />
        </BarButton>
        <BarButton label="Designs" onClick={onDesigns}>
          <BookmarkIcon size={15} />
        </BarButton>
        <BarButton label="Share" onClick={onShare}>
          <ShareIcon size={15} />
        </BarButton>
        <BarButton label="Download" onClick={onDownload} disabled={!canRender}>
          <DownloadIcon size={15} />
        </BarButton>
        <button
          type="button"
          onClick={onQuote}
          className="btn wide ml-3 hidden h-16 w-[26rem] items-center justify-between bg-electric px-7 text-[0.74rem] font-semibold uppercase tracking-[0.06em] text-white [--btn-fill:#fff] hover:text-ink focus-visible:text-ink lg:inline-flex"
        >
          <span>Request a quote</span>
          <ArrowUpRight size={15} className="btn-arrow" />
        </button>
      </div>
    </header>
  );
}
