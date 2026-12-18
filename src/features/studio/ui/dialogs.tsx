"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button, ButtonAnchor } from "@/components/ui/Button";
import { Check, Phone } from "@/components/ui/Icons";
import { branches } from "@/content/locations";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { formatDate } from "@/lib/format";
import { messengerLink, telLink } from "@/lib/messenger";
import { buildQuoteMessage } from "@/lib/quote";
import { SHARE_PARAM, buildShareUrl, encodeConfig } from "../lib/config";
import { PREVIEW_DISCLAIMER } from "../lib/device";
import { summarize, summaryLines } from "../lib/summary";
import { useStudio, useVehicle } from "../store/studio-store";
import { Dialog } from "./Dialog";
import { CopyIcon } from "./icons";

const field =
  "h-12 w-full border border-ink/20 bg-white px-4 text-[0.95rem] text-ink placeholder:text-steel focus:border-electric focus:outline-none focus-visible:outline-none";

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function useCopied() {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(timer);
  }, [copied]);
  return [copied, setCopied] as const;
}

function useShareUrl(open: boolean) {
  const config = useStudio((state) => state.config);
  return useMemo(() => (open && typeof window !== "undefined" ? buildShareUrl(config, window.location.origin) : ""), [config, open]);
}

/* ------------------------------------------------------------------ share */

export function ShareDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const url = useShareUrl(open);
  const hasUploads = useStudio((state) => state.config.decals.some((decal) => decal.source === "upload"));
  const [copied, setCopied] = useCopied();
  const [failed, setFailed] = useState(false);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <Dialog open={open} onClose={onClose} eyebrow="Share" title="Send this design">
      <p className="max-w-[46ch] text-[0.95rem] text-slate">
        The link holds the design itself: paint, film, wrap, graphics, tint and lighting. Anyone who opens it sees the same car.
      </p>
      <label className="mt-6 block">
        <span className="eyebrow mb-2 block text-steel">Link</span>
        <input readOnly value={url} onFocus={(event) => event.currentTarget.select()} className={cn(field, "font-mono text-[0.78rem]")} />
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button
          variant="ink"
          onClick={async () => {
            const ok = await copyText(url);
            setCopied(ok);
            setFailed(!ok);
          }}
        >
          {copied ? "Link copied" : "Copy link"}
        </Button>
        {canShare ? (
          <Button
            variant="outline"
            onClick={() => {
              void navigator.share({ title: "MSpeed Design Studio", text: "A design from the MSpeed Design Studio.", url }).catch(() => undefined);
            }}
          >
            Share with an app
          </Button>
        ) : null}
      </div>
      <p className="mt-4 min-h-5 text-[0.85rem] text-slate" role="status">
        {failed ? "Copying was blocked by the browser. Select the link above and copy it manually." : null}
        {hasUploads && !failed ? "Artwork you uploaded stays on this device and is not part of the link." : null}
      </p>
    </Dialog>
  );
}

/* ---------------------------------------------------------------- designs */

export function DesignsDialog({ open, onClose, onLoaded }: { open: boolean; onClose: () => void; onLoaded: (name: string) => void }) {
  const vehicle = useVehicle();
  const saved = useStudio((state) => state.saved);
  const saveDesign = useStudio((state) => state.saveDesign);
  const deleteDesign = useStudio((state) => state.deleteDesign);
  const loadConfig = useStudio((state) => state.loadConfig);
  const [name, setName] = useState("");

  return (
    <Dialog open={open} onClose={onClose} eyebrow="Saved designs" title="Keep this one">
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(event) => {
          event.preventDefault();
          saveDesign(name);
          setName("");
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Design name</span>
          <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} placeholder="Name this design" className={field} />
        </label>
        <Button type="submit" variant="ink">
          Save design
        </Button>
      </form>
      <p className="mt-3 text-[0.85rem] text-slate">Saved in this browser only. Up to eight designs are kept.</p>

      <div className="mt-8">
        <h3 className="eyebrow text-steel">On this device</h3>
        {saved.length === 0 ? (
          <p className="mt-4 border-t border-ink/15 pt-5 text-[0.95rem] text-slate">Nothing saved yet.</p>
        ) : (
          <ul className="mt-4 border-b border-ink/15">
            {saved.map((design) => {
              const summary = summarize(design.config, vehicle);
              return (
                <li key={design.id} className="flex items-center gap-4 border-t border-ink/15 py-4">
                  <span aria-hidden="true" className="size-8 shrink-0 rounded-full border border-ink/15" style={{ backgroundColor: design.config.paint.color }} />
                  <span className="min-w-0 flex-1">
                    <span className="wide block truncate text-[0.85rem] font-semibold uppercase tracking-[0.03em]">{design.name}</span>
                    <span className="mt-0.5 block truncate text-[0.8rem] text-slate">
                      {summary.paint}
                      {design.savedAt ? ` · ${formatDate(new Date(design.savedAt).toISOString().slice(0, 10))}` : ""}
                    </span>
                  </span>
                  <button
                    type="button"
                    className="eyebrow underline decoration-ink/30 underline-offset-4 hover:decoration-electric"
                    onClick={() => {
                      loadConfig(design.config);
                      onLoaded(design.name);
                      onClose();
                    }}
                  >
                    Open
                  </button>
                  <button
                    type="button"
                    className="eyebrow text-steel underline decoration-ink/20 underline-offset-4 hover:text-ink"
                    onClick={() => deleteDesign(design.id)}
                    aria-label={`Delete ${design.name}`}
                  >
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </Dialog>
  );
}

/* ------------------------------------------------------------------ quote */

export function QuoteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const vehicle = useVehicle();
  const config = useStudio((state) => state.config);
  const url = useShareUrl(open);
  const [branch, setBranch] = useState(branches[0].slug);
  const [car, setCar] = useState("");
  const [copied, setCopied] = useCopied();

  const summary = useMemo(() => summarize(config, vehicle), [config, vehicle]);
  const lines = summaryLines(summary);
  const chosen = branches.find((item) => item.slug === branch) ?? branches[0];
  const message = buildQuoteMessage({ vehicle: car, branch, design: { lines, url } });
  const formHref = `/contact?${SHARE_PARAM}=${open ? encodeConfig(config) : ""}&branch=${branch}`;

  const rows: [string, string][] = [
    ["Paint", summary.paint],
    ["Protection film", summary.ppf],
    ...(summary.wrap ? ([["Vinyl wrap", summary.wrap]] as [string, string][]) : []),
    ...(summary.graphics ? ([["Graphics", summary.graphics]] as [string, string][]) : []),
    ["Window tint", summary.tint],
  ];

  return (
    <Dialog open={open} onClose={onClose} eyebrow="Request a quote" title="Send it to the studio">
      <dl className="border-b border-ink/15">
        {rows.map(([label, value]) => (
          <div key={label} className="grid grid-cols-[8.5rem_1fr] gap-4 border-t border-ink/15 py-3 text-[0.9rem]">
            <dt className="eyebrow pt-1 text-steel">{label}</dt>
            <dd className="text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <label className="mt-6 block">
        <span className="eyebrow mb-2 block text-steel">Your car (make, model, year)</span>
        <input value={car} onChange={(event) => setCar(event.target.value)} maxLength={120} autoComplete="off" placeholder="e.g. Toyota Fortuner 2024" className={field} />
      </label>

      <fieldset className="mt-6">
        <legend className="eyebrow mb-2 text-steel">Branch</legend>
        <div className="grid gap-px bg-ink/15 p-px sm:grid-cols-2">
          {branches.map((item) => (
            <label
              key={item.slug}
              className="flex cursor-pointer items-start gap-3 bg-pearl p-4 transition-colors has-[:checked]:bg-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-electric"
            >
              <input type="radio" name="studio-branch" value={item.slug} checked={branch === item.slug} onChange={() => setBranch(item.slug)} className="peer sr-only" />
              <span aria-hidden="true" className="mt-0.5 grid size-4 shrink-0 place-items-center border border-ink/30 text-white peer-checked:border-electric peer-checked:bg-electric">
                {branch === item.slug ? <Check size={11} strokeWidth={2.4} /> : null}
              </span>
              <span>
                <span className="wide block text-[0.8rem] font-semibold uppercase tracking-[0.04em]">{item.city}</span>
                <span className="mt-1 block text-[0.8rem] leading-snug text-slate">{item.address[0]}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="mt-7 grid gap-3 sm:grid-cols-2">
        <ButtonAnchor href={messengerLink(message, chosen.messenger)} variant="primary">
          Send on Messenger
        </ButtonAnchor>
        <Button
          variant="outline"
          onClick={async () => {
            setCopied(await copyText(message));
          }}
        >
          <span className="flex items-center gap-3">
            <CopyIcon size={14} />
            {copied ? "Summary copied" : "Copy summary"}
          </span>
        </Button>
      </div>
      <p className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.88rem] text-slate">
        <a href={telLink(chosen.phone.e164)} className="link-line inline-flex items-center gap-2 text-ink">
          <Phone size={14} />
          Call {chosen.phone.display}
        </a>
        <Link href={formHref} className="link-line text-ink">
          Use the full quote form
        </Link>
      </p>
      <p className="mt-6 border-t border-ink/15 pt-4 text-[0.8rem] leading-relaxed text-steel" role="note">
        {PREVIEW_DISCLAIMER} Messenger opens with this summary ready to send to {site.name}; if it arrives empty, paste the copied summary.
      </p>
    </Dialog>
  );
}
