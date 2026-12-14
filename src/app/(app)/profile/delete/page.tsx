import type { Metadata } from "next";
import Link from "next/link";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { requireUser } from "@/lib/session";
import { DeleteForm } from "./delete-form";

export const metadata: Metadata = { title: "Delete account" };

export default async function DeleteAccountPage() {
  await requireUser("/profile/delete");
  return (
    <PageStack>
      <Link href="/profile" className="inline-flex min-h-11 items-center text-primary">
        ‹ Profile
      </Link>
      <PageTitle title="Delete account" subtitle="This can't be undone." />
      <section>
        <SectionLabel>Deleted</SectionLabel>
        <List>
          <ListRow title="Your profile, name, email and photo" />
          <ListRow title="Your part claims and arrival times" />
          <ListRow title="Exercises you signed up to lead and your performance applications" />
        </List>
      </section>
      <section>
        <SectionLabel>Kept</SectionLabel>
        <List>
          <ListRow
            title="Songs, parts and exercises you added or edited"
            subtitle="They stay for the group, shown as edited by a deleted user."
          />
        </List>
      </section>
      <DeleteForm />
    </PageStack>
  );
}
