import { DrizzleAdapter } from "@auth/drizzle-adapter";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getDb } from "@/db";
import { accounts, sessions, users } from "@/db/schema";

// Config is built per request so builds don't need a database connection.
// Auth.js reads AUTH_SECRET, AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET itself
// (see src/env/schema.ts); on Vercel it trusts the deployment host.
export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  adapter: DrizzleAdapter(getDb(), {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
  }),
  providers: [Google],
  session: { strategy: "database" },
  // Sign-in errors (cancelled, denied) come back to the sign-in page with ?error=.
  pages: { signIn: "/sign-in", error: "/sign-in" },
  callbacks: {
    session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
}));
