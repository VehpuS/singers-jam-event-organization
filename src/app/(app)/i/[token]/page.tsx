import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Link2Off, Hourglass } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { getDb } from "@/db";
import { joinByInvite } from "@/lib/events";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Join" };

/** Invite link: sign in (if needed), then join the event and open it. */
export default async function JoinPage({ params }: PageProps<"/i/[token]">) {
  const { token } = await params;
  const user = await requireUser(`/i/${token}`);
  const result = await joinByInvite(getDb(), user.id, token);
  if (result.status === "joined" || result.status === "already") {
    redirect(`/events/${result.eventId}`);
  }
  const home = (
    <Link href="/" className={buttonVariants({ variant: "ghost" })}>
      Go to your events
    </Link>
  );
  return result.status === "not-open" ? (
    <EmptyState as="h1" icon={Hourglass} title="This jam isn't open yet" action={home}>
      The organizer is still setting it up. Try the link again once they say it&apos;s ready.
    </EmptyState>
  ) : (
    <EmptyState as="h1" icon={Link2Off} title="This invite link no longer works" action={home}>
      The organizer made a new link. Ask them for the latest one, or open your events if you&apos;ve
      already joined.
    </EmptyState>
  );
}
