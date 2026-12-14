/** One-line reasons for Auth.js sign-in errors (the ?error= code on /sign-in). */
export function signInErrorMessage(code: string | string[] | undefined): string | null {
  const value = Array.isArray(code) ? code[0] : code;
  if (!value) return null;
  switch (value) {
    case "AccessDenied":
      return "Sign-in was cancelled. Try again when you're ready.";
    case "Configuration":
      return "Sign-in isn't working right now. Tell the organizer, and try again later.";
    case "Verification":
      return "That sign-in link has expired. Start again.";
    default:
      return "Google sign-in didn't work. Try again.";
  }
}
