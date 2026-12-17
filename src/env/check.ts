import { ENV_SCHEMA, type EnvKind, type EnvName, type EnvVarSpec } from "./schema";

/** One problem with one variable. Carries the name, never the value. */
export interface EnvProblem {
  name: EnvName;
  problem: string;
}

type EnvSource = Readonly<Record<string, string | undefined>>;

function kindProblem(value: string, kind: EnvKind): string | null {
  if (kind.type === "url") {
    const example = kind.example ? ` (for example ${kind.example})` : "";
    let protocol: string;
    try {
      protocol = new URL(value).protocol;
    } catch {
      return `is not a valid URL${example}`;
    }
    return kind.protocols.includes(protocol)
      ? null
      : `must be a URL starting with ${kind.protocols.map((p) => `${p}//`).join(" or ")}${example}`;
  }
  if (kind.minLength !== undefined && value.length < kind.minLength) {
    return `must be at least ${kind.minLength} characters`;
  }
  if (kind.pattern && !kind.pattern.test(value)) {
    return `must be ${kind.patternHint ?? `text matching ${kind.pattern}`}`;
  }
  return null;
}

/**
 * Checks that every variable in the schema exists and has the right type.
 * Values are read one at a time, tested, and dropped: the result holds names
 * and problem descriptions only, so it is safe to print.
 */
export function checkEnv(env: EnvSource = process.env): EnvProblem[] {
  const problems: EnvProblem[] = [];
  for (const [name, spec] of Object.entries(ENV_SCHEMA) as [
    EnvName,
    (typeof ENV_SCHEMA)[EnvName],
  ][]) {
    const value = env[name];
    if (value === undefined || value.trim() === "") {
      if (("required" in spec ? spec.required : true) !== false) {
        problems.push({ name, problem: "is missing" });
      }
      continue;
    }
    if (value !== value.trim()) {
      problems.push({ name, problem: "has spaces or a line break at the start or end" });
      continue;
    }
    const problem = kindProblem(value, spec.kind);
    if (problem) problems.push({ name, problem });
  }
  // A group (such as storage) works only when all of it is set.
  const groups = new Map<string, EnvName[]>();
  for (const [name, spec] of Object.entries(ENV_SCHEMA) as [EnvName, EnvVarSpec][]) {
    if (spec.group) groups.set(spec.group, [...(groups.get(spec.group) ?? []), name]);
  }
  for (const names of groups.values()) {
    const set = names.filter((n) => (env[n] ?? "").trim() !== "");
    if (set.length === 0 || set.length === names.length) continue;
    for (const name of names) {
      if (!set.includes(name)) {
        problems.push({
          name,
          problem: `is missing; set it with ${set.join(", ")} or remove those`,
        });
      }
    }
  }
  return problems;
}

export function formatProblems(problems: EnvProblem[]): string {
  return problems.map((p) => `- ${p.name} ${p.problem}`).join("\n");
}
