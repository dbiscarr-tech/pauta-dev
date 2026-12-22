// Where the installed package comes from: the commit of the git clone it runs from, and how far that clone has moved.
// Only local reads, run without a shell and without the configuration of the clone: `core.fsmonitor` and the hooks of
// a repository can run programs, and the GIT_* variables of the caller could point git elsewhere.
import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import type { Origin } from "../domain/plan.ts";

const COMMIT = /^[0-9a-f]{12}$/;
const FULL_COMMIT = /^[0-9a-f]{12,64}$/;
const SAFE_CONFIG = ["-c", "core.fsmonitor=false", "-c", "core.hooksPath=/dev/null", "-c", "safe.directory=*"];

function git(cwd: string, args: string[]): string | null {
  const env = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("GIT_")));
  try {
    return execFileSync("git", [...SAFE_CONFIG, ...args], { cwd, env, encoding: "utf8", timeout: 3000, stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

/** The commit and the folder of the clone `root` is the top of, or null if it is not one (an npm package, even under another repository). */
export function readOrigin(root: string): Origin | null {
  const top = git(root, ["rev-parse", "--show-toplevel"]);
  const commit = git(root, ["rev-parse", "HEAD"]);
  if (!top || !commit) return null;
  try {
    if (realpathSync(top) !== realpathSync(root)) return null;
  } catch {
    return null;
  }
  const short = commit.slice(0, 12);
  return COMMIT.test(short) ? { commit: short, ruta: realpathSync(root) } : null;
}

/** Commits the clone has after the recorded one; "unknown" if it no longer has that commit; null if there is nothing to compare. */
export function commitsAhead(origin: Origin): number | "unknown" | null {
  if (!FULL_COMMIT.test(origin.commit)) return null;
  const head = git(origin.ruta, ["rev-parse", "HEAD"]);
  if (head === null) return null;
  if (git(origin.ruta, ["cat-file", "-e", `${origin.commit}^{commit}`]) === null) return "unknown";
  const count = git(origin.ruta, ["rev-list", "--count", `${origin.commit}..HEAD`]);
  return count !== null && /^\d+$/.test(count) ? Number(count) : null;
}
