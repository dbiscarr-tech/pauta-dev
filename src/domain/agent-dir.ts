import { join, resolve } from "node:path";
import type { AgentAdapter, ResolvedAgent } from "./types.ts";

/** Expands a leading "~" to the given home directory. */
export function expandHome(path: string, home: string): string {
  if (path === "~") return home;
  return path.startsWith("~/") ? join(home, path.slice(2)) : path;
}

/** Shows a path with "~" instead of the home directory, as the plan prints it. */
export function displayPath(path: string, home: string): string {
  if (path === home) return "~";
  return path.startsWith(home + "/") ? "~" + path.slice(home.length) : path;
}

/**
 * The agent's own configuration directory: the one its environment variable names when set and not
 * blank, otherwise its default. Agents whose variable is a home root (Gemini CLI) add a subfolder.
 * The folder is always absolute and normalized (no trailing slash, no "..", no "."), so the same
 * folder gets the same manifest key whatever way it was written and whatever the current directory.
 */
export function resolveAgentDir(
  adapter: AgentAdapter,
  env: Readonly<Record<string, string | undefined>>,
  home: string,
): ResolvedAgent {
  const { defecto, variable, subcarpeta } = adapter.directorio;
  const value = variable ? env[variable]?.trim() : undefined;
  if (variable && value) {
    const base = resolve(expandHome(value, home));
    return { adapter, dir: subcarpeta ? resolve(base, subcarpeta) : base, reason: `from ${variable}` };
  }
  return { adapter, dir: resolve(expandHome(defecto, home)), reason: "default" };
}

/** Replaces "{dir}" and "~" in an adapter path. */
export function adapterPath(template: string, agent: ResolvedAgent, home: string): string {
  return expandHome(template.replaceAll("{dir}", agent.dir), home);
}
