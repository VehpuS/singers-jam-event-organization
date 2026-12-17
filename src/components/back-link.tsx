import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** "‹ Songs" above a page title, back to the page this one sits under. */
export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="-ml-2 inline-flex min-h-11 items-center gap-0.5 self-start pr-2 text-primary"
    >
      <ChevronLeft aria-hidden className="size-5" />
      {label}
    </Link>
  );
}
