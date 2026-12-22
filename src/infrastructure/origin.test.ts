import { strict as assert } from "node:assert";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, test } from "node:test";
import { commitsAhead, readOrigin } from "./origin.ts";

let dir: string;
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "ia_dev-origin-"));
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

function git(cwd: string, ...args: string[]): string {
  return execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...args], { cwd, encoding: "utf8" }).trim();
}
function commit(cwd: string, file: string): void {
  writeFileSync(join(cwd, file), file);
  git(cwd, "add", file);
  git(cwd, "commit", "-qm", file);
}

test("a folder that is not a git clone has no origin", () => {
  assert.equal(readOrigin(dir), null);
});

test("a clone gives its first 12 commit characters and its folder", () => {
  git(dir, "init", "-q");
  commit(dir, "a");
  const origin = readOrigin(dir);
  assert.ok(origin);
  assert.equal(origin.commit, git(dir, "rev-parse", "HEAD").slice(0, 12));
  assert.equal(origin.commit.length, 12);
  assert.match(origin.ruta, /ia_dev-origin-/);
});

test("a package folder inside another repository has no origin (an npm package under a project)", () => {
  git(dir, "init", "-q");
  commit(dir, "a");
  const inner = join(dir, "node_modules", "pauta-dev");
  mkdirSync(inner, { recursive: true });
  assert.equal(readOrigin(inner), null);
});

test("commitsAhead counts the commits after the recorded one", () => {
  git(dir, "init", "-q");
  commit(dir, "a");
  const origin = readOrigin(dir)!;
  assert.equal(commitsAhead(origin), 0);
  commit(dir, "b");
  commit(dir, "c");
  assert.equal(commitsAhead(origin), 2);
});

test("commitsAhead says unknown for a commit the clone does not have and null without a clone", () => {
  git(dir, "init", "-q");
  commit(dir, "a");
  const origin = readOrigin(dir)!;
  assert.equal(commitsAhead({ commit: "0123456789ab", ruta: origin.ruta }), "unknown");
  assert.equal(commitsAhead({ commit: origin.commit, ruta: join(dir, "missing") }), null);
});

test("commitsAhead ignores a commit that is not hexadecimal and never runs git with it", () => {
  git(dir, "init", "-q");
  commit(dir, "a");
  assert.equal(commitsAhead({ commit: "--output=/x", ruta: dir }), null);
});

test("commitsAhead accepts only the 12 characters that setup writes (S1)", () => {
  git(dir, "init", "-q");
  commit(dir, "a");
  const full = git(dir, "rev-parse", "HEAD");
  assert.equal(commitsAhead({ commit: full, ruta: dir }), null);
  assert.equal(commitsAhead({ commit: full.slice(0, 12), ruta: dir }), 0);
});

test("commitsAhead does not run the configuration of a partial clone (S1)", () => {
  git(dir, "init", "-q");
  commit(dir, "a");
  const marker = join(dir, "..", `ran-${Date.now()}`);
  git(dir, "config", "extensions.partialClone", "origin");
  git(dir, "config", "remote.origin.promisor", "true");
  git(dir, "config", "remote.origin.url", "ssh://example.invalid/x");
  git(dir, "config", "core.sshCommand", `touch ${marker}; false`);
  commitsAhead({ commit: "0123456789ab", ruta: dir });
  assert.equal(existsSync(marker), false);
});
