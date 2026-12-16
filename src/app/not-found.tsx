import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4">
      <EmptyState
        as="h1"
        icon={SearchX}
        title="Page not found"
        action={
          <Link href="/" className={buttonVariants()}>
            Go to your events
          </Link>
        }
      >
        The link may be old, or the page was removed.
      </EmptyState>
    </main>
  );
}
