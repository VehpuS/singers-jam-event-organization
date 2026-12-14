/** True for a Postgres on this machine or in a CI service container, rather than Neon. */
export function isLocalDatabase(url: string): boolean {
  try {
    const host = new URL(url).hostname;
    return (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "[::1]" ||
      host === "postgres"
    );
  } catch {
    return false;
  }
}
