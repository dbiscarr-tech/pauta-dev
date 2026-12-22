import type { DesiredFile, Notice } from "./desired.ts";

/** One installation of this run: an owner (agent or shared) in one configuration folder. */
export interface Installation {
  owner: string;
  /** Its manifest key (see `sectionKey`). */
  key: string;
  /** Configuration folder of the installation (absolute path). */
  directorio: string;
  /** Shared root of the installation (absolute path). */
  comun: string;
}

/** What is at a destination before installing, as the infrastructure read it. */
export type DestState = (
  | { kind: "missing" }
  | { kind: "file"; sha: string }
  | { kind: "symlink"; target: string; pointsIntoIaDev: boolean }
  | { kind: "other" }
) & {
  /** The nearest parent folder that is a link into a pauta-dev clone (instalar.sh linked whole folders). */
  linkedAncestor?: { path: string; target: string };
};

export type Action =
  | "desenlazar"
  | "crear"
  | "reemplazar"
  | "respaldar-y-reemplazar"
  | "igual"
  | "quitar"
  | "conservar";

export interface Operation {
  dest: string;
  owners: string[];
  action: Action;
  reason: string;
  /** Set for the actions that write. */
  content?: Uint8Array;
  executable?: boolean;
  /** Set when the existing file is copied to the backups before it is replaced or removed. */
  backup?: boolean;
}

/** Where an installation comes from: the commit (12 characters) and the folder of the git clone that ran setup. */
export interface Origin {
  commit: string;
  ruta: string;
}

export interface ManifestSection {
  version: string;
  perfil: string;
  archivos: Record<string, string>;
  /** Configuration folder of this installation (absolute path). */
  directorio?: string;
  /** Folder where the shared standards and products live for this installation. */
  comun?: string;
  /** Set when setup ran from a git clone; absent for an npm package and for older manifests. */
  origen?: Origin;
}

export interface Manifest {
  secciones: Record<string, ManifestSection>;
}

/** A section outside this run whose recorded sha for a shared destination moves to the new one. */
export interface SharedUpdate {
  key: string;
  dest: string;
  /** The sha that section recorded before this run. */
  previousSha: string;
  /** The sha it records after this run. */
  sha: string;
}

export interface PlanInput {
  version: string;
  profile: string;
  /** Installations of this run: the selected agents and the shared one, each with its manifest key. */
  installations: Installation[];
  desired: DesiredFile[];
  notices: Notice[];
  manualSteps: string[];
  /** State of every desired destination, every previous manifest file of these installations and every notice path. */
  states: ReadonlyMap<string, DestState>;
  previous: Manifest | null;
  /** The clone this run comes from, if any. */
  origin?: Origin | null;
}

export interface Plan {
  operations: Operation[];
  blocked: { owner: string; dest: string; reason: string }[];
  warnings: string[];
  manualSteps: string[];
  manifest: Manifest;
  /** Whether the manifest to write differs from the previous one (a new version, profile or set of files). */
  manifestChanged: boolean;
  /** Keys of the sections of this run: the only ones a conflict changes. */
  runKeys: string[];
  /** Sections outside this run whose recorded sha this plan moves; a conflict restores `previousSha`. */
  sharedUpdates: SharedUpdate[];
}

const MISSING: DestState = { kind: "missing" };
const WRITES: readonly Action[] = ["crear", "reemplazar", "respaldar-y-reemplazar"];

export function writes(operation: Operation): boolean {
  return WRITES.includes(operation.action);
}

/**
 * Decides, for each destination, whether to create, replace (backing up what the user had), leave or
 * remove it. The plan is the only input of the installation: what it shows is exactly what gets done.
 */
export function planSetup(input: PlanInput): Plan {
  const { states, previous, installations } = input;
  const stateOf = (dest: string): DestState => states.get(dest) ?? MISSING;
  /** Every sha a previous pauta-dev installation recorded for this destination, in any section. */
  const recordedShas = (dest: string): string[] =>
    Object.values(previous?.secciones ?? {}).flatMap((section) => (section.archivos[dest] ? [section.archivos[dest]] : []));

  const operations: Operation[] = [];
  const unlinks = new Map<string, Operation>();
  const blocked: Plan["blocked"] = [];
  const block = (owners: string[], dest: string, reason: string): void => {
    for (const owner of owners) blocked.push({ owner, dest, reason });
  };

  for (const file of input.desired) {
    const state = stateOf(file.dest);
    const ancestor = state.linkedAncestor;
    if (ancestor) {
      const unlink = unlinks.get(ancestor.path);
      if (unlink) unlink.owners = union(unlink.owners, file.owners);
      else unlinks.set(ancestor.path, { dest: ancestor.path, owners: [...file.owners], action: "desenlazar", reason: "instalar.sh link" });
      operations.push(write(file, "crear", "replaces the instalar.sh link"));
      continue;
    }
    switch (state.kind) {
      case "missing":
        operations.push(write(file, "crear", "new"));
        break;
      case "file": {
        const recorded = recordedShas(file.dest);
        if (state.sha === file.sha) operations.push({ dest: file.dest, owners: file.owners, action: "igual", reason: "unchanged" });
        else if (recorded.includes(state.sha)) operations.push({ ...write(file, "reemplazar", "previous pauta-dev version"), backup: true });
        else operations.push({ ...write(file, "respaldar-y-reemplazar", recorded.length > 0 ? "edited by the user" : "existing file"), backup: true });
        break;
      }
      case "symlink":
        if (state.pointsIntoIaDev) operations.push(write(file, "reemplazar", "instalar.sh link"));
        else block(file.owners, file.dest, `it is a link to ${state.target}, which is not from pauta-dev`);
        break;
      case "other":
        block(file.owners, file.dest, "it is not a file");
        break;
    }
  }

  const warnings: string[] = [];
  const runKeys = new Set(installations.map((installation) => installation.key));
  const ownerByKey = new Map(installations.map((installation) => [installation.key, installation.owner] as const));
  const desiredDests = new Set(input.desired.map((file) => file.dest));
  const keptByOthers = new Set(
    Object.entries(previous?.secciones ?? {})
      .filter(([key]) => !runKeys.has(key))
      .flatMap(([, section]) => Object.keys(section.archivos)),
  );
  const leftovers = new Map<string, { sha: string; owners: string[] }>();
  for (const [key, section] of Object.entries(previous?.secciones ?? {})) {
    const owner = ownerByKey.get(key);
    if (owner === undefined) continue;
    for (const [dest, sha] of Object.entries(section.archivos)) {
      if (desiredDests.has(dest) || keptByOthers.has(dest)) continue;
      const leftover = leftovers.get(dest);
      if (leftover) leftover.owners.push(owner);
      else leftovers.set(dest, { sha, owners: [owner] });
    }
  }
  for (const [dest, { sha, owners }] of leftovers) {
    const state = stateOf(dest);
    if (state.kind === "missing") continue;
    if (state.kind === "file" && state.sha === sha) {
      operations.push({ dest, owners, action: "quitar", reason: "no longer in the profile or the package", backup: true });
    } else {
      operations.push({ dest, owners, action: "conservar", reason: "no longer shipped, but changed since it was installed: left in place" });
      warnings.push(`${dest} is no longer shipped by pauta-dev, but it changed since it was installed: left as is.`);
    }
  }

  for (const notice of input.notices) {
    if (stateOf(notice.path).kind !== "missing") warnings.push(notice.message);
  }

  const blockedOwners = new Set(blocked.map((entry) => entry.owner));
  const kept = [...unlinks.values(), ...operations]
    .map((operation) => ({ ...operation, owners: operation.owners.filter((owner) => !blockedOwners.has(owner)) }))
    .filter((operation) => operation.owners.length > 0);

  const sharedUpdates = sharedWithOtherSections(input, kept, runKeys, warnings);
  const manifest = nextManifest(input, blockedOwners, sharedUpdates);
  return {
    operations: kept,
    blocked,
    warnings,
    manualSteps: input.manualSteps,
    manifest,
    manifestChanged: canonical(manifest) !== canonical(input.previous ?? { secciones: {} }),
    runKeys: [...runKeys],
    sharedUpdates,
  };
}

/**
 * Written destinations that a previous section outside this run also lists (a shared skill, for instance):
 * that section records the new sha too, and each such section gets one warning naming the files that change there.
 */
function sharedWithOtherSections(
  input: PlanInput,
  operations: Operation[],
  runKeys: ReadonlySet<string>,
  warnings: string[],
): SharedUpdate[] {
  const shaOf = new Map(input.desired.map((file) => [file.dest, file.sha] as const));
  const updates: SharedUpdate[] = [];
  for (const [key, section] of Object.entries(input.previous?.secciones ?? {})) {
    if (runKeys.has(key)) continue;
    const changed: string[] = [];
    for (const operation of operations) {
      const sha = shaOf.get(operation.dest);
      const previousSha = section.archivos[operation.dest];
      if (!writes(operation) || sha === undefined || previousSha === undefined || previousSha === sha) continue;
      updates.push({ key, dest: operation.dest, previousSha, sha });
      changed.push(operation.dest);
    }
    if (changed.length > 0) {
      warnings.push(
        `These files are also part of the installation in ${section.directorio ?? key} and will change there too: ${changed.join(", ")}`,
      );
    }
  }
  return updates;
}

function write(file: DesiredFile, action: Action, reason: string): Operation {
  return { dest: file.dest, owners: file.owners, action, reason, content: file.content, executable: file.executable };
}

/** JSON with sorted keys, so two manifests compare by content and not by key order. */
function canonical(value: unknown): string {
  return JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === "object" && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => a.localeCompare(b)))
      : inner,
  );
}

function union(a: string[], b: string[]): string[] {
  return [...new Set([...a, ...b])];
}

/** Sections of this run are replaced (unless blocked); the others are kept, with the shared shas updated. */
function nextManifest(input: PlanInput, blockedOwners: ReadonlySet<string>, sharedUpdates: SharedUpdate[]): Manifest {
  const secciones: Record<string, ManifestSection> = { ...input.previous?.secciones };
  for (const installation of input.installations) {
    if (blockedOwners.has(installation.owner)) continue;
    const archivos: Record<string, string> = {};
    for (const file of input.desired) {
      if (file.owners.includes(installation.owner)) archivos[file.dest] = file.sha;
    }
    secciones[installation.key] = {
      version: input.version,
      perfil: input.profile,
      archivos,
      directorio: installation.directorio,
      comun: installation.comun,
      ...(input.origin ? { origen: input.origin } : {}),
    };
  }
  for (const update of sharedUpdates) {
    const section = secciones[update.key];
    if (section) secciones[update.key] = { ...section, archivos: { ...section.archivos, [update.dest]: update.sha } };
  }
  return { secciones };
}
