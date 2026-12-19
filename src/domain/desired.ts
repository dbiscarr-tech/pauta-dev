import { createHash } from "node:crypto";
import { join } from "node:path";
import { adapterPath, displayPath } from "./agent-dir.ts";
import { isRewritable, rewriteSharedPaths } from "./rewrite.ts";
import type { ContentProfile, ResolvedAgent } from "./types.ts";

/** Owner of the shared standards and products, which no single agent owns. */
export const SHARED_OWNER = "comun";

/** Shown when the profile wants products/ and the package does not ship them. */
export const PRODUCTS_MISSING =
  "The products (sales model) are not in this package; install them from a clone: git clone https://github.com/dbiscarr-tech/pauta-dev.git && cd pauta-dev && npm ci && npm run build && node dist/cli.js setup";

/** A file the selected profile wants at a destination, and who wants it. */
export interface DesiredFile {
  dest: string;
  owners: string[];
  content: Uint8Array;
  sha: string;
  executable: boolean;
}

/** A path whose existence the plan reports, such as Codex's AGENTS.override.md. */
export interface Notice {
  path: string;
  message: string;
}

export interface DesiredInstall {
  files: DesiredFile[];
  manualSteps: string[];
  notices: Notice[];
}

export interface DesiredInput {
  agents: ResolvedAgent[];
  profile: ContentProfile;
  /** Package files by their path inside the package ("skills/x/SKILL.md"). */
  content: ReadonlyMap<string, Uint8Array>;
  /** Package files that must stay executable (skill scripts run directly). */
  executables?: ReadonlySet<string>;
  home: string;
  /** Where standards and products go: Claude Code's resolved directory. */
  sharedRoot: string;
}

export function sha256(content: Uint8Array): string {
  return createHash("sha256").update(content).digest("hex");
}

/** Every file a profile installs in the selected agents, one entry per destination. */
export function buildDesiredFiles(input: DesiredInput): DesiredInstall {
  const { agents, profile, content, home, sharedRoot, executables = new Set<string>() } = input;
  const files = new Map<string, DesiredFile>();
  const manualSteps: string[] = [];
  const notices: Notice[] = [];
  const shownRoot = displayPath(sharedRoot, home);
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const packageFile = (path: string): Uint8Array => {
    const bytes = content.get(path);
    if (!bytes) throw new Error(`${path} is not in the package`);
    return isRewritable(path) ? encoder.encode(rewriteSharedPaths(decoder.decode(bytes), shownRoot)) : bytes;
  };

  // A single file is installed as is; several are joined by one blank line, whatever newlines each ends with.
  const joinRules = (parts: Uint8Array[]): Uint8Array => {
    if (parts.length === 1) return parts[0]!;
    const texts = parts.map((part) => decoder.decode(part));
    return encoder.encode(texts.map((part, i) => (i < texts.length - 1 ? part.replace(/\n+$/, "") + "\n\n" : part)).join(""));
  };

  const add = (dest: string, owner: string, bytes: Uint8Array, executable = false): void => {
    const sha = sha256(bytes);
    const existing = files.get(dest);
    if (!existing) {
      files.set(dest, { dest, owners: [owner], content: bytes, sha, executable });
    } else if (existing.sha !== sha) {
      throw new Error(`two different files would be installed at ${dest}`);
    } else if (!existing.owners.includes(owner)) {
      existing.owners.push(owner);
    }
  };

  const addFolder = (prefix: string, destDir: string, owner: string): void => {
    const paths = [...content.keys()].filter((path) => path.startsWith(prefix));
    if (paths.length === 0) throw new Error(`${prefix} is not in the package`);
    for (const path of paths) add(join(destDir, path.slice(prefix.length)), owner, packageFile(path), executables.has(path));
  };

  if (agents.length > 0) {
    if (profile.estandares) addFolder("standards/", join(sharedRoot, "standards"), SHARED_OWNER);
    if (profile.productos) {
      // The public npm package does not ship products/: install the rest and say how to get them.
      if ([...content.keys()].some((path) => path.startsWith("products/"))) addFolder("products/", join(sharedRoot, "products"), SHARED_OWNER);
      else manualSteps.push(PRODUCTS_MISSING);
    }
  }

  for (const agent of agents) {
    const { adapter } = agent;
    const path = (template: string): string => adapterPath(template, agent, home);

    if (profile.reglas) {
      const rules = joinRules(profile.reglas.map(packageFile));
      const target = adapter.reglas;
      if (target.modo === "archivo") {
        add(path(target.destino), adapter.id, rules);
      } else {
        const full = path(target.completo);
        add(full, adapter.id, rules);
        // An absolute path: the tool the agent reads files with may not expand "~".
        const pointer = target.puntero.replace("{completo}", full);
        if (target.modo === "puntero") add(path(target.destino), adapter.id, encoder.encode(pointer + "\n"));
        else manualSteps.push(`${adapter.nombre}: paste in ${target.donde}: "${pointer}"`);
      }
    }

    for (const skill of profile.skills) addFolder(`skills/${skill}/`, join(path(adapter.skills), skill), adapter.id);

    if (adapter.comandos) {
      for (const command of profile.comandos) {
        add(join(path(adapter.comandos), `${command}.md`), adapter.id, packageFile(`commands/${command}.md`));
      }
    }

    if (profile.permisos && adapter.permisos) {
      const { origen, destino } = adapter.permisos;
      const source = `agentes/${adapter.id}/${origen}`;
      // A source ending in "/" is a folder (Claude Code's permissions are a plugin of several files).
      if (origen.endsWith("/")) addFolder(source, path(destino), adapter.id);
      else add(path(destino), adapter.id, packageFile(source));
    }

    if (profile.subagentes && adapter.subagentes) {
      const { origen, destino } = adapter.subagentes;
      addFolder(`agentes/${adapter.id}/${origen}`, path(destino), adapter.id);
    }

    for (const notice of adapter.avisos ?? []) notices.push({ path: path(notice.si_existe), message: notice.mensaje });
  }

  return { files: [...files.values()], manualSteps, notices };
}
