// The setup use case: reads the package and the destinations, plans, and applies the plan once approved.
import { existsSync } from "node:fs";
import { resolveAgentDir } from "./domain/agent-dir.ts";
import { buildDesiredFiles, SHARED_OWNER, type DesiredFile } from "./domain/desired.ts";
import { normalizeManifest, recordedProfiles, sectionKey } from "./domain/installations.ts";
import { planSetup, type DestState, type Installation, type Manifest, type Origin, type Plan } from "./domain/plan.ts";
import type { AgentAdapter, ContentProfile, ResolvedAgent } from "./domain/types.ts";
import { applyPlan, inspectAll, readManifest, type ApplyResult } from "./infrastructure/filesystem.ts";
import { readOrigin } from "./infrastructure/origin.ts";
import { loadAdapters, loadContent, loadProfiles, packageVersion, PACKAGE_ROOT } from "./infrastructure/package.ts";

export const DEFAULT_PROFILE = "personal";
const SHARED_ROOT_AGENT = "claude-code";

export interface Environment {
  env: Readonly<Record<string, string | undefined>>;
  home: string;
  root?: string;
}

export interface Catalog {
  version: string;
  adapters: AgentAdapter[];
  profiles: ContentProfile[];
  /** The git clone the package runs from, when it is one. */
  origin?: Origin | null;
}

export function loadCatalog(root = PACKAGE_ROOT): Catalog {
  return { version: packageVersion(root), adapters: loadAdapters(root), profiles: loadProfiles(root), origin: readOrigin(root) };
}

/** Every supported agent with its resolved directory and whether that directory already exists. */
export function detectAgents(catalog: Catalog, { env, home }: Environment): { agent: ResolvedAgent; detected: boolean }[] {
  return catalog.adapters.map((adapter) => {
    const agent = resolveAgentDir(adapter, env, home);
    return { agent, detected: existsSync(agent.dir) };
  });
}

export interface PreparedSetup {
  agents: ResolvedAgent[];
  profile: ContentProfile;
  plan: Plan;
  /** What the package would install, whatever the plan ends up applying. */
  desired: DesiredFile[];
  states: ReadonlyMap<string, DestState>;
}

/** The content profiles already installed where this run would install: what `setup` proposes without --perfil. */
export function installedProfiles(catalog: Catalog, agentIds: string[], { env, home }: Environment): string[] {
  const raw = readManifest(home);
  if (!raw) return [];
  const keyOf = (owner: string, adapterId: string): string => {
    const adapter = catalog.adapters.find((candidate) => candidate.id === adapterId);
    if (!adapter) throw new Error(`unknown agent ${adapterId}`);
    return sectionKey(owner, resolveAgentDir(adapter, env, home).dir, catalog.adapters, home);
  };
  return recordedProfiles(
    normalizeManifest(raw, catalog.adapters, home),
    agentIds.map((id) => keyOf(id, id)),
    keyOf(SHARED_OWNER, SHARED_ROOT_AGENT),
  );
}

/** Folders already recorded for an installation: each agent's configuration folder and the shared root. */
export interface Folders {
  dirs: Record<string, string>;
  comun: string;
}

export function prepareSetup(
  catalog: Catalog,
  agentIds: string[],
  profile: ContentProfile,
  environment: Environment,
  folders?: Folders,
): PreparedSetup {
  const { env, home, root = PACKAGE_ROOT } = environment;
  const agents = agentIds.map((id) => {
    const adapter = catalog.adapters.find((candidate) => candidate.id === id);
    if (!adapter) throw new Error(`unknown agent ${id}`);
    if (folders) {
      const dir = folders.dirs[id];
      if (!dir) throw new Error(`no folder recorded for ${id}`);
      return { adapter, dir, reason: "recorded" };
    }
    return resolveAgentDir(adapter, env, home);
  });
  const sharedAdapter = catalog.adapters.find((adapter) => adapter.id === SHARED_ROOT_AGENT);
  if (!sharedAdapter) throw new Error(`the package has no ${SHARED_ROOT_AGENT} adapter`);
  const sharedRoot = folders ? folders.comun : resolveAgentDir(sharedAdapter, env, home).dir;
  const { files, executables } = loadContent(root);
  const desired = buildDesiredFiles({
    agents,
    profile,
    content: files,
    executables,
    home,
    sharedRoot,
  });
  const manifest = readManifest(home);
  const previous: Manifest | null = manifest ? normalizeManifest(manifest, catalog.adapters, home) : null;
  const installations: Installation[] = [
    ...agents.map((agent) => ({ owner: agent.adapter.id, dir: agent.dir })),
    { owner: SHARED_OWNER, dir: sharedRoot },
  ].map(({ owner, dir }) => ({
    owner,
    key: sectionKey(owner, dir, catalog.adapters, home),
    directorio: dir,
    comun: sharedRoot,
  }));
  const runKeys = new Set(installations.map((installation) => installation.key));
  const previousFiles = Object.entries(previous?.secciones ?? {})
    .filter(([key]) => runKeys.has(key))
    .flatMap(([, section]) => Object.keys(section.archivos));
  const states = inspectAll(
    [...desired.files.map((file) => file.dest), ...previousFiles, ...desired.notices.map((notice) => notice.path)],
    home,
  );
  const plan = planSetup({
    version: catalog.version,
    profile: profile.nombre,
    installations,
    desired: desired.files,
    notices: desired.notices,
    manualSteps: desired.manualSteps,
    states,
    previous,
    origin: catalog.origin,
  });
  return { agents, profile, plan, desired: desired.files, states };
}

export function applySetup(prepared: PreparedSetup, { home }: Environment, now = new Date()): ApplyResult {
  return applyPlan(prepared.plan, prepared.states, home, now);
}
