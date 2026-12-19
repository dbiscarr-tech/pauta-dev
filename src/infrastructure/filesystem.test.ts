import { strict as assert } from "node:assert";
import { existsSync, lstatSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, sep } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { resolveAgentDir } from "../domain/agent-dir.ts";
import { buildDesiredFiles, SHARED_OWNER, sha256 } from "../domain/desired.ts";
import { planSetup, type Manifest } from "../domain/plan.ts";
import type { AgentAdapter, ContentProfile } from "../domain/types.ts";
import { applyPlan, backupStamp, inspect, inspectAll, readManifest, UserError } from "./filesystem.ts";
import { loadAdapters, loadContent, loadProfiles } from "./package.ts";

let home: string;
let clone: string;
const NOW = new Date(2026, 9, 25, 14, 5, 9);

beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "ia_dev-home-"));
  clone = join(home, "Proyectos", "ia_dev");
  mkdirSync(join(clone, "global"), { recursive: true });
  mkdirSync(join(clone, "skills", "revisar-cambio"), { recursive: true });
  writeFileSync(join(clone, "global", "CLAUDE.md"), "reglas del clon\n");
  writeFileSync(join(clone, "skills", "revisar-cambio", "SKILL.md"), "skill del clon\n");
});

afterEach(() => rmSync(home, { recursive: true, force: true }));

const encoder = new TextEncoder();
const CONTENT = new Map<string, Uint8Array>([
  ["global/CLAUDE.md", encoder.encode("reglas 0.2.0\n")],
  ["skills/revisar-cambio/SKILL.md", encoder.encode("skill 0.2.0\n")],
  ["skills/revisar-cambio/run.sh", encoder.encode("echo hola\n")],
]);
const PROFILE: ContentProfile = {
  nombre: "personal",
  descripcion: "",
  reglas: ["global/CLAUDE.md"],
  estandares: false,
  productos: false,
  skills: ["revisar-cambio"],
  comandos: [],
  permisos: false,
  subagentes: false,
};
const CLAUDE: AgentAdapter = {
  id: "claude-code",
  nombre: "Claude Code",
  directorio: { defecto: "~/.claude", variable: null },
  reglas: { modo: "archivo", destino: "{dir}/CLAUDE.md" },
  skills: "{dir}/skills",
  comandos: null,
  permisos: null,
  subagentes: null,
};

function setup(previous: Manifest | null = readManifest(home)) {
  const desired = buildDesiredFiles({
    agents: [resolveAgentDir(CLAUDE, {}, home)],
    profile: PROFILE,
    content: CONTENT,
    executables: new Set(["skills/revisar-cambio/run.sh"]),
    home,
    sharedRoot: join(home, ".claude"),
  });
  const previousFiles = Object.values(previous?.secciones ?? {}).flatMap((section) => Object.keys(section.archivos));
  const states = inspectAll([...desired.files.map((file) => file.dest), ...previousFiles], home);
  const plan = planSetup({
    version: "0.2.0",
    profile: PROFILE.nombre,
    installations: [
      { owner: "claude-code", key: "claude-code", directorio: join(home, ".claude"), comun: join(home, ".claude") },
      { owner: SHARED_OWNER, key: SHARED_OWNER, directorio: join(home, ".claude"), comun: join(home, ".claude") },
    ],
    desired: desired.files,
    notices: desired.notices,
    manualSteps: desired.manualSteps,
    states,
    previous,
  });
  return { plan, states };
}

const rules = () => join(home, ".claude", "CLAUDE.md");
const skill = () => join(home, ".claude", "skills", "revisar-cambio", "SKILL.md");
const read = (path: string) => readFileSync(path, "utf8");

test("inspect tells files, links into a clone, foreign links, folders and linked parents apart", () => {
  mkdirSync(join(home, "dir"));
  writeFileSync(join(home, "file"), "x");
  symlinkSync(join(clone, "global", "CLAUDE.md"), join(home, "ours"));
  symlinkSync("/etc/hostname", join(home, "foreign"));
  symlinkSync(join(clone, "skills"), join(home, "linked"));
  mkdirSync(join(home, "dotfiles", "config"), { recursive: true });
  symlinkSync(join(home, "dotfiles", "config"), join(home, "config"));
  assert.deepEqual(inspect(join(home, "none"), home), { kind: "missing" });
  assert.deepEqual(inspect(join(home, "file"), home), { kind: "file", sha: sha256(encoder.encode("x")) });
  assert.deepEqual(inspect(join(home, "ours"), home), { kind: "symlink", target: join(clone, "global", "CLAUDE.md"), pointsIntoIaDev: true });
  assert.equal(inspect(join(home, "foreign"), home).kind, "symlink");
  assert.equal((inspect(join(home, "foreign"), home) as { pointsIntoIaDev: boolean }).pointsIntoIaDev, false);
  assert.deepEqual(inspect(join(home, "dir"), home), { kind: "other" });
  assert.deepEqual(inspect(join(home, "linked", "revisar-cambio", "SKILL.md"), home).linkedAncestor, {
    path: join(home, "linked"),
    target: join(clone, "skills"),
  });
  assert.deepEqual(inspect(join(home, "config", "opencode", "AGENTS.md"), home), { kind: "missing" }, "a folder linked elsewhere is not pauta-dev's");
});

test("first install creates the files, keeps scripts executable and writes the manifest", () => {
  const { plan, states } = setup();
  const result = applyPlan(plan, states, home, NOW);
  assert.equal(result.failure, undefined);
  assert.equal(read(rules()), "reglas 0.2.0\n");
  assert.equal(read(skill()), "skill 0.2.0\n");
  assert.equal(statSync(join(home, ".claude", "skills", "revisar-cambio", "run.sh")).mode & 0o111, 0o111);
  assert.equal(statSync(skill()).mode & 0o111, 0);
  assert.equal(readManifest(home)?.secciones["claude-code"]?.archivos[rules()], sha256(encoder.encode("reglas 0.2.0\n")));
  assert.equal(setup().plan.operations.every((operation) => operation.action === "igual"), true, "a second run changes nothing");
});

const runFolder = () => join(home, ".ia_dev", "respaldos", "20261025-140509");
const copyOf = (path: string) => join(runFolder(), path.slice(home.length + 1));

test("a file of the user is backed up byte for byte before being replaced", () => {
  mkdirSync(join(home, ".claude"));
  const original = Buffer.from([0xef, 0xbb, 0xbf, 0x6d, 0x69, 0x73, 0xff]);
  writeFileSync(rules(), original);
  const { plan, states } = setup();
  const result = applyPlan(plan, states, home, NOW);
  const backup = copyOf(rules());
  assert.deepEqual(result.backups, [backup]);
  assert.equal(result.backupDir, runFolder());
  assert.deepEqual(readFileSync(backup), original);
  assert.equal(read(rules()), "reglas 0.2.0\n");
});

test("a previous version nobody edited is copied before it is replaced", () => {
  const first = setup();
  applyPlan(first.plan, first.states, home, NOW);
  writeFileSync(rules(), "reglas 0.1.0\n");
  const manifest = readManifest(home)!;
  manifest.secciones["claude-code"]!.archivos[rules()] = sha256(encoder.encode("reglas 0.1.0\n"));
  const { plan, states } = setup(manifest);
  assert.equal(plan.operations.find((operation) => operation.dest === rules())?.action, "reemplazar");
  const result = applyPlan(plan, states, home, new Date(2026, 9, 25, 15, 0, 0));
  assert.deepEqual(result.backups, [join(home, ".ia_dev", "respaldos", "20261025-150000", ".claude", "CLAUDE.md")]);
  assert.equal(read(result.backups[0]!), "reglas 0.1.0\n");
  assert.equal(read(rules()), "reglas 0.2.0\n");
});

test("a removed file is copied before it is deleted", () => {
  const first = setup();
  applyPlan(first.plan, first.states, home, NOW);
  const old = join(home, ".claude", "skills", "vieja", "SKILL.md");
  mkdirSync(join(home, ".claude", "skills", "vieja"), { recursive: true });
  writeFileSync(old, "vieja\n", { mode: 0o600 });
  const manifest = readManifest(home)!;
  manifest.secciones["claude-code"]!.archivos[old] = sha256(encoder.encode("vieja\n"));
  const { plan, states } = setup(manifest);
  const result = applyPlan(plan, states, home, NOW);
  assert.equal(inspect(old, home).kind, "missing");
  assert.deepEqual(result.backups, [copyOf(old)]);
  assert.equal(read(copyOf(old)), "vieja\n");
  assert.equal(statSync(copyOf(old)).mode & 0o777, 0o600, "the copy keeps the original mode");
});

test("a removal whose manifest path has '..' keeps its copy inside the run folder", () => {
  const first = setup();
  applyPlan(first.plan, first.states, home, NOW);
  const name = basename(home);
  const old = join(home, "x", "f");
  mkdirSync(join(home, "x"), { recursive: true });
  writeFileSync(old, "vieja\n");
  const edited = join(home, "..", name, "x", "f");
  const manifest = readManifest(home)!;
  manifest.secciones["claude-code"]!.archivos[edited] = sha256(encoder.encode("vieja\n"));
  const { plan, states } = setup(manifest);
  const result = applyPlan(plan, states, home, NOW);
  assert.equal(existsSync(old), false);
  assert.equal(result.backups.length, 1);
  assert.ok(result.backups[0]!.startsWith(runFolder() + sep), "the copy is inside the run folder");
  assert.equal(read(result.backups[0]!), "vieja\n");
});

test("a second run with the same timestamp gets a new folder and the first copy stays intact", () => {
  mkdirSync(join(home, ".claude"));
  writeFileSync(rules(), "primera\n");
  const first = setup();
  applyPlan(first.plan, first.states, home, NOW);
  writeFileSync(rules(), "segunda\n");
  const second = setup();
  const result = applyPlan(second.plan, second.states, home, NOW);
  const dir = join(home, ".ia_dev", "respaldos", "20261025-140509-2");
  assert.equal(result.backupDir, dir);
  assert.deepEqual(result.backups, [join(dir, ".claude", "CLAUDE.md")]);
  assert.equal(read(join(dir, ".claude", "CLAUDE.md")), "segunda\n");
  assert.equal(read(copyOf(rules())), "primera\n");
});

test("a copy that cannot be made leaves the original untouched and reports it", () => {
  mkdirSync(join(home, ".claude"));
  writeFileSync(rules(), "mis reglas\n");
  mkdirSync(join(home, ".ia_dev"));
  writeFileSync(join(home, ".ia_dev", "respaldos"), "no es carpeta");
  const { plan, states } = setup();
  const result = applyPlan(plan, states, home, NOW);
  assert.equal(result.failure?.dest, rules());
  assert.equal(read(rules()), "mis reglas\n");
  assert.deepEqual(result.backups, []);
  assert.equal(result.backupDir, undefined);
});

test("a plan with only new files creates no backup folder", () => {
  const { plan, states } = setup();
  const result = applyPlan(plan, states, home, NOW);
  assert.equal(result.backupDir, undefined);
  assert.equal(existsSync(join(home, ".ia_dev", "respaldos")), false);
});

test("the backup folders are 0700 whatever the umask or an earlier mode", () => {
  mkdirSync(join(home, ".claude"));
  writeFileSync(rules(), "mis reglas\n", { mode: 0o600 });
  mkdirSync(join(home, ".ia_dev", "respaldos"), { recursive: true, mode: 0o755 });
  mkdirSync(runFolder(), { mode: 0o755 });
  const { plan, states } = setup();
  const result = applyPlan(plan, states, home, NOW);
  assert.equal(result.backupDir, `${runFolder()}-2`);
  assert.equal(statSync(join(home, ".ia_dev", "respaldos")).mode & 0o777, 0o700);
  assert.equal(statSync(`${runFolder()}-2`).mode & 0o777, 0o700);
  assert.equal(statSync(join(`${runFolder()}-2`, ".claude", "CLAUDE.md")).mode & 0o777, 0o600, "the copy keeps the original mode");
});

test("links of instalar.sh are replaced by copies and the clone is not touched", () => {
  mkdirSync(join(home, ".claude", "skills"), { recursive: true });
  symlinkSync(join(clone, "global", "CLAUDE.md"), rules());
  symlinkSync(join(clone, "skills", "revisar-cambio"), join(home, ".claude", "skills", "revisar-cambio"));
  const { plan, states } = setup();
  assert.deepEqual(plan.operations.map((operation) => operation.action).sort(), ["crear", "crear", "desenlazar", "reemplazar"]);
  const result = applyPlan(plan, states, home, NOW);
  assert.equal(result.failure, undefined);
  assert.equal(lstatSync(rules()).isSymbolicLink(), false);
  assert.equal(lstatSync(join(home, ".claude", "skills", "revisar-cambio")).isDirectory(), true);
  assert.equal(read(skill()), "skill 0.2.0\n");
  assert.equal(read(join(clone, "global", "CLAUDE.md")), "reglas del clon\n");
  assert.deepEqual(readdirSync(join(clone, "skills", "revisar-cambio")), ["SKILL.md"]);
  assert.deepEqual(result.backups, []);
});

test("a destination that changed after the plan is skipped as a conflict and left out of the manifest", () => {
  const { plan, states } = setup();
  mkdirSync(join(home, ".claude"));
  writeFileSync(rules(), "escrito mientras se revisaba el plan\n");
  const result = applyPlan(plan, states, home, NOW);
  assert.deepEqual(result.conflicts.map((conflict) => conflict.dest), [rules()]);
  assert.equal(read(rules()), "escrito mientras se revisaba el plan\n");
  assert.equal(readManifest(home)?.secciones["claude-code"]?.archivos[rules()], undefined);
  assert.equal(read(skill()), "skill 0.2.0\n");
});

test("a conflict keeps the sha of a section outside this run that shares the destination", () => {
  mkdirSync(join(home, ".claude"));
  writeFileSync(rules(), "versión vieja\n");
  const oldSha = sha256(encoder.encode("versión vieja\n"));
  const previous: Manifest = {
    secciones: {
      "otro@/elsewhere": { version: "0.1.0", perfil: "personal", archivos: { [rules()]: oldSha }, directorio: "/elsewhere", comun: "/elsewhere" },
    },
  };
  const { plan, states } = setup(previous);
  assert.equal(plan.sharedUpdates.length, 1);
  writeFileSync(rules(), "escrito tras el plan\n");
  const result = applyPlan(plan, states, home, NOW);
  assert.deepEqual(result.conflicts.map((conflict) => conflict.dest), [rules()]);
  const written = readManifest(home)!;
  assert.equal(written.secciones["claude-code"]?.archivos[rules()], undefined);
  assert.equal(written.secciones["otro@/elsewhere"]?.archivos[rules()], oldSha);
  assert.ok(written.secciones["claude-code"]?.archivos[skill()], "the rest of this run is recorded");
});

test("removes an unedited file that no longer comes", () => {
  const first = setup();
  applyPlan(first.plan, first.states, home, NOW);
  const old = join(home, ".claude", "skills", "vieja", "SKILL.md");
  mkdirSync(join(home, ".claude", "skills", "vieja"), { recursive: true });
  writeFileSync(old, "vieja\n");
  const manifest = readManifest(home)!;
  manifest.secciones["claude-code"]!.archivos[old] = sha256(encoder.encode("vieja\n"));
  const { plan, states } = setup(manifest);
  assert.equal(plan.operations.find((operation) => operation.dest === old)?.action, "quitar");
  writeFileSync(join(home, ".claude", "skills", "mio.md"), "del usuario\n");
  applyPlan(plan, states, home, NOW);
  assert.equal(inspect(old, home).kind, "missing");
  assert.equal(existsSync(join(home, ".claude", "skills", "vieja")), false, "the emptied folder goes too");
  assert.equal(read(join(home, ".claude", "skills", "mio.md")), "del usuario\n", "folders with content stay");
});

test("writes through a folder the user linked elsewhere (dotfiles) instead of blocking the agent", () => {
  mkdirSync(join(home, "dotfiles", "claude"), { recursive: true });
  symlinkSync(join(home, "dotfiles", "claude"), join(home, ".claude"));
  const { plan, states } = setup();
  assert.deepEqual(plan.blocked, []);
  assert.equal(applyPlan(plan, states, home, NOW).failure, undefined);
  assert.equal(read(join(home, "dotfiles", "claude", "CLAUDE.md")), "reglas 0.2.0\n");
  assert.equal(lstatSync(join(home, ".claude")).isSymbolicLink(), true, "the user's link stays");
});

test("a malformed manifest stops with a message that says what to do", () => {
  mkdirSync(join(home, ".ia_dev"));
  writeFileSync(join(home, ".ia_dev", "manifiesto.json"), "{roto");
  assert.throws(() => readManifest(home), (error: Error) => error instanceof UserError && /manifiesto\.json cannot be read .*Fix it or delete it/.test(error.message));
  writeFileSync(join(home, ".ia_dev", "manifiesto.json"), "[]");
  assert.throws(() => readManifest(home), UserError);
});

test("backups are named with the local date and time", () => {
  assert.equal(backupStamp(NOW), "20261025-140509");
});

test("the real package loads: seven adapters, two profiles and executable skill scripts", () => {
  assert.equal(loadAdapters().length, 7);
  assert.deepEqual(loadProfiles().map((profile) => profile.nombre).sort(), ["base", "personal"]);
  const { files, executables } = loadContent();
  assert.ok(files.has("global/CLAUDE.md"));
  assert.ok(files.has("agentes/opencode/opencode.jsonc"));
  assert.ok(executables.has("skills/auditar-normas/sesiones.py"));
  assert.ok(!executables.has("global/CLAUDE.md"));
});
