import { CalendarDays } from "lucide-react";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { EmptyState } from "@/components/ui/states";
import { requireUser } from "@/lib/session";

export default async function HomePage() {
  const user = await requireUser("/");
  const firstName = user.name?.split(" ")[0];

  return (
    <PageStack>
      <PageTitle title={firstName ? `Hi, ${firstName}` : "Hi"} subtitle="Your singer jams" />
      <EmptyState icon={CalendarDays} title="No events yet">
        When someone shares an invite link with you, the jam shows up here.
      </EmptyState>
    </PageStack>
  );
}
