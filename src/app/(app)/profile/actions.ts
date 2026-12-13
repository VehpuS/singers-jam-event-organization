"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { signOut } from "@/auth";
import { getDb } from "@/db";
import { getCurrentUser } from "@/lib/session";
import { cleanDisplayName, deleteAccount, updateDisplayName } from "@/lib/users";

export interface FormState {
  error?: string;
  saved?: boolean;
}

export async function saveDisplayName(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again to save." };
  const result = cleanDisplayName(String(form.get("name") ?? ""));
  if ("error" in result) return { error: result.error };
  await updateDisplayName(getDb(), user.id, result.name);
  revalidatePath("/", "layout");
  return { saved: true };
}

export async function signOutAction() {
  await signOut({ redirectTo: "/sign-in" });
}

export async function deleteAccountAction(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!user) return { error: "Sign in again to delete your account." };
  if (
    String(form.get("confirm") ?? "")
      .trim()
      .toLowerCase() !== "delete"
  ) {
    return { error: "Type delete to confirm." };
  }
  // Deleting the user also deletes their sessions, which signs them out.
  await deleteAccount(getDb(), user.id);
  redirect("/sign-in?deleted=1");
}
