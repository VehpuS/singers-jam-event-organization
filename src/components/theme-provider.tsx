"use client";

import { ThemeProvider as NextThemes } from "next-themes";

/** Light, Dark or Auto (follows the device), remembered on this device. */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemes attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      {children}
    </NextThemes>
  );
}
