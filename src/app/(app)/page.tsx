import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { requireUser } from "@/lib/session";

export default async function HomePage() {
  const user = await requireUser("/");
  const firstName = user.name?.split(" ")[0];

  return (
    <PageStack>
      <PageTitle title={firstName ? `Hi, ${firstName}` : "Hi"} subtitle="Your singer jams" />
      <section>
        <SectionLabel>Events</SectionLabel>
        <List>
          <ListRow
            title="No events yet"
            subtitle="When someone shares an invite link with you, the jam shows up here."
          />
        </List>
      </section>
    </PageStack>
  );
}
