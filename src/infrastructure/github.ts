import { execFileSync } from "node:child_process";
import type { Issue, PullRequest } from "../domain/metrics.ts";

/** Most items `gh` is asked for; a list this long may be truncated. */
export const GH_LIMIT = 500;

export type Result<T> = { ok: true; value: T } | { ok: false; reason: string };

function record(value: unknown, what: string): Record<string, unknown> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw new Error(`${what}: expected an object`);
  return value as Record<string, unknown>;
}

function field<T>(item: Record<string, unknown>, name: string, type: "string" | "number", what: string): T {
  const value = item[name];
  if (typeof value !== type) throw new Error(`${what}: missing or invalid "${name}" (expected ${type})`);
  return value as T;
}

function list(json: unknown, what: string): unknown[] {
  if (!Array.isArray(json)) throw new Error(`${what}: expected a JSON array`);
  return json;
}

/** Validate the output of `gh pr list --json …` and map it to the domain type. */
export function toPullRequests(json: unknown): PullRequest[] {
  return list(json, "pull requests").map((raw, index) => {
    const what = `pull request #${index}`;
    const item = record(raw, what);
    const refs = item["closingIssuesReferences"];
    if (!Array.isArray(refs)) throw new Error(`${what}: missing or invalid "closingIssuesReferences"`);
    return {
      number: field<number>(item, "number", "number", what),
      branch: field<string>(item, "headRefName", "string", what),
      createdAt: field<string>(item, "createdAt", "string", what),
      mergedAt: field<string>(item, "mergedAt", "string", what),
      additions: field<number>(item, "additions", "number", what),
      deletions: field<number>(item, "deletions", "number", what),
      closesIssues: refs.map((ref) => field<number>(record(ref, `${what} reference`), "number", "number", `${what} reference`)),
    };
  });
}

/** Validate the output of `gh issue list --json …` and map it to the domain type. */
export function toIssues(json: unknown): Issue[] {
  return list(json, "issues").map((raw, index) => {
    const what = `issue #${index}`;
    const item = record(raw, what);
    return {
      number: field<number>(item, "number", "number", what),
      createdAt: field<string>(item, "createdAt", "string", what),
    };
  });
}

/** Run a read-only `gh` command in the project and parse its JSON; any failure becomes a reason. */
function gh<T>(projectDir: string, args: string[], convert: (json: unknown) => T): Result<T> {
  try {
    const output = execFileSync("gh", args, { cwd: projectDir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
    return { ok: true, value: convert(JSON.parse(output)) };
  } catch (error) {
    const stderr = (error as { stderr?: unknown }).stderr;
    const detail = typeof stderr === "string" && stderr.trim() !== "" ? stderr.trim() : (error as Error).message;
    return { ok: false, reason: `gh ${args.slice(0, 2).join(" ")} failed: ${detail}` };
  }
}

export function readPullRequests(projectDir: string): Result<PullRequest[]> {
  return gh(
    projectDir,
    ["pr", "list", "--state", "merged", "--limit", String(GH_LIMIT), "--json", "number,headRefName,createdAt,mergedAt,additions,deletions,closingIssuesReferences"],
    toPullRequests,
  );
}

export function readIssues(projectDir: string): Result<Issue[]> {
  return gh(projectDir, ["issue", "list", "--state", "all", "--limit", String(GH_LIMIT), "--json", "number,createdAt"], toIssues);
}
