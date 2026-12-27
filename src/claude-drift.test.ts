// RQ-055: the SessionStart hook that tells the owner when the clone has moved after the last `pauta-dev setup`.
import { strict as assert } from "node:assert";
import { execFileSync, spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { fileURLToPath } from "node:url";

const source = fileURLToPath(new URL("../agentes/claude-code/permisos/hooks/drift.mjs", import.meta.url));
let sandbox: string;
let home: string;
let clone: string;
let config: string;
let script: string;

const git = (...args: string[]) =>
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd: clone, encoding: "utf8" }).trim();
const commit = (name: string) => {
  writeFileSync(join(clone, name), name);
  git("add", name);
  git("commit", "-qm", name);
};

beforeEach(() => {
  sandbox = realpathSync(mkdtempSync(join(tmpdir(), "ia_dev-drift-")));
  home = join(sandbox, "home");
  clone = join(sandbox, "clone");
  config = join(home, ".claude");
  script = join(config, "skills", "pauta-dev-permisos", "hooks", "drift.mjs");
  mkdirSync(clone);
  mkdirSync(join(script, ".."), { recursive: true });
  cpSync(source, script);
  git("init", "-q");
  commit("a");
});
afterEach(() => rmSync(sandbox, { recursive: true, force: true }));

function writeManifest(origen: unknown, directorio = config): void {
  mkdirSync(join(home, ".ia_dev"), { recursive: true });
  writeFileSync(join(home, ".ia_dev", "manifiesto.json"), JSON.stringify({ secciones: { "claude-code": { version: "1", perfil: "personal", archivos: {}, directorio, ...(origen ? { origen } : {}) } } }));
}
const head = () => git("rev-parse", "HEAD").slice(0, 12);

function runHook(): { status: number | null; stdout: string } {
  const result = spawnSync(process.execPath, [script], { input: JSON.stringify({ hook_event_name: "SessionStart", source: "startup" }), encoding: "utf8", env: { HOME: home, PATH: process.env.PATH } });
  return { status: result.status, stdout: result.stdout };
}

test("it tells the owner how far the clone is, with the commit and the command", () => {
  const recorded = head();
  writeManifest({ commit: recorded, ruta: clone });
  commit("b");
  commit("c");
  const { status, stdout } = runHook();
  assert.equal(status, 0);
  const message = (JSON.parse(stdout) as { systemMessage: string }).systemMessage;
  assert.match(message, /2 commits/);
  assert.ok(message.includes(recorded), "names the installed commit");
  assert.match(message, /pauta-dev setup/);
  assert.equal(Object.keys(JSON.parse(stdout) as object).join(), "systemMessage");
});

test("it says one commit in the singular", () => {
  writeManifest({ commit: head(), ruta: clone });
  commit("b");
  assert.match((JSON.parse(runHook().stdout) as { systemMessage: string }).systemMessage, /1 commit\b/);
});

test("it is silent when nothing moved", () => {
  writeManifest({ commit: head(), ruta: clone });
  assert.deepEqual(runHook(), { status: 0, stdout: "" });
});

test("it is silent without a manifest, without origin, for another folder or with a broken manifest", () => {
  assert.deepEqual(runHook(), { status: 0, stdout: "" });
  writeManifest(null);
  assert.deepEqual(runHook(), { status: 0, stdout: "" });
  commit("b");
  writeManifest({ commit: "0123456789ab", ruta: clone }, join(home, ".claude-other"));
  assert.deepEqual(runHook(), { status: 0, stdout: "" });
  writeFileSync(join(home, ".ia_dev", "manifiesto.json"), "{broken");
  assert.deepEqual(runHook(), { status: 0, stdout: "" });
});

test("it is silent when the clone is gone, the commit is unknown or the commit is not hexadecimal", () => {
  writeManifest({ commit: head(), ruta: join(sandbox, "missing") });
  commit("b");
  assert.deepEqual(runHook(), { status: 0, stdout: "" });
  writeManifest({ commit: "0123456789ab", ruta: clone });
  assert.deepEqual(runHook(), { status: 0, stdout: "" });
  for (const bad of ["--output=/x", "HEAD~1", "a b", ""]) {
    writeManifest({ commit: bad, ruta: clone });
    assert.deepEqual(runHook(), { status: 0, stdout: "" }, bad);
  }
});

test("it is silent when git is not available", () => {
  writeManifest({ commit: head(), ruta: clone });
  commit("b");
  const result = spawnSync(process.execPath, [script], { input: "{}", encoding: "utf8", env: { HOME: home, PATH: join(sandbox, "empty") } });
  assert.deepEqual({ status: result.status, stdout: result.stdout }, { status: 0, stdout: "" });
});

test("a manifest with a 40-character commit and a partial clone that runs a command does not run it (S1)", () => {
  const marker = join(sandbox, "ran");
  git("config", "extensions.partialClone", "origin");
  git("config", "remote.origin.promisor", "true");
  git("config", "remote.origin.url", "ssh://example.invalid/x");
  git("config", "core.sshCommand", `touch ${marker}; false`);
  for (const commitId of ["deadbeef".repeat(5), "0123456789ab"]) {
    writeManifest({ commit: commitId, ruta: clone });
    assert.deepEqual(runHook(), { status: 0, stdout: "" });
    assert.equal(spawnSync("test", ["-e", marker]).status, 1, `nothing ran for ${commitId}`);
  }
});

test("it does not trust a clone of another owner: safe.directory is not switched off", () => {
  const source = readFileSync(script, "utf8");
  assert.ok(!source.includes("safe.directory"), "no safe.directory override");
  assert.ok(source.includes("--no-lazy-fetch"), "no lazy fetch from a partial clone");
});
