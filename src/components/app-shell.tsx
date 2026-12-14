import { TabNav, type Tab } from "./tab-nav";

const TABS: Tab[] = [
  { href: "/", label: "Events", icon: "events" },
  { href: "/profile", label: "Profile", icon: "profile" },
];

/** The frame for signed-in pages: navigation plus one centred column of content. */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh landscape-phone:pl-[76px] lg:grid lg:grid-cols-[220px_1fr]">
      <TabNav tabs={TABS} />
      <main className="mx-auto w-full max-w-xl px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-28 landscape-phone:max-w-4xl landscape-phone:pb-6 lg:max-w-3xl lg:px-8 lg:pt-8 lg:pb-10">
        {children}
      </main>
    </div>
  );
}

/**
 * Vertical flow of a page's sections. On a landscape phone the sections flow
 * into two columns, because the screen is short and wide.
 */
export function PageStack({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-[22px] landscape-phone:block landscape-phone:columns-2 landscape-phone:gap-4 landscape-phone:*:mb-4 landscape-phone:*:break-inside-avoid">
      {children}
    </div>
  );
}
