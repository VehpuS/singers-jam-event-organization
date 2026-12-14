import { canAdminister, type Actor } from "@/lib/permissions";
import { PageTitle } from "./page-title";

/**
 * Wraps an admin page. Non-admins see a refusal instead of the page. Server
 * actions on admin pages must still call assertCanAdminister themselves.
 */
export function AdminGuard({
  actor,
  children,
}: {
  actor: Actor | null;
  children: React.ReactNode;
}) {
  if (!canAdminister(actor)) {
    return (
      <PageTitle
        title="Admins only"
        subtitle="Only the event admin can open this page. Ask them if you need something changed."
      />
    );
  }
  return <>{children}</>;
}
