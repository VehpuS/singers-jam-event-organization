"use client";

import { createContext, useCallback, useContext, useId, useRef } from "react";
import { ChevronRight } from "lucide-react";

/**
 * A bottom sheet (centred dialog on wide screens) built on the native modal
 * <dialog>: Esc and the back gesture close it, focus stays inside while it is
 * open and returns to the row that opened it. It always has a visible Cancel.
 */

const SheetContext = createContext<{ close: () => void }>({ close: () => {} });

/** Lets content inside a sheet close it, for example after a successful save. */
export function useSheet() {
  return useContext(SheetContext);
}

interface SheetRowProps {
  /** Row label, e.g. "Display name". Also the sheet's title. */
  title: string;
  /** Current value shown at the end of the row. */
  value?: React.ReactNode;
  children: React.ReactNode;
}

/** A list row ending in a chevron that opens a sheet. Put it inside <List>. */
export function SheetRow({ title, value, children }: SheetRowProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const close = useCallback(() => ref.current?.close(), []);

  return (
    <li>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-haspopup="dialog"
        className="flex min-h-13 w-full items-center gap-3 px-3.5 py-3 text-left hover:bg-neutral-soft"
      >
        <span className="min-w-0 flex-1 leading-snug">{title}</span>
        {value && <span className="truncate text-[0.9375rem] text-muted-foreground">{value}</span>}
        <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
      </button>
      <dialog
        ref={ref}
        aria-labelledby={titleId}
        // A tap on the dimmed backdrop (the dialog element itself) closes it.
        onClick={(e) => e.target === e.currentTarget && close()}
        className="sheet-anim mx-auto mt-auto mb-0 w-full max-w-none rounded-t-[18px] bg-background p-0 text-foreground backdrop:bg-black/50 sm:my-auto sm:max-w-md sm:rounded-[18px] landscape-phone:my-auto landscape-phone:max-w-md landscape-phone:rounded-[18px]"
      >
        <div className="flex flex-col gap-4 px-4 pt-5 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <h2 id={titleId} className="text-xl font-semibold">
            {title}
          </h2>
          <SheetContext.Provider value={{ close }}>{children}</SheetContext.Provider>
          <form method="dialog">
            <button
              type="submit"
              className="block min-h-11 w-full text-center font-semibold text-primary"
            >
              Cancel
            </button>
          </form>
        </div>
      </dialog>
    </li>
  );
}
