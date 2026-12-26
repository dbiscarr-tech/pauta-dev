import { expandHome } from "./agent-dir.ts";
import type { ManifestSection, Manifest } from "./plan.ts";
import { SHARED_OWNER } from "./desired.ts";
import type { AgentAdapter } from "./types.ts";

/** The adapter whose folder holds the shared content: its default folder is the shared one. */
const SHARED_ADAPTER = "claude-code";

function adapterFor(owner: string, adapters: AgentAdapter[]): AgentAdapter {
  const id = owner === SHARED_OWNER ? SHARED_ADAPTER : owner;
  const adapter = adapters.find((item) => item.id === id);
  if (!adapter) throw new Error(`the package has no ${id} adapter`);
  return adapter;
}

/** The default configuration folder of an owner (an agent, or the shared one), with "~" expanded. */
export function defaultDir(owner: string, adapters: AgentAdapter[], home: string): string {
  return expandHome(adapterFor(owner, adapters).directorio.defecto, home);
}

/** The manifest key of an installation: the owner alone for its default folder, otherwise "owner@folder". */
export function sectionKey(owner: string, dir: string, adapters: AgentAdapter[], home: string): string {
  return dir === defaultDir(owner, adapters, home) ? owner : `${owner}@${dir}`;
}

/** The owner of a manifest key: the part before the first "@". */
export function ownerOf(key: string): string {
  const at = key.indexOf("@");
  return at === -1 ? key : key.slice(0, at);
}

/** The suffix that the rules file adds to the configuration folder ("/CLAUDE.md"), or undefined. */
function rulesSuffix(adapter: AgentAdapter): string | undefined {
  const template = adapter.reglas.modo === "archivo" ? adapter.reglas.destino : adapter.reglas.completo;
  return template.startsWith("{dir}") ? template.slice("{dir}".length) : undefined;
}

/** Deduces the folder of a legacy agent section from the shortest of its files that matches the rules file. */
function deducedAgentDir(section: ManifestSection, adapter: AgentAdapter, adapters: AgentAdapter[], home: string): string {
  const suffix = rulesSuffix(adapter);
  const matches = suffix === undefined ? [] : Object.keys(section.archivos).filter((path) => path.endsWith(suffix));
  if (matches.length === 0) return defaultDir(adapter.id, adapters, home);
  const shortest = matches.reduce((a, b) => (b.length < a.length ? b : a));
  return shortest.slice(0, shortest.length - (suffix ?? "").length);
}

/** Deduces the shared folder of a legacy section from its first file that has "/standards/" or "/products/". */
function deducedComunDir(section: ManifestSection, adapters: AgentAdapter[], home: string): string {
  for (const path of Object.keys(section.archivos)) {
    const index = Math.max(path.lastIndexOf("/standards/"), path.lastIndexOf("/products/"));
    if (index >= 0) return path.slice(0, index);
  }
  return defaultDir(SHARED_OWNER, adapters, home);
}

function folderOf(owner: string, section: ManifestSection, adapters: AgentAdapter[], home: string): string {
  if (section.directorio !== undefined) return section.directorio;
  if (owner === SHARED_OWNER) return deducedComunDir(section, adapters, home);
  return deducedAgentDir(section, adapterFor(owner, adapters), adapters, home);
}

/**
 * Brings a manifest to one section per owner and configuration folder, each with its `directorio` and
 * `comun`. Legacy sections (no `directorio`) are rekeyed; on a key collision the legacy one wins.
 * Sections of unknown owners are kept as they are. Returns a new manifest; the input is not changed.
 */
export function normalizeManifest(manifest: Manifest, adapters: AgentAdapter[], home: string): Manifest {
  const known = new Set([...adapters.map((adapter) => adapter.id), SHARED_OWNER]);
  const entries = Object.entries(manifest.secciones);
  const legacyComun = manifest.secciones[SHARED_OWNER];
  const comunDir = legacyComun
    ? folderOf(SHARED_OWNER, legacyComun, adapters, home)
    : defaultDir(SHARED_OWNER, adapters, home);

  // Sections with a folder go first, so a legacy section processed later wins a key collision.
  const ordered = [
    ...entries.filter(([, section]) => section.directorio !== undefined),
    ...entries.filter(([, section]) => section.directorio === undefined),
  ];

  const secciones: Record<string, ManifestSection> = {};
  for (const [key, section] of ordered) {
    const owner = ownerOf(key);
    if (!known.has(owner)) {
      secciones[key] = section;
      continue;
    }
    const dir = folderOf(owner, section, adapters, home);
    const comun = owner === SHARED_OWNER ? dir : (section.comun ?? comunDir);
    secciones[sectionKey(owner, dir, adapters, home)] = { ...section, directorio: dir, comun };
  }
  return { secciones };
}

/**
 * The content profiles the manifest records for the chosen agent folders, without repeats. When none of
 * them is installed yet, the shared folder's one, so adding an agent follows what is already there.
 */
export function recordedProfiles(manifest: Manifest | null, agentKeys: string[], sharedKey: string): string[] {
  const profilesOf = (keys: string[]): string[] => [...new Set(keys.flatMap((key) => manifest?.secciones[key]?.perfil ?? []))].sort();
  const agents = profilesOf(agentKeys);
  return agents.length > 0 ? agents : profilesOf([sharedKey]);
}
