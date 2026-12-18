"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Close } from "@/components/ui/Icons";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  eyebrow: string;
  title: string;
  children: ReactNode;
}

/** Modal built on the native <dialog>: focus trapping, Escape and inert background come from the browser. */
export function Dialog({ open, onClose, eyebrow, title, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="studio-dialog"
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === ref.current) onClose();
      }}
    >
      {open ? (
        <div className="p-6 sm:p-9">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="eyebrow text-electric">{eyebrow}</p>
              <h2 id={titleId} className="display mt-3 text-[1.9rem] sm:text-[2.3rem]">
                {title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center text-ink transition-colors hover:text-electric"
            >
              <Close size={18} />
            </button>
          </div>
          <div className="mt-7">{children}</div>
        </div>
      ) : null}
    </dialog>
  );
}
