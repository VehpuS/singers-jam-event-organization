import "server-only";
import type { EnvName } from "./schema";

/**
 * Reads one server-side variable from the schema. Throws an error that names
 * the variable, never its value, when it is missing.
 */
export function serverEnv(name: EnvName): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is missing. See src/env/schema.ts.`);
  }
  return value;
}
