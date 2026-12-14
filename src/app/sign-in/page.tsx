import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { signIn } from "@/auth";
import { GoogleButton } from "@/components/google-button";
import { getCurrentUser } from "@/lib/session";
import { safeReturnPath } from "@/lib/redirect";
import { signInErrorMessage } from "@/lib/sign-in-errors";
import { ErrorBox } from "@/components/ui/states";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  const params = await searchParams;
  const returnTo = safeReturnPath(params.callbackUrl);
  const error = signInErrorMessage(params.error);
  if (await getCurrentUser()) redirect(returnTo);

  async function continueWithGoogle() {
    "use server";
    await signIn("google", { redirectTo: returnTo });
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-between gap-10 px-4 pt-16 pb-[max(1.5rem,env(safe-area-inset-bottom))] landscape-phone:max-w-3xl landscape-phone:flex-row landscape-phone:items-center landscape-phone:pt-6">
      <div className="flex flex-col gap-2.5 landscape-phone:flex-1">
        <p className="text-[15px] text-muted-foreground">Welcome to</p>
        <h1 className="text-[30px] leading-[1.1] font-bold tracking-tight">Singer Jam</h1>
        <p className="text-[15px] text-muted-foreground">
          Warmups, a few performances, and a playlist everyone prepares together.
        </p>
      </div>
      <form action={continueWithGoogle} className="flex flex-col gap-3 landscape-phone:flex-1">
        {params.deleted && (
          <p
            role="status"
            className="rounded-[10px] bg-accent-soft px-3 py-2.5 text-[15px] text-accent-ink"
          >
            Your account was deleted.
          </p>
        )}
        {error && <ErrorBox title={error} />}
        <GoogleButton />
        <p className="px-1 text-center text-sm text-muted-foreground">
          We keep only your name, email and photo.
        </p>
      </form>
    </main>
  );
}
