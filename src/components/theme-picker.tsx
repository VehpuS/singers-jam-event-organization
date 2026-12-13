"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "Auto" },
] as const;

const noop = () => () => {};

/** Segmented Light / Dark / Auto control. The choice is stored on this device only. */
export function ThemePicker() {
  const { theme, setTheme } = useTheme();
  // The stored theme is only known in the browser; render no selection on the server.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
  const current = mounted ? (theme ?? "system") : null;

  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="flex rounded-[10px] bg-neutral-soft p-[3px]"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={current === o.value}
          onClick={() => setTheme(o.value)}
          className={cn(
            "min-h-11 flex-1 rounded-lg px-1 text-[15px]",
            current === o.value && "bg-surface font-semibold shadow-[0_1px_3px_var(--shadow)]",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
