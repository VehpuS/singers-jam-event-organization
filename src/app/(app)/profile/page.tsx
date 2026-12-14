import type { Metadata } from "next";
import { PageStack } from "@/components/app-shell";
import { PageTitle } from "@/components/page-title";
import { ThemePicker } from "@/components/theme-picker";
import { Button } from "@/components/ui/button";
import { List, ListRow, SectionLabel } from "@/components/ui/list";
import { SheetRow } from "@/components/ui/sheet";
import { requireUser } from "@/lib/session";
import { signOutAction } from "./actions";
import { NameForm } from "./name-form";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const user = await requireUser("/profile");

  return (
    <PageStack>
      <PageTitle title="Profile" subtitle="Signed in with Google" />
      <section>
        <SectionLabel>You</SectionLabel>
        <List>
          <SheetRow title="Display name" value={user.name ?? "Not set"}>
            <NameForm name={user.name ?? ""} />
          </SheetRow>
        </List>
      </section>
      <section>
        <SectionLabel>Theme on this device</SectionLabel>
        <ThemePicker />
      </section>
      <section>
        <SectionLabel>Account</SectionLabel>
        <List>
          <ListRow title={user.email} subtitle="Only event admins can see your email." />
          <ListRow title="Delete account" href="/profile/delete" />
        </List>
      </section>
      <form action={signOutAction}>
        <Button type="submit" variant="ghost" size="big">
          Sign out
        </Button>
      </form>
    </PageStack>
  );
}
