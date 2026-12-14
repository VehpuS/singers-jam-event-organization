"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface HelpHeadingProps {
  /** Heading id, for `aria-labelledby` on the section. */
  id?: string;
  title: string;
  /** The explanation shown under the heading when the info button is pressed. */
  children: React.ReactNode;
  as?: "h2" | "h3";
  className?: string;
}

/**
 * A section heading with an info button that shows or hides a short
 * explanation below it. A disclosure rather than a hover tooltip, so it works
 * the same with touch, keyboard and screen readers.
 */
export function HelpHeading({ id, title, children, as: Tag = "h2", className }: HelpHeadingProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <div className="flex items-center gap-1">
        <Tag id={id} className="text-lg font-semibold">
          {title}
        </Tag>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`About ${title.toLowerCase()}`}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            "-my-2 inline-flex size-11 items-center justify-center rounded-full text-muted-foreground hover:bg-accent-soft hover:text-primary",
            open && "text-primary",
          )}
        >
          <Info aria-hidden className="size-5" />
        </button>
      </div>
      <div
        id={panelId}
        hidden={!open}
        className="rounded-lg bg-accent-soft px-3 py-2 text-sm leading-relaxed text-foreground [&_p+p]:mt-2"
      >
        {children}
      </div>
    </div>
  );
}
