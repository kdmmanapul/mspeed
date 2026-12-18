"use client";

import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";

/** Shown when a page in the site fails to render. The header and footer stay in place. */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="content" tabIndex={-1} className="on-dark flex min-h-svh flex-col justify-end bg-navy text-white outline-none">
      <div className="shell pb-[clamp(3rem,7vw,6rem)] pt-[calc(var(--header-h)+4rem)]">
        <p className="eyebrow mb-8 flex items-center gap-2.5 text-sky">
          <span aria-hidden="true" className="size-1.5 bg-lane" />
          Something went wrong
        </p>
        <h1 className="display max-w-[14ch] text-display">That did not load.</h1>
        <p className="mt-8 max-w-[44ch] text-lead text-pearl">
          The page hit a problem on our side. Try it again; if it keeps happening, the studio is still a call or a message away.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button size="lg" onClick={() => retry()}>
            Try again
          </Button>
          <ButtonLink href="/" variant="outline-light" size="lg">
            Back to the start
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
