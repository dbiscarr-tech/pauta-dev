import { ownerOf } from "./installations.ts";
import type { DestState, Manifest, Origin } from "./plan.ts";

export type FileStatus = "up-to-date" | "missing" | "edited" | "outdated";

export interface FileReport {
  dest: string;
  status: FileStatus;
}

export interface OwnerReport {
  /** The manifest key of the section (see `sectionKey`). */
  key: string;
  /** The owner id: the key before the first "@". */
  owner: string;
  /** Configuration folder of the section, as recorded. */
  directorio?: string;
  version: string;
  profile: string;
  /** Set when the agent has installable permissions and this section's profile leaves them out. */
  withoutPermissions?: true;
  /** Set when the section has files but its folder no longer exists: holds the key as written in the manifest file. */
  gone?: string;
  /** Where the installation came from, and how far the clone has moved since (a count, or "unknown" if the commit is gone). */
  origin?: Origin;
  ahead?: number | "unknown";
  files: FileReport[];
  /** Destinations the package would install for this section that the manifest does not list. */
  added: string[];
  /** Destinations the manifest lists for this section that the package no longer installs (not repeated in `files`). */
  removed: string[];
}

export interface DoctorInput {
  manifest: Manifest | null;
  /** State on disk of every file in the manifest. */
  states: ReadonlyMap<string, DestState>;
  /** What the current package would install, as sha by destination, for each manifest section (owner). */
  desired: ReadonlyMap<string, ReadonlyMap<string, string>>;
  /** Sections (by normalized key) whose folder no longer exists, with the key as written in the manifest file. */
  gone?: ReadonlyMap<string, string>;
  /** Commits the clone has after the one each section recorded ("unknown" if that commit is gone), by key; absent if nothing to compare. */
  ahead?: ReadonlyMap<string, number | "unknown">;
  /** Keys of the sections that have no permissions because of their profile. Informative: not a problem. */
  withoutPermissions?: ReadonlySet<string>;
}

export interface Diagnosis {
  installed: boolean;
  owners: OwnerReport[];
  /** True when something is not up to date (or nothing is installed), so the command exits with 1. */
  needsAttention: boolean;
}

/**
 * Classifies a registered file. Missing and edited come from the disk against the manifest; outdated is
 * a file the user left alone but the package would now install differently.
 */
export function classifyFile(manifestSha: string, state: DestState | undefined, desiredSha: string | undefined): FileStatus {
  if (!state || state.kind === "missing") return "missing";
  if (state.kind !== "file" || state.sha !== manifestSha) return "edited";
  if (desiredSha !== undefined && desiredSha !== manifestSha) return "outdated";
  return "up-to-date";
}

export function diagnose(input: DoctorInput): Diagnosis {
  const sections = Object.entries(input.manifest?.secciones ?? {});
  if (sections.length === 0) return { installed: false, owners: [], needsAttention: true };
  const owners = sections.map(([key, section]): OwnerReport => {
    const goneKey = input.gone?.get(key);
    if (goneKey !== undefined) {
      // A section whose folder is gone is not compared: its files are not listed.
      return { key, owner: ownerOf(key), directorio: section.directorio, version: section.version, profile: section.perfil, gone: goneKey, files: [], added: [], removed: [] };
    }
    const wanted = input.desired.get(key);
    // A registered file the package no longer installs is reported once, as removed, whether or not it is still on disk.
    const removed = wanted ? Object.keys(section.archivos).filter((dest) => !wanted.has(dest)) : [];
    const ahead = input.ahead?.get(key);
    return {
      key,
      owner: ownerOf(key),
      directorio: section.directorio,
      version: section.version,
      profile: section.perfil,
      ...(section.origen ? { origin: section.origen } : {}),
      ...(ahead !== undefined ? { ahead } : {}),
      ...(input.withoutPermissions?.has(key) ? { withoutPermissions: true as const } : {}),
      files: Object.entries(section.archivos)
        .filter(([dest]) => !removed.includes(dest))
        .map(([dest, sha]) => ({ dest, status: classifyFile(sha, input.states.get(dest), wanted?.get(dest)) })),
      // Without what the package would install for this section there is nothing to compare against.
      added: wanted ? [...wanted.keys()].filter((dest) => !(dest in section.archivos)) : [],
      removed,
    };
  });
  const needsAttention = owners.some(
    (owner) => owner.gone !== undefined || (typeof owner.ahead === "number" && owner.ahead > 0) || owner.added.length > 0 || owner.removed.length > 0 || owner.files.some((file) => file.status !== "up-to-date"),
  );
  return { installed: true, owners, needsAttention };
}
