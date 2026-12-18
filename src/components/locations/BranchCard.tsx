import Link from "next/link";
import { ArrowUpRight, Chat, Phone, Pin } from "@/components/ui/Icons";
import type { Branch } from "@/content/locations";
import { cn } from "@/lib/cn";
import { messengerLink, telLink } from "@/lib/messenger";

interface BranchCardProps {
  branch: Branch;
  index: number;
  /** Link the heading to the branch page (off on the branch page itself). */
  linked?: boolean;
  className?: string;
}

const action =
  "group flex items-center justify-between gap-4 border-t border-ink/15 py-4 text-[0.95rem] font-medium transition-colors duration-300 hover:text-electric";

/** Address and every way to reach one branch. Only details MSpeed publishes are shown. */
export function BranchCard({ branch, index, linked = true, className }: BranchCardProps) {
  const greeting = `Hello ${branch.name}, I would like to ask about your services.`;

  return (
    <article className={cn("flex flex-col bg-white p-6 shadow-[inset_0_0_0_1px_rgb(7_15_32/0.08)] sm:p-9", className)}>
      <p className="eyebrow flex items-center justify-between text-steel">
        <span className="text-electric">Branch 0{index + 1}</span>
        <span>Pampanga</span>
      </p>
      <h3 className="display mt-6 text-heading">
        {linked ? (
          <Link href={`/locations/${branch.slug}`} className="link-line">
            {branch.city}
          </Link>
        ) : (
          branch.city
        )}
      </h3>
      <address className="mt-5 text-[1.05rem] not-italic leading-relaxed text-slate">
        {branch.address.map((line) => (
          <span key={line} className="block">
            {line}
          </span>
        ))}
      </address>

      <ul className="mt-8 border-b border-ink/15">
        <li>
          <a href={telLink(branch.phone.e164)} className={action}>
            <span className="flex items-center gap-3">
              <Phone size={16} className="text-electric" />
              Call {branch.phone.display}
            </span>
            <ArrowUpRight size={14} className="opacity-40 transition-opacity group-hover:opacity-100" />
          </a>
        </li>
        <li>
          <a href={messengerLink(greeting, branch.messenger)} target="_blank" rel="noopener noreferrer" className={action}>
            <span className="flex items-center gap-3">
              <Chat size={16} className="text-electric" />
              Message this branch on Messenger
            </span>
            <ArrowUpRight size={14} className="opacity-40 transition-opacity group-hover:opacity-100" />
          </a>
        </li>
        <li>
          <a href={branch.googleMapsUrl} target="_blank" rel="noopener noreferrer" className={action}>
            <span className="flex items-center gap-3">
              <Pin size={16} className="text-electric" />
              Directions in Google Maps
            </span>
            <ArrowUpRight size={14} className="opacity-40 transition-opacity group-hover:opacity-100" />
          </a>
        </li>
        <li>
          <a href={branch.wazeUrl} target="_blank" rel="noopener noreferrer" className={action}>
            <span className="flex items-center gap-3">
              <Pin size={16} className="text-electric" />
              Open in Waze
            </span>
            <ArrowUpRight size={14} className="opacity-40 transition-opacity group-hover:opacity-100" />
          </a>
        </li>
      </ul>

      <p className="mt-5 text-sm text-steel">
        In Waze, search for &ldquo;{branch.wazeSearchName}&rdquo;. Message or call ahead to confirm opening hours and to book a slot.
      </p>
      {linked ? (
        <Link href={`/locations/${branch.slug}`} className="link-line mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-royal">
          Branch details <ArrowUpRight size={13} />
        </Link>
      ) : null}
    </article>
  );
}
