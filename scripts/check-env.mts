/**
 * Checks the environment against src/env/schema.ts and prints only variable
 * names and problems. Loads .env files the way Next.js does, so it works with
 * `vercel env pull .env.local` locally and with Vercel's build environment.
 */
import nextEnv from "@next/env";
import { checkEnv, formatProblems } from "../src/env/check";
import { ENV_NAMES } from "../src/env/schema";

nextEnv.loadEnvConfig(process.cwd());

const problems = checkEnv(process.env);
if (problems.length > 0) {
  console.error(`Environment check failed:\n${formatProblems(problems)}`);
  console.error("Set these in Vercel (Project Settings > Environment Variables).");
  process.exit(1);
}
console.log(`Environment check passed: ${ENV_NAMES.join(", ")}`);
