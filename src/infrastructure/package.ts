import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import type { AgentAdapter, ContentProfile } from "../domain/types.ts";

/** Root of the installed package (or of the clone when run from it): two levels above this file. */
export const PACKAGE_ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** Folders whose files the profiles can install. */
const CONTENT_FOLDERS = ["global", "standards", "products", "skills", "commands", "agentes"];

export function packageVersion(root = PACKAGE_ROOT): string {
  return (JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string }).version;
}

export function loadAdapters(root = PACKAGE_ROOT): AgentAdapter[] {
  return readdirSync(join(root, "agentes"), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => JSON.parse(readFileSync(join(root, "agentes", entry.name, "agente.json"), "utf8")) as AgentAdapter)
    .sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export function loadProfiles(root = PACKAGE_ROOT): ContentProfile[] {
  return readdirSync(join(root, "perfiles"))
    .filter((file) => file.endsWith(".json"))
    .map((file) => JSON.parse(readFileSync(join(root, "perfiles", file), "utf8")) as ContentProfile);
}

/** Every content file by its path inside the package, with "/" separators, and which ones are executable. */
export function loadContent(root = PACKAGE_ROOT): { files: Map<string, Uint8Array>; executables: Set<string> } {
  const files = new Map<string, Uint8Array>();
  const executables = new Set<string>();
  for (const folder of CONTENT_FOLDERS) {
    // products/ is not in the public npm package.
    if (folder === "products" && !existsSync(join(root, folder))) continue;
    for (const entry of readdirSync(join(root, folder), { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const path = join(entry.parentPath, entry.name);
      const key = relative(root, path).split("\\").join("/");
      files.set(key, readFileSync(path));
      if (statSync(path).mode & 0o111) executables.add(key);
    }
  }
  return { files, executables };
}
