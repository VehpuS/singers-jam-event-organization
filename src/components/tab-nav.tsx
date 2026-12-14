"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleUser, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Tab {
  href: string;
  label: string;
  icon: "events" | "profile";
}

const ICONS: Record<Tab["icon"], LucideIcon> = { events: CalendarDays, profile: CircleUser };

export function isTabActive(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Bottom tab bar on portrait phones, side rail on landscape phones, side
 * navigation on wide screens. Layout only changes through CSS, so rotating
 * keeps the page, scroll position and form input.
 */
export function TabNav({ tabs }: { tabs: Tab[] }) {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className={cn(
        "fixed inset-x-0 bottom-0 z-10 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)]",
        "landscape-phone:inset-x-auto landscape-phone:top-0 landscape-phone:left-0 landscape-phone:w-[76px] landscape-phone:flex-col landscape-phone:justify-center landscape-phone:border-t-0 landscape-phone:border-r landscape-phone:pb-0 landscape-phone:pl-[env(safe-area-inset-left)]",
        "lg:sticky lg:top-0 lg:h-dvh lg:w-auto lg:flex-col lg:justify-start lg:gap-1 lg:border-t-0 lg:border-r lg:px-3 lg:py-4",
      )}
    >
      <span className="hidden px-2.5 pt-1 pb-3 font-bold lg:block">Singer Jam</span>
      {tabs.map((tab) => {
        const active = isTabActive(pathname, tab.href);
        const Icon = ICONS[tab.icon];
        return (
          <Link
            key={tab.href}
            href={tab.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs text-muted-foreground",
              "landscape-phone:flex-none landscape-phone:py-3",
              "lg:min-h-11 lg:flex-none lg:flex-row lg:justify-start lg:gap-2.5 lg:rounded-lg lg:px-2.5 lg:text-base lg:text-foreground",
              active && "font-semibold text-primary lg:bg-accent-soft lg:text-primary",
            )}
          >
            <Icon aria-hidden className="size-6 lg:size-5" />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
