import { createHash, randomBytes } from "node:crypto";
import {
  constants,
  copyFileSync,
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  readlinkSync,
  readdirSync,
  chmodSync,
  renameSync,
  rmdirSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import type { DestState, Manifest, Operation, Plan } from "../domain/plan.ts";

const MANIFEST_FOLDER = ".ia_dev";
const MANIFEST = join(MANIFEST_FOLDER, "manifiesto.json");

/** A folder is an pauta-dev clone when it has the rules and the skills where pauta-dev keeps them. */
function isIaDevClone(dir: string): boolean {
  return existsSync(join(dir, "global", "CLAUDE.md")) && existsSync(join(dir, "skills"));
}

/** Whether a link target lies inside an pauta-dev clone (what instalar.sh linked to). */
export function pointsIntoIaDev(target: string): boolean {
  for (let dir = target; ; dir = dirname(dir)) {
    if (isIaDevClone(dir)) return true;
    if (dirname(dir) === dir) return false;
  }
}

function linkTarget(path: string): string {
  return resolve(dirname(path), readlinkSync(path));
}

/** What is at `path`, without following a link at the path itself, and the nearest parent linked into pauta-dev. */
export function inspect(path: string, home: string): DestState {
  let state: DestState;
  const stats = lstatSync(path, { throwIfNoEntry: false });
  if (!stats) state = { kind: "missing" };
  else if (stats.isSymbolicLink()) {
    const target = linkTarget(path);
    state = { kind: "symlink", target, pointsIntoIaDev: pointsIntoIaDev(target) };
  } else if (stats.isFile()) state = { kind: "file", sha: createHash("sha256").update(readFileSync(path)).digest("hex") };
  else state = { kind: "other" };

  // Only pauta-dev's own folder links are replaced; a folder the user linked elsewhere (dotfiles) is written through.
  for (let dir = dirname(path); dir.startsWith(home + "/") && dir !== home; dir = dirname(dir)) {
    if (lstatSync(dir, { throwIfNoEntry: false })?.isSymbolicLink()) {
      const target = linkTarget(dir);
      if (pointsIntoIaDev(target)) return { ...state, linkedAncestor: { path: dir, target } };
    }
  }
  return state;
}

export function inspectAll(paths: Iterable<string>, home: string): Map<string, DestState> {
  return new Map([...new Set(paths)].map((path) => [path, inspect(path, home)]));
}

/** An error whose message is meant for the user, shown without a stack trace. */
export class UserError extends Error {}

export function readManifest(home: string): Manifest | null {
  const path = join(home, MANIFEST);
  if (!existsSync(path)) return null;
  try {
    const manifest = JSON.parse(readFileSync(path, "utf8")) as Manifest;
    if (typeof manifest.secciones !== "object" || manifest.secciones === null) throw new Error("missing \"secciones\"");
    return manifest;
  } catch (error) {
    throw new UserError(
      `${path} cannot be read (${error instanceof Error ? error.message : String(error)}). ` +
        "Fix it or delete it: without it, what is already installed is treated as existing files and backed up before being replaced.",
    );
  }
}

/** «AAAAMMDD-HHMMSS», the same suffix instalar.sh used for its backups. */
export function backupStamp(date: Date): string {
  const pad = (value: number): string => String(value).padStart(2, "0");
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-` +
    `${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
  );
}

/** Writes through a temporary file in the same folder and a rename, which replaces a link without following it. */
function writeAtomically(path: string, content: Uint8Array, executable = false): void {
  mkdirSync(dirname(path), { recursive: true });
  const temporary = `${path}.ia_dev-${randomBytes(6).toString("hex")}`;
  writeFileSync(temporary, content, { flag: "wx", mode: executable ? 0o755 : 0o644 });
  try {
    renameSync(temporary, path);
  } catch (error) {
    rmSync(temporary, { force: true });
    throw error;
  }
}

/** Removes the folders a removal left empty, up to (not including) `home`. Never removes a folder with content. */
function pruneEmptyParents(dir: string, home: string): void {
  for (let current = dir; current.startsWith(home + "/"); current = dirname(current)) {
    if (readdirSync(current).length > 0) return;
    rmdirSync(current);
  }
}

export interface ApplyResult {
  done: Operation[];
  /** Full path of each copy made in the backups. */
  backups: string[];
  /** This run's backup folder, set only when something was copied. */
  backupDir?: string;
  conflicts: { dest: string; reason: string }[];
  /** Set when an operation failed: the installation stopped there. */
  failure?: { dest: string; error: string };
}

/**
 * Creates this run's backup folder, `<home>/.ia_dev/respaldos/<stamp>`, or `<stamp>-2`, `-3`... when that one exists.
 * Both folders are 0700 whatever the umask or an earlier mode says.
 */
function createBackupRun(home: string, stamp: string): string {
  const root = join(home, MANIFEST_FOLDER, "respaldos");
  mkdirSync(root, { recursive: true, mode: 0o700 });
  chmodSync(root, 0o700);
  for (let n = 1; ; n++) {
    const dir = join(root, n === 1 ? stamp : `${stamp}-${n}`);
    try {
      mkdirSync(dir, { mode: 0o700 });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "EEXIST") continue;
      throw error;
    }
    chmodSync(dir, 0o700);
    return dir;
  }
}

/** Where a file goes inside the run folder: its path relative to home, or under `raiz/` when it lies outside home. */
function backupPathFor(runDir: string, dest: string, home: string): string {
  // Resolve first so a ".." in a hand-edited manifest cannot place the copy outside the run folder.
  const target = resolve(dest);
  return target.startsWith(home + "/") ? join(runDir, target.slice(home.length + 1)) : join(runDir, "raiz", target);
}

/** Copies the current file to the run folder, exclusively and with its permissions. */
function copyToBackup(runDir: string, dest: string, home: string): string {
  const copy = backupPathFor(runDir, dest, home);
  mkdirSync(dirname(copy), { recursive: true, mode: 0o700 });
  copyFileSync(dest, copy, constants.COPYFILE_EXCL);
  chmodSync(copy, statSync(dest).mode & 0o777);
  return copy;
}

/**
 * Applies the plan in order. Before touching each destination it checks that it still is what the plan
 * saw; if it changed, that destination is skipped as a conflict. On the first error it stops and reports
 * what was already done and where the backups are; it does not try to undo (the backups allow it by hand).
 */
export function applyPlan(
  plan: Plan,
  states: ReadonlyMap<string, DestState>,
  home: string,
  now: Date,
): ApplyResult {
  const result: ApplyResult = { done: [], backups: [], conflicts: [] };
  const stamp = backupStamp(now);
  const unlinked = new Set<string>();
  let runDir: string | undefined;

  for (const operation of plan.operations) {
    const { dest, action } = operation;
    if (action === "igual" || action === "conservar") continue;
    try {
      if (action === "desenlazar") {
        unlinkSync(dest);
        unlinked.add(dest);
        result.done.push(operation);
        continue;
      }
      const expected = states.get(dest) ?? { kind: "missing" };
      const underRemovedLink = expected.linkedAncestor && unlinked.has(expected.linkedAncestor.path);
      if (!underRemovedLink && JSON.stringify(inspect(dest, home)) !== JSON.stringify(expected)) {
        result.conflicts.push({ dest, reason: "changed after the plan was built; review it and run setup again" });
        continue;
      }
      if (operation.backup) {
        runDir ??= createBackupRun(home, stamp);
        const copy = copyToBackup(runDir, dest, home);
        result.backups.push(copy);
        result.backupDir = runDir;
      }
      if (action === "quitar") {
        unlinkSync(dest);
        pruneEmptyParents(dirname(dest), home);
      } else {
        if (!operation.content) throw new Error(`no content to write for ${dest}`);
        writeAtomically(dest, operation.content, operation.executable);
      }
      result.done.push(operation);
    } catch (error) {
      result.failure = { dest, error: error instanceof Error ? error.message : String(error) };
      return result;
    }
  }

  // A destination skipped as a conflict was not written, so the manifest must not claim it: this run's
  // sections forget it, and the sections outside this run get back the sha they recorded before.
  const manifest = structuredClone(plan.manifest);
  for (const { dest } of result.conflicts) {
    for (const [key, section] of Object.entries(manifest.secciones)) {
      if (plan.runKeys.includes(key)) delete section.archivos[dest];
    }
    for (const update of plan.sharedUpdates) {
      const section = manifest.secciones[update.key];
      if (update.dest === dest && section) section.archivos[dest] = update.previousSha;
    }
  }
  writeAtomically(join(home, MANIFEST), new TextEncoder().encode(JSON.stringify(manifest, null, 2) + "\n"));
  return result;
}
