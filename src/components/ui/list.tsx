import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Grouped list from the calm mobile pattern: rows in one rounded surface,
// details one tap deeper (rows ending in a chevron).

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <h2 className="mx-1 mb-1.5 text-[13px] font-normal text-muted-foreground">{children}</h2>;
}

export function List({ className, ...props }: React.ComponentProps<"ul">) {
  return (
    <ul
      className={cn("divide-y divide-border overflow-hidden rounded-lg bg-surface", className)}
      {...props}
    />
  );
}

interface RowProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  href?: string;
}

export function ListRow({ title, subtitle, trailing, href }: RowProps) {
  const body = (
    <>
      <span className="min-w-0 flex-1">
        <span className="block leading-snug">{title}</span>
        {subtitle && (
          <span className="mt-0.5 block text-sm leading-snug text-muted-foreground">
            {subtitle}
          </span>
        )}
      </span>
      {trailing && (
        <span className="text-[15px] whitespace-nowrap text-muted-foreground">{trailing}</span>
      )}
      {href && <ChevronRight aria-hidden className="size-5 text-muted-foreground" />}
    </>
  );
  const cls = "flex min-h-13 items-center gap-3 px-3.5 py-3";
  return (
    <li>
      {href ? (
        <Link href={href} className={cn(cls, "hover:bg-neutral-soft")}>
          {body}
        </Link>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}
